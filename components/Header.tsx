"use client";

import Link from "next/link";
import { useState } from "react";
import { navCategories } from "@/lib/categories";
import { siteConfig } from "@/site.config";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);

  return (
    <header className="site-header">
      <div className="topbar">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <Logo />
          <span>
            <strong>{siteConfig.name}</strong>
            <small>{siteConfig.nameHebrew}</small>
          </span>
        </Link>
        <button className="menu-toggle" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          Menu
        </button>
        <nav className={open ? "top-nav is-open" : "top-nav"}>
          <Link href="/simchas" onClick={() => setOpen(false)}>Simchas</Link>
          <Link href="/occasions" onClick={() => setOpen(false)}>Occasions</Link>
          <Link href="/videos" onClick={() => setOpen(false)}>Videos</Link>
          <Link href="/contact" onClick={() => setOpen(false)}>Contact Us</Link>
          <Link href="/free" className="free-btn" onClick={() => setOpen(false)}>Free Cards</Link>
        </nav>
      </div>
      <div className="catbar">
        {navCategories.map((category) => {
          const href = `/c/${category.slug}`;
          if (!category.children) {
            return (
              <Link key={category.slug} href={href} className="cat-link">
                {category.label}
              </Link>
            );
          }
          return (
            <div
              key={category.slug}
              className={menu === category.slug ? "cat-drop is-open" : "cat-drop"}
              onMouseEnter={() => setMenu(category.slug)}
              onMouseLeave={() => setMenu(null)}
            >
              <button
                type="button"
                className="cat-link"
                aria-expanded={menu === category.slug}
                onClick={() => setMenu((current) => (current === category.slug ? null : category.slug))}
              >
                {category.label}
                <span aria-hidden="true">▾</span>
              </button>
              <div className="cat-menu">
                <Link href={href} onClick={() => setMenu(null)}>All {category.label}</Link>
                {category.children.map((child) => (
                  <LeafLink key={child} slug={child} onPick={() => setMenu(null)} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </header>
  );
}

function LeafLink({ slug, onPick }: { slug: string; onPick: () => void }) {
  const labels: Record<string, string> = {
    "shalom-zachor": "Shalom Zachor",
    "vach-nacht": "Vach Nacht",
    bris: "Bris",
    "pidyon-haben": "Pidyon Haben",
    tenoyim: "Tenoyim",
    vort: "Vort",
    lchaim: "L'chaim",
  };
  return (
    <Link href={`/c/${slug}`} onClick={onPick}>
      {labels[slug] || slug}
    </Link>
  );
}
