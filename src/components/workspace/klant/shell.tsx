"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { isNavActive, navigationFor, type ShellVariant } from "@/lib/app-nav";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { AccountMenu, NotificationMenu } from "@/components/workspace/shell-menus";
import { kvFontClasses } from "@/lib/kv-fonts";

type Props = {
  variant: ShellVariant;
  email?: string;
  children: ReactNode;
};

export function KopvastAppShell({ variant, email, children }: Props) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = variant === "admin";
  const navigation = navigationFor(variant);

  return (
    <div className={`kv-site ${kvFontClasses} min-h-screen`}>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-kv-lijn bg-kv-papier/95 px-4 backdrop-blur lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <NotificationMenu variant={variant} />
          <AccountMenu variant={variant} email={email} compact />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="cursor-pointer border border-kv-lijn bg-kv-papier p-2.5"
            aria-label="Menu openen"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col bg-kv-inkt text-kv-papier lg:flex">
        <SidebarHeader variant={variant} />
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <Navigation navigation={navigation} pathname={pathname} />
        </nav>
        <SidebarFooter variant={variant} />
      </aside>

      {mobileOpen ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-50 cursor-pointer bg-kv-inkt/35 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Menu sluiten"
          />
          <aside className="fixed inset-y-0 left-0 z-60 flex w-[290px] flex-col bg-kv-inkt text-kv-papier lg:hidden">
            <div className="flex items-center justify-between border-b border-kv-papier/15 px-5 py-5">
              <Logo light />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="cursor-pointer p-2 hover:bg-kv-papier/10"
                aria-label="Menu sluiten"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              <Navigation
                navigation={navigation}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
              />
            </nav>
            <SidebarFooter variant={variant} />
          </aside>
        </>
      ) : null}

      <div className="lg:pl-[272px]">
        <Topbar variant={variant} email={email} />
        <main
          className={
            isAdmin
              ? "mx-auto min-w-0 max-w-[1600px] p-4 md:p-6 lg:p-8"
              : "mx-auto min-w-0 max-w-[1280px] p-4 md:p-6 lg:p-10"
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function Navigation({
  navigation,
  pathname,
  onNavigate,
}: {
  navigation: ReturnType<typeof navigationFor>;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-1">
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition",
              active ? "bg-kv-papier text-kv-inkt" : "text-kv-papier/65 hover:bg-kv-papier/10 hover:text-kv-papier"
            )}
          >
            <Icon className={cn("size-[18px]", active ? "text-kv-kobalt" : "text-kv-papier/45 group-hover:text-kv-papier/80")} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

function SidebarHeader({ variant }: { variant: ShellVariant }) {
  return (
    <div className="border-b border-kv-papier/15 px-5 py-6">
      <Logo light />
      <div className="mt-4 text-[11px] font-semibold tracking-[0.18em] text-kv-papier/35 uppercase">
        {variant === "admin" ? "Admin Console" : "Mijn Kopvast"}
      </div>
    </div>
  );
}

function SidebarFooter({ variant }: { variant: ShellVariant }) {
  return (
    <div className="border-t border-kv-papier/15 p-4">
      <div className="bg-kv-papier/10 p-3">
        <div className="text-xs font-semibold text-kv-papier">{variant === "admin" ? site.name : "Hulp nodig?"}</div>
        <div className="mt-1 text-xs leading-5 text-kv-papier/45">
          {variant === "admin" ? site.tagline : "Stuur een wijzigings- of supportverzoek."}
        </div>
      </div>
    </div>
  );
}

function Topbar({ variant, email }: { variant: ShellVariant; email?: string }) {
  return (
    <header className="hidden h-[72px] items-center justify-between border-b border-kv-lijn bg-kv-papier/90 px-8 backdrop-blur lg:flex">
      <div>
        <div className="text-sm font-medium">{variant === "admin" ? "Kopvast Admin" : "Mijn Kopvast"}</div>
        <div className="text-xs text-kv-zacht">
          {variant === "admin" ? "Overzicht en controle" : "Website, merk en middelen"}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <NotificationMenu variant={variant} />
        <AccountMenu variant={variant} email={email} />
      </div>
    </header>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href={light ? "#" : "/"} className="block" onClick={(event) => light && event.preventDefault()}>
      <div className={cn("text-[1.05rem] font-semibold tracking-[0.22em]", light ? "text-kv-papier" : "text-kv-inkt")}>
        {site.name.toUpperCase()}
      </div>
      <div className={cn("mt-0.5 text-[10px] tracking-[0.16em] uppercase", light ? "text-kv-papier/40" : "text-kv-zacht")}>
        {site.brand.merkregel}
      </div>
    </Link>
  );
}
