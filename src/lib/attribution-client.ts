import {
  MARKETING_QUERY_KEYS,
  isCtaPath,
  publicAttributionPath,
  type Attribution,
} from "@/lib/attribution";

const ENDPOINT = "/api/meting";

let rememberedSearch = "";
let lastPath = "";

export function bootMeasurement(): void {
  const browser = window as Window & { __kvMeasurement?: boolean };
  rememberSearch(location.search);
  decorateInternalLinks();
  fillLeadForms();
  const path = publicAttributionPath(location.pathname);
  if (path && path !== lastPath) {
    lastPath = path;
    void sendEvent("landing", path);
    void sendEvent("page_view", path);
  }
  if (browser.__kvMeasurement) return;
  browser.__kvMeasurement = true;
  document.addEventListener("click", onInternalClick, true);
  document.addEventListener("focusin", onFormFocus, true);
}

async function sendEvent(event: "landing" | "page_view" | "form_started" | "cta_click", path: string): Promise<void> {
  try {
    await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        event,
        path,
        search: currentSearch(),
        referrer: document.referrer,
        origin: location.origin,
      }),
      keepalive: true,
    });
  } catch {
    /* meting mag de pagina niet blokkeren */
  }
}

function fillLeadForms(): void {
  document.querySelectorAll<HTMLFormElement>("form[data-kv-lead-form]").forEach((form) => fillForm(form));
}

function fillForm(form: HTMLFormElement): void {
  const params = new URLSearchParams(currentSearch().replace(/^\?/, ""));
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const) {
    const value = params.get(key);
    if (value) setField(form, key, value);
  }
  const token = params.get("t");
  if (token) setField(form, "t", token);
  setField(form, "referrer", document.referrer || "");
  setField(form, "Landing", formValue(form, "Landing") || location.pathname);
  const snapshot = clientSnapshot();
  if (snapshot) setField(form, "attribution", JSON.stringify(snapshot));
  bindSubmitCapture(form);
}

function clientSnapshot(): Attribution | null {
  return null;
}

function setField(form: HTMLFormElement, name: string, value: string): void {
  const existing = form.elements.namedItem(name);
  if (existing && typeof existing === "object" && "value" in existing) {
    (existing as { value: string }).value = value;
    return;
  }
  const input = document.createElement("input");
  input.type = "hidden";
  input.name = name;
  input.value = value;
  form.appendChild(input);
}

function formValue(form: HTMLFormElement, name: string): string {
  const field = form.elements.namedItem(name);
  if (field && typeof field === "object" && "value" in field) return String((field as { value: string }).value ?? "");
  return "";
}

function bindSubmitCapture(form: HTMLFormElement): void {
  const marked = form as HTMLFormElement & { __kvMeasurementSubmit?: boolean };
  if (marked.__kvMeasurementSubmit) return;
  marked.__kvMeasurementSubmit = true;
  form.addEventListener("submit", () => fillForm(form));
}

function onFormFocus(event: Event): void {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const form = target.closest("form[data-kv-lead-form]");
  if (!(form instanceof HTMLFormElement)) return;
  fillForm(form);
  const path = publicAttributionPath(location.pathname);
  if (!path) return;
  void sendEvent("form_started", path);
}

function decorateInternalLinks(): void {
  const extra = currentSearch();
  if (!extra) return;
  document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((link) => {
    const next = withMarketingParams(link.getAttribute("href") ?? "", extra);
    if (next) link.setAttribute("href", next);
  });
}

function onInternalClick(event: Event): void {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const link = target.closest("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return;
  rememberSearch(location.search);
  const extra = currentSearch();
  if (extra) {
    const next = withMarketingParams(link.getAttribute("href") ?? "", extra);
    if (next) link.setAttribute("href", next);
  }
  try {
    const url = new URL(link.getAttribute("href") ?? "", location.origin);
    if (url.origin === location.origin && isCtaPath(url.pathname)) {
      void sendEvent("cta_click", url.pathname);
    }
  } catch {
    /* negeren */
  }
}

function rememberSearch(search: string): void {
  const next = marketingSearch(search);
  if (next) rememberedSearch = next;
}

function currentSearch(): string {
  return marketingSearch(location.search) || rememberedSearch;
}

function marketingSearch(search: string): string {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const kept = new URLSearchParams();
  for (const key of MARKETING_QUERY_KEYS) {
    const value = params.get(key);
    if (value) kept.set(key, value);
  }
  const text = kept.toString();
  return text ? `?${text}` : "";
}

function withMarketingParams(href: string, extra: string): string | null {
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return null;
  try {
    const url = new URL(href, location.origin);
    if (url.origin !== location.origin) return null;
    if (!publicAttributionPath(url.pathname)) return null;
    const incoming = new URLSearchParams(extra.startsWith("?") ? extra.slice(1) : extra);
    for (const key of MARKETING_QUERY_KEYS) {
      const value = incoming.get(key);
      if (value && !url.searchParams.get(key)) url.searchParams.set(key, value);
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
