import { AsyncLocalStorage } from "node:async_hooks";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { InvoiceRow as BillingInvoiceRow, RecurringRow } from "@/lib/invoices";
import type {
  AanvraagActivity,
  AanvraagRecord,
  ProposalLineRecord,
  ProposalRecord,
} from "@/lib/aanvragen-model";
import type {
  ActivityRow,
  BrandProfileRow,
  CustomerReviewRow,
  InvoiceRow as CustomerInvoiceRow,
  NoteRow,
  ProposalRow as CustomerProposalRow,
  SupportRow,
} from "@/lib/customers";
import type { OnboardingFileRow, OnboardingItemRow, OnboardingRow as ChecklistOnboardingRow } from "@/lib/onboarding";
import type {
  InvoiceRow,
  OnboardingRow,
  OrderActivityRow,
  OrderRow,
  OrderWebsiteRow,
  ProposalRow,
} from "@/lib/orders";
import type { ApprovalRow, ChangeRequestRow, ProductionActivityRow, ProductionRow } from "@/lib/production";
import type {
  ProposalActivityRow,
  ProposalLineRow,
  ProposalRow as VoorstelRow,
  ProposalVersionRow,
} from "@/lib/proposals";
import type {
  TodoBucketRow,
  TodoCommentRow,
  TodoLabelLinkRow,
  TodoLabelRow,
  TodoRow,
} from "@/lib/todos";
import { defaultStatusForSource } from "@/lib/aanvragen-model";
import { parseInterestSubject, requestTypeForInterest } from "@/lib/interest";
import type { AssetRow, LeadRow, MailRow, OrganizationRow, ProjectRow, RequestRow } from "@/lib/workspace";

export type MemberRow = {
  id: string;
  organization_id: string;
  name: string;
  email: string;
  role: string;
  access_enabled: boolean;
};

export type LocalSession = {
  id: string;
  email: string;
  role: "admin" | "customer";
  organization_id: string | null;
  token_hash: string;
  expires_at: string;
};

export type LocalToken = {
  id: string;
  email: string;
  token_hash: string;
  purpose: string;
  expires_at: string;
  used_at: string | null;
  failed_attempts: number;
};

export type LocalCredential = {
  email: string;
  password_hash: string;
  password_updated_at: string;
  failed_attempts: number;
  locked_until: string | null;
};

export type LocalAuthEvent = {
  id: string;
  created_at: string;
  ip_address: string;
  email: string | null;
  surface: string;
  method: string;
  outcome: string;
  detail: string | null;
};

export type LocalAuthLockout = {
  ip_address: string;
  locked_at: string;
  locked_until: string;
  failure_count: number;
  email: string | null;
  surface: string;
  alert_claimed_at: string | null;
  alert_sent_at: string | null;
};

export type LocalMailTemplate = {
  key: string;
  fields: Record<string, string>;
  updated_at: string;
  updated_by: string | null;
};

export type Store = {
  organizations: OrganizationRow[];
  members: MemberRow[];
  projects: ProjectRow[];
  assets: AssetRow[];
  requests: RequestRow[];
  sessions: LocalSession[];
  tokens: LocalToken[];
  credentials: LocalCredential[];
  authEvents: LocalAuthEvent[];
  authLockouts: LocalAuthLockout[];
  todoBuckets: TodoBucketRow[];
  todoLabels: TodoLabelRow[];
  todos: TodoRow[];
  todoLabelLinks: TodoLabelLinkRow[];
  todoComments: TodoCommentRow[];
  mailTemplates: LocalMailTemplate[];
  billingInvoices: BillingInvoiceRow[];
  recurring: RecurringRow[];
  aanvragen: AanvraagRecord[];
  aanvraagProposals: ProposalRecord[];
  proposalLines: ProposalLineRecord[];
  aanvraagActivities: AanvraagActivity[];
  productions: ProductionRow[];
  changeRequests: ChangeRequestRow[];
  approvals: ApprovalRow[];
  productionActivity: ProductionActivityRow[];
  proposals: ProposalRow[];
  voorstellen: VoorstelRow[];
  voorstelLines: ProposalLineRow[];
  proposalVersions: ProposalVersionRow[];
  proposalActivity: ProposalActivityRow[];
  customerProposals: CustomerProposalRow[];
  orders: OrderRow[];
  onboardings: OnboardingRow[];
  onboardingChecklists: ChecklistOnboardingRow[];
  onboardingItems: OnboardingItemRow[];
  onboardingFiles: OnboardingFileRow[];
  orderWebsites: OrderWebsiteRow[];
  invoices: InvoiceRow[];
  customerInvoices: CustomerInvoiceRow[];
  orderActivities: OrderActivityRow[];
  notes: NoteRow[];
  support: SupportRow[];
  brandProfiles: BrandProfileRow[];
  activity: ActivityRow[];
  customerReviews: CustomerReviewRow[];
};

const defaultFile = path.join("/tmp", "kopvast-workspace.json");
const isolatedFile = new AsyncLocalStorage<string>();

function storeFile() {
  return isolatedFile.getStore() ?? defaultFile;
}

