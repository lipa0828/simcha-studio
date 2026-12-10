import Link from "next/link";
import { cookies } from "next/headers";
import { copyrightYear, rightsLine } from "@/lib/copyright";
import { siteConfig } from "@/site.config";

export async function Footer() {
  const jar = await cookies();
  const reserved = rightsLine(jar.get("simcha_lang")?.value);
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
      <p className="footer-copy">© {copyrightYear()} {siteConfig.name} · {reserved}</p>
    </footer>
  );
}
