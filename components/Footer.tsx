import Link from "next/link";
import { siteConfig } from "@/site.config";

export function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <strong>{siteConfig.name}</strong>
        <p>{siteConfig.tagline}</p>
      </div>
      <nav>
        <Link href="/simchas">Simchas</Link>
        <Link href="/occasions">Occasions</Link>
        <Link href="/free">Free Cards</Link>
        <Link href="/contact">Contact Us</Link>
        {process.env.ADMIN_PATH ? null : <Link href="/admin">Admin</Link>}
      </nav>
      <p className="footer-note">Original designs and wording. Hebrew reads right to left, and an English address stays in English.</p>
    </footer>
  );
}