const empty = (): Store => ({
  organizations: [],
  members: [],
  projects: [],
  assets: [],
  requests: [],
  sessions: [],
  tokens: [],
  credentials: [],
  authEvents: [],
  authLockouts: [],
  todoBuckets: [],
  todoLabels: [],
  todos: [],
  todoLabelLinks: [],
  todoComments: [],
  mailTemplates: [],
  billingInvoices: [],
  recurring: [],
  aanvragen: [],
  aanvraagProposals: [],
  proposalLines: [],
  aanvraagActivities: [],
  productions: [],
  changeRequests: [],
  approvals: [],
  productionActivity: [],
  proposals: [],
  voorstellen: [],
  voorstelLines: [],
  proposalVersions: [],
  proposalActivity: [],
  customerProposals: [],
  orders: [],
  onboardings: [],
  onboardingChecklists: [],
  onboardingItems: [],
  onboardingFiles: [],
  orderWebsites: [],
  invoices: [],
  customerInvoices: [],
  orderActivities: [],
  notes: [],
  support: [],
  brandProfiles: [],
  activity: [],
  customerReviews: [],
});

export async function readStore(): Promise<Store> {
  try {
    const parsed = JSON.parse(await readFile(storeFile(), "utf8")) as Partial<Store>;
    return {
      ...empty(),
      ...parsed,
      tokens: (parsed.tokens ?? []).map((item) => ({
        ...item,
        failed_attempts: item.failed_attempts ?? 0,
      })),
      authEvents: parsed.authEvents ?? [],
      authLockouts: parsed.authLockouts ?? [],
      mailTemplates: parsed.mailTemplates ?? [],
      billingInvoices: parsed.billingInvoices ?? [],
      recurring: parsed.recurring ?? [],
      aanvragen: parsed.aanvragen ?? [],
      aanvraagProposals: parsed.aanvraagProposals ?? [],
      proposalLines: parsed.proposalLines ?? [],
      aanvraagActivities: parsed.aanvraagActivities ?? [],
      productions: parsed.productions ?? [],
      changeRequests: parsed.changeRequests ?? [],
      approvals: parsed.approvals ?? [],
      productionActivity: parsed.productionActivity ?? [],
      proposals: parsed.proposals ?? [],
      voorstellen: parsed.voorstellen ?? [],
      voorstelLines: parsed.voorstelLines ?? [],
      proposalVersions: parsed.proposalVersions ?? [],
      proposalActivity: parsed.proposalActivity ?? [],
      customerProposals: parsed.customerProposals ?? [],
      orders: parsed.orders ?? [],
      onboardings: parsed.onboardings ?? [],
      onboardingChecklists: parsed.onboardingChecklists ?? [],
      onboardingItems: parsed.onboardingItems ?? [],
      onboardingFiles: parsed.onboardingFiles ?? [],
      orderWebsites: parsed.orderWebsites ?? [],
      invoices: parsed.invoices ?? [],
      customerInvoices: parsed.customerInvoices ?? [],
      orderActivities: parsed.orderActivities ?? [],
      notes: parsed.notes ?? [],
      support: parsed.support ?? [],
      brandProfiles: parsed.brandProfiles ?? [],
      activity: parsed.activity ?? [],
      customerReviews: parsed.customerReviews ?? [],
    };
  } catch {
    return empty();
  }
}

export async function writeStore(store: Store) {
  const file = storeFile();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(store, null, 2));
}

export async function withIsolatedStore<T>(run: () => Promise<T>): Promise<T> {
  const isolated = path.join("/tmp", `kopvast-workspace-${process.pid}-${crypto.randomUUID()}.json`);
  try {
    return await isolatedFile.run(isolated, async () => {
      await writeStore(empty());
      return await run();
    });
  } finally {
    await unlink(isolated).catch(() => undefined);
  }
}

const storeLocks = new Map<string, Promise<unknown>>();

export async function mutateStore<T>(fn: (store: Store) => T | Promise<T>) {
  const file = storeFile();
  const previous = storeLocks.get(file) ?? Promise.resolve();
  let release: () => void = () => undefined;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  storeLocks.set(
    file,
    previous.then(
      () => current,
      () => current
    )
  );
  await previous.catch(() => undefined);
  try {
    const store = await readStore();
    const result = await fn(store);
    await writeStore(store);
    return result;
  } finally {
    release();
  }
}

export function newId() {
  return crypto.randomUUID();
}

export function nowIso() {
  return new Date().toISOString();
}

export async function readLocalLeads(): Promise<LeadRow[]> {
  try {
    const rows = JSON.parse(await readFile(path.join("/tmp", "kopvast-leads.json"), "utf8")) as Array<{
      id: string;
      createdAt: string;
      name: string;
      email: string;
      company: string;
      website: string;
      message: string;
      source: string;
      phone: string;
      details?: Record<string, string>;
    }>;
    return rows.map((row) => {
      const subject = parseInterestSubject(row.details?.Dienst);
      const type = requestTypeForInterest(row.source, subject?.value);
      return {
        id: row.id,
        created_at: row.createdAt,
        type,
        status: defaultStatusForSource(row.source, type),
        company_name: row.company || null,
        website: row.website || null,
        name: row.name,
        email: row.email,
        phone: row.phone || null,
        pages: null,
        has_brand: null,
        notes: row.message || null,
        request_detail: subject?.label || row.message || null,
        functionality: null,
        scale: null,
        timing: row.details?.Timing || null,
        prospect_id: null,
        source: row.source,
      };
    });
  } catch {
    return [];
  }
}

export async function readLocalMail(): Promise<MailRow[]> {
  try {
    const rows = JSON.parse(await readFile(path.join("/tmp", "kopvast-email-events.json"), "utf8")) as Array<{
      id: string;
      leadId?: string;
      kind: string;
      to: string;
      subject: string;
      status: string;
      createdAt: string;
      error?: string;
    }>;
    return rows.map((row) => ({
      id: row.id,
      lead_id: row.leadId ?? null,
      kind: row.kind,
      to_email: row.to,
      subject: row.subject,
      status: row.status,
      last_error: row.error ?? null,
      created_at: row.createdAt,
    }));
  } catch {
    return [];
  }
}
