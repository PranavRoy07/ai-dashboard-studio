import { toPng } from "html-to-image";
import jsPDF from "jspdf";

export async function exportPng(node: HTMLElement): Promise<void> {
  const png = await toPng(node, { pixelRatio: 2, backgroundColor: "#EEF3F5" });
  const a = document.createElement("a");
  a.href = png;
  a.download = "dashboard.png";
  a.click();
}

export async function exportPdf(node: HTMLElement): Promise<void> {
  const png = await toPng(node, { pixelRatio: 2, backgroundColor: "#EEF3F5" });
  const w = Math.max(node.offsetWidth, 800);
  const h = Math.max(node.offsetHeight, 600);
  const pdf = new jsPDF({
    orientation: w >= h ? "landscape" : "portrait",
    unit: "px",
    format: [w, h],
  });
  pdf.addImage(png, "PNG", 0, 0, w, h);
  pdf.save("dashboard.pdf");
}
