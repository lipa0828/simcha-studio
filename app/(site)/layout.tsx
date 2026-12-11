import { AskBar } from "@/components/AskBar";
import { CursorField } from "@/components/CursorField";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { OwnerBar } from "@/components/OwnerBar";
import { readSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const owner = Boolean(await readSession());
  return (
    <div className={owner ? "has-owner" : undefined}>
      {owner ? <OwnerBar /> : null}
      <CursorField />
      <Header />
      <main>{children}</main>
      <Footer />
      <AskBar />
    </div>
  );
}
