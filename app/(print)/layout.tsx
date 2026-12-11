import "./print.css";

const readyScript = `
(async () => {
  const families = ["Frank Ruhl Libre","Suez One","Heebo","Noto Serif Hebrew","Bellefair","David Libre","Noto Rashi Hebrew","Gveret Levin","Miriam Libre","Secular One","Bona Nova","Cardo","Lunasima","Playpen Sans Hebrew","Karantina","Alef","Solitreo","Amatic SC"];
  try {
    await Promise.all(families.map((family) => document.fonts.load('16px "' + family + '"')));
    await document.fonts.ready;
    const images = Array.from(document.images);
    await Promise.all(images.map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => { img.onload = img.onerror = () => resolve(null); })));
  } catch (error) {}
  const card = document.querySelector("[data-card]");
  if (card) card.setAttribute("data-ready", "true");
})();
`;

export default function PrintLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="print-root">
      {children}
      <script dangerouslySetInnerHTML={{ __html: readyScript }} />
    </div>
  );
}
