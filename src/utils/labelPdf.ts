import JsBarcode from "jsbarcode";
import { jsPDF } from "jspdf";

export type Marketplace = "wb" | "ozon" | "ym";
export type LabelFormat = "40x30" | "58x40" | "58x60" | "75x120" | '75x120-ym';
export type PrintMode = "thermal" | "a4";

export interface LabelData {
  marketplace: Marketplace;
  format: LabelFormat;
  printMode: PrintMode;
  copiesCount: number;
  barcode: string;
  title: string;
  article: string;
  color: string;
  size: string;
  brandOrSeller: string;
  country: string;
  showEac: boolean;
}

export const LABEL_FORMATS: Record<
  LabelFormat,
  { name: string; market: Marketplace; wMm: number; hMm: number; scale: number }
> = {
  "58x40": {
    name: "58 × 40 мм (стандарт WB)",
    market: "wb",
    wMm: 58,
    hMm: 40,
    scale: 1,
  },
  "40x30": {
    name: "40 × 30 мм (мелкие товары WB)",
    market: "wb",
    wMm: 40,
    hMm: 30,
    scale: 0.72,
  },
  "58x60": {
    name: "58 × 60 мм (с описанием WB)",
    market: "wb",
    wMm: 58,
    hMm: 60,
    scale: 1.05,
  },
  "75x120": {
    name: "75 × 120 мм (стандарт Ozon)",
    market: "ozon",
    wMm: 75,
    hMm: 120,
    scale: 1.45,
  },
  "75x120-ym": {
    name: "75 × 120 мм (Яндекс Маркет)",
    market: "ym",
    wMm: 75,
    hMm: 120,
    scale: 1.45,
  },
};

const DPI_SCALE = 11.81;

export function renderLabelToCanvas(
  canvas: HTMLCanvasElement,
  data: LabelData,
): string {
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const { wMm, hMm, scale: s } = LABEL_FORMATS[data.format];
  const wPx = Math.round(wMm * DPI_SCALE);
  const hPx = Math.round(hMm * DPI_SCALE);

  const barcodeCanvas = document.createElement("canvas");
  try {
    JsBarcode(barcodeCanvas, data.barcode.trim() || "0000000000000", {
      format: "CODE128",
      width: Math.max(2, Math.round(3 * s)),
      height: Math.round(130 * s),
      displayValue: true,
      fontSize: Math.round(28 * s),
      font: "monospace",
      margin: 0,
    });
  } catch {
    return "Некорректный формат штрихкода";
  }

  canvas.width = wPx;
  canvas.height = hPx;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, wPx, hPx);

  const pad = Math.round(22 * s);
  const barcodeH = Math.round(155 * s);
  ctx.drawImage(barcodeCanvas, pad, pad, wPx - pad * 2, barcodeH);

  ctx.fillStyle = "#000000";
  let y = pad + barcodeH + Math.round(32 * s);
  const step = Math.round(30 * s);

  ctx.font = `bold ${Math.round(23 * s)}px Arial, sans-serif`;
  ctx.fillText(data.title.slice(0, 34), pad, y);
  y += step;

  ctx.font = `${Math.round(23 * s)}px Arial, sans-serif`;
  ctx.fillText(`Артикул: ${data.article}`, pad, y);
  y += step;

  ctx.fillText(`Цвет: ${data.color}  |  Размер: ${data.size}`, pad, y);
  y += step + Math.round(6 * s);

  ctx.font = `${Math.round(19 * s)}px Arial, sans-serif`;
  ctx.fillText(`Продавец: ${data.brandOrSeller}`, pad, y);
  y += step - Math.round(4 * s);

  ctx.fillText(`Страна: ${data.country}`, pad, y);

  if (data.showEac) {
    ctx.font = `bold ${Math.round(36 * s)}px Arial, sans-serif`;
    ctx.fillText("EAC", wPx - pad - Math.round(82 * s), hPx - pad);
  }

  return "";
}

export function getLabelsPerA4(format: LabelFormat): {
  cols: number;
  rows: number;
  total: number;
} {
  const { wMm, hMm } = LABEL_FORMATS[format];
  const cols = Math.max(1, Math.floor((210 - 16 + 3) / (wMm + 3)));
  const rows = Math.max(1, Math.floor((297 - 16 + 3) / (hMm + 3)));
  return { cols, rows, total: cols * rows };
}

export function downloadLabelPdf(
  canvas: HTMLCanvasElement,
  data: LabelData,
): void {
  const { wMm, hMm } = LABEL_FORMATS[data.format];
  const imgData = canvas.toDataURL("image/png", 1.0);

  if (data.printMode === "thermal") {
    const pdf = new jsPDF({
      orientation: wMm > hMm ? "landscape" : "portrait",
      unit: "mm",
      format: [wMm, hMm],
    });
    pdf.addImage(imgData, "PNG", 0, 0, wMm, hMm);
    pdf.save(
      `etiketka-${data.marketplace}-${data.format}-${data.article || "item"}.pdf`,
    );
    return;
  }

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const { cols, total: perPage } = getLabelsPerA4(data.format);
  const gap = 3;
  const marginTop = 8;
  const startX = (210 - (cols * wMm + (cols - 1) * gap)) / 2;
  const count = Math.max(1, Math.min(500, data.copiesCount));

  for (let i = 0; i < count; i++) {
    if (i > 0 && i % perPage === 0) pdf.addPage();
    const idx = i % perPage;
    const x = startX + (idx % cols) * (wMm + gap);
    const y = marginTop + Math.floor(idx / cols) * (hMm + gap);

    pdf.addImage(imgData, "PNG", x, y, wMm, hMm);
    pdf.setDrawColor(210, 210, 210);
    pdf.setLineWidth(0.1);
    pdf.rect(x, y, wMm, hMm);
  }

  pdf.save(`etiketki-${data.marketplace}-A4-${count}sht.pdf`);
}

// Генерация валидного 13-значного баркода EAN-13 (с префиксом 200 для маркетплейсов)
export function generateRandomEan13(): string {
  let digits = "200";
  for (let i = 0; i < 9; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const num = Number(digits[i]);
    sum += i % 2 === 0 ? num : num * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;

  return digits + checkDigit.toString();
}
