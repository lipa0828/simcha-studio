"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { categoryLabel, navCategories } from "@/lib/categories";
import { activeSeason } from "@/lib/season";
import { siteConfig } from "@/site.config";
import { useLocale } from "./LocaleProvider";
import { Logo } from "./Logo";

const TOP: { href: string; key: "simchas" | "occasions" | "videos" | "contact" | "free" }[] = [
  { href: "/simchas", key: "simchas" },
  { href: "/occasions", key: "occasions" },
  { href: "/videos", key: "videos" },
  { href: "/contact", key: "contact" },
  { href: "/free", key: "free" },
];

export function Header() {
  const { locale, setLocale, text } = useLocale();
  const [sheet, setSheet] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const pinned = useRef(false);
  const closeTimer = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const season = activeSeason();

  function cancelClose() {
    if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }

  function scheduleClose() {
    if (pinned.current) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => setMenu(null), 160);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenu(null);
      setSheet(false);
      pinned.current = false;
    }
    function onPointer(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (headerRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest(".cat-menu")) return;
      setMenu(null);
      pinned.current = false;
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      cancelClose();
    };
  }, []);

  function openMenu(slug: string, pin: boolean) {
    cancelClose();
    if (pin) pinned.current = true;
    setMenu(slug);
  }

  function toggleMenu(slug: string) {
    cancelClose();
    setMenu((current) => {
      if (current === slug && pinned.current) {
        pinned.current = false;
        return null;
      }
      pinned.current = true;
      return slug;
    });
  }

  return (
    <header className="site-header" ref={headerRef}>
      <div className="topbar">
        <Link href="/" className="brand" onClick={() => setSheet(false)}>
          <Logo />
          <span>
            <strong>{siteConfig.name}</strong>
            <small>{siteConfig.nameHebrew}</small>
          </span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={sheet}
          aria-controls="site-menu"
          onClick={() => setSheet((value) => !value)}
        >
          {text("menu")}
        </button>
        <div className="lang-switch" role="group" aria-label="Language">
          <button type="button" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>English</button>
          <button type="button" aria-pressed={locale === "yi"} onClick={() => setLocale("yi")}>אידיש</button>
        </div>
        {season === "chanukah" ? (
          <Link href="/c/chanukah" className="season-pill">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M16 26 V10" stroke="currentColor" strokeWidth="1.6" />
              <path d="M6 16h20M9 16v-6M13 16V8M16 16V6M19 16V8M23 16v-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="9" cy="8.5" r="1.1" fill="currentColor" />
              <circle cx="13" cy="6.2" r="1.1" fill="currentColor" />
              <circle cx="16" cy="4.2" r="1.2" fill="currentColor" />
              <circle cx="19" cy="6.2" r="1.1" fill="currentColor" />
              <circle cx="23" cy="8.5" r="1.1" fill="currentColor" />
            </svg>
            <span className="season-full">{locale === "yi" ? "חנוכה" : "חנוכה · Chanukah"}</span>
            <span className="season-short">חנוכה</span>
          </Link>
        ) : null}
        <nav className="top-nav" aria-label="Primary">
          {TOP.map((item) => (
            <Link key={item.href} href={item.href} className={item.href === "/free" ? "free-btn" : undefined}>
              {text(item.key)}
            </Link>
          ))}
        </nav>
      </div>
      <div className="catbar" role="navigation" aria-label="Simcha categories">
        {navCategories.map((category) => {
          const href = `/c/${category.slug}`;
          const label = locale === "yi" ? category.labelYi : category.label;
          if (!category.children) {
            return (
              <Link key={category.slug} href={href} className="cat-link">
                {label}
              </Link>
            );
          }
          return (
            <CategoryMenu
              key={category.slug}
              slug={category.slug}
              label={label}
              locale={locale}
              href={href}
              childrenSlugs={category.children}
              open={menu === category.slug}
              onHover={() => openMenu(category.slug, false)}
              onLeave={scheduleClose}
              onToggle={() => toggleMenu(category.slug)}
              onPick={() => {
                pinned.current = false;
                setMenu(null);
                setSheet(false);
              }}
              onMenuEnter={cancelClose}
            />
          );
        })}
      </div>
      {sheet ? (
        <div className="nav-sheet" onClick={() => setSheet(false)}>
          <nav id="site-menu" className="nav-sheet-panel" aria-label="Mobile" onClick={(event) => event.stopPropagation()}>
            {TOP.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setSheet(false)}>
                {text(item.key)}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function CategoryMenu({
  slug,
  label,
  locale,
  href,
  childrenSlugs,
  open,
  onHover,
  onLeave,
  onToggle,
  onPick,
  onMenuEnter,
}: {
  slug: string;
  label: string;
  locale: "en" | "yi";
  href: string;
  childrenSlugs: string[];
  open: boolean;
  onHover: () => void;
  onLeave: () => void;
  onToggle: () => void;
  onPick: () => void;
  onMenuEnter: () => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const [box, setBox] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    function place() {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = 220;
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      setBox({ top: rect.bottom + 8, left });
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  return (
    <div className={open ? "cat-drop is-open" : "cat-drop"} onPointerEnter={(event) => { if (event.pointerType === "mouse") onHover(); }} onPointerLeave={(event) => { if (event.pointerType === "mouse") onLeave(); }}>
      <button
        ref={buttonRef}
        type="button"
        className="cat-link"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            onHover();
            window.setTimeout(() => document.getElementById(menuId)?.querySelector("a")?.focus(), 0);
          }
        }}
      >
        {label}
        <span aria-hidden="true">▾</span>
      </button>
      {open && box
        ? createPortal(
            <div
              id={menuId}
              className="cat-menu"
              role="menu"
              style={{ top: box.top, left: box.left }}
              onPointerEnter={onMenuEnter}
            >
              <Link role="menuitem" href={href} onClick={onPick}>
                {locale === "yi" ? `אלע ${label}` : `All ${label}`}
              </Link>
              {childrenSlugs.map((child) => (
                <Link key={child} role="menuitem" href={`/c/${child}`} onClick={onPick}>
                  {categoryLabel(child, locale)}
                </Link>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
