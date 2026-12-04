import React, { useState, useEffect, useRef, useMemo } from 'react';
import JsBarcode from 'jsbarcode';
import { jsPDF } from 'jspdf';
import styles from './LabelGenerator.module.scss';

type LabelFormat = '58x40' | '75x120';

interface LabelFormState {
  format: LabelFormat;
  barcode: string;
  title: string;
  article: string;
  color: string;
  size: string;
  brandOrSeller: string;
  country: string;
  showEac: boolean;
}

const STORAGE_KEY = 'seller_label_draft_v1';

const defaultState: LabelFormState = {
  format: '58x40',
  barcode: '2039485712345',
  title: 'Футболка хлопковая оверсайз',
  article: 'TSH-001-BLK',
  color: 'Черный',
  size: '48 (L)',
  brandOrSeller: 'ИП Иванов И.И.',
  country: 'Россия',
  showEac: true,
};

export const LabelGenerator: React.FC = () => {
  const [form, setForm] = useState<LabelFormState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...defaultState, ...JSON.parse(saved) } : defaultState;
    } catch {
      return defaultState;
    }
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const { barcodeCanvas, barcodeError } = useMemo(() => {
    const tempCanvas = document.createElement('canvas');
    const isSmall = form.format === '58x40';
    try {
      JsBarcode(tempCanvas, form.barcode.trim() || '0000000000000', {
        format: 'CODE128',
        width: isSmall ? 3 : 4,
        height: isSmall ? 130 : 240,
        displayValue: true,
        fontSize: isSmall ? 30 : 42,
        font: 'monospace',
        margin: 0,
      });
      return { barcodeCanvas: tempCanvas, barcodeError: '' };
    } catch {
      return { barcodeCanvas: null, barcodeError: 'Некорректный формат штрихкода' };
    }
  }, [form.barcode, form.format]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // Игнорируем ошибки доступа к localStorage
    }
  }, [form]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !barcodeCanvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isSmall = form.format === '58x40';
    const widthPx = isSmall ? 685 : 885;
    const heightPx = isSmall ? 472 : 1417;

    canvas.width = widthPx;
    canvas.height = heightPx;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, widthPx, heightPx);

    const padding = isSmall ? 24 : 40;
    const barcodeTargetW = widthPx - padding * 2;
    const barcodeTargetH = isSmall ? 165 : 290;
    ctx.drawImage(barcodeCanvas, padding, padding, barcodeTargetW, barcodeTargetH);

    ctx.fillStyle = '#000000';
    let currentY = padding + barcodeTargetH + (isSmall ? 34 : 70);
    const lineHeight = isSmall ? 32 : 54;
    const fontSize = isSmall ? 24 : 38;
    const smallFontSize = isSmall ? 20 : 32;

    ctx.font = `bold ${fontSize}px Arial, sans-serif`;
    ctx.fillText(form.title.slice(0, isSmall ? 34 : 38), padding, currentY);
    currentY += lineHeight;

    ctx.font = `${fontSize}px Arial, sans-serif`;
    ctx.fillText(`Артикул: ${form.article}`, padding, currentY);
    currentY += lineHeight;

    ctx.fillText(`Цвет: ${form.color}  |  Размер: ${form.size}`, padding, currentY);
    currentY += lineHeight + (isSmall ? 6 : 20);

    ctx.font = `${smallFontSize}px Arial, sans-serif`;
    ctx.fillText(`Продавец: ${form.brandOrSeller}`, padding, currentY);
    currentY += lineHeight - 4;

    ctx.fillText(`Страна производства: ${form.country}`, padding, currentY);

    if (form.showEac) {
      ctx.font = `bold ${isSmall ? 38 : 56}px Arial, sans-serif`;
      ctx.fillText('EAC', widthPx - padding - (isSmall ? 85 : 130), heightPx - padding);
    }
  }, [form, barcodeCanvas]);

  const handleChange = <K extends keyof LabelFormState>(key: K, value: LabelFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleDownloadPdf = () => {
    const canvas = canvasRef.current;
    if (!canvas || barcodeError) return;

    const isSmall = form.format === '58x40';
    const wMm = isSmall ? 58 : 75;
    const hMm = isSmall ? 40 : 120;

    const pdf = new jsPDF({
      orientation: isSmall ? 'landscape' : 'portrait',
      unit: 'mm',
      format: [wMm, hMm],
    });

    const imgData = canvas.toDataURL('image/png', 1.0);
    pdf.addImage(imgData, 'PNG', 0, 0, wMm, hMm);
    pdf.save(`etiketka-${form.format}-${form.article || 'wb'}.pdf`);
  };

  return (
    <div className={styles.card}>
      <div className={styles.formColumn}>
        <h2 className={styles.title}>Генератор этикеток WB / Ozon</h2>

        <label className={styles.field}>
          Размер термоэтикетки:
          <select
            value={form.format}
            onChange={(e) => handleChange('format', e.target.value as LabelFormat)}
            className={styles.input}
          >
            <option value="58x40">58 × 40 мм (стандарт Wildberries)</option>
            <option value="75x120">75 × 120 мм (стандарт Ozon)</option>
          </select>
        </label>

        <label className={styles.field}>
          Баркод (EAN-13 или Code128):
          <input
            type="text"
            value={form.barcode}
            onChange={(e) => handleChange('barcode', e.target.value)}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Наименование товара:
          <input
            type="text"
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            className={styles.input}
          />
        </label>

        <div className={styles.row}>
          <label className={styles.field}>
            Артикул:
            <input
              type="text"
              value={form.article}
              onChange={(e) => handleChange('article', e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            Размер:
            <input
              type="text"
              value={form.size}
              onChange={(e) => handleChange('size', e.target.value)}
              className={styles.input}
            />
          </label>
        </div>

        <div className={styles.row}>
          <label className={styles.field}>
            Цвет:
            <input
              type="text"
              value={form.color}
              onChange={(e) => handleChange('color', e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            Страна:
            <input
              type="text"
              value={form.country}
              onChange={(e) => handleChange('country', e.target.value)}
              className={styles.input}
            />
          </label>
        </div>

        <label className={styles.field}>
          Продавец / Бренд (сохраняется автоматически):
          <input
            type="text"
            value={form.brandOrSeller}
            onChange={(e) => handleChange('brandOrSeller', e.target.value)}
            className={styles.input}
          />
        </label>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={form.showEac}
            onChange={(e) => handleChange('showEac', e.target.checked)}
          />
          Добавить знак EAC
        </label>
      </div>

      <div className={styles.previewColumn}>
        <div className={styles.previewHint}>
          Предпросмотр ({form.format} мм)
        </div>

        <canvas
          ref={canvasRef}
          className={`${styles.canvas} ${form.format === '58x40' ? styles.small : styles.large}`}
        />

        {barcodeError && <p className={styles.error}>{barcodeError}</p>}

        <button
          onClick={handleDownloadPdf}
          disabled={Boolean(barcodeError)}
          className={styles.downloadBtn}
        >
          Скачать этикетку в PDF
        </button>
      </div>
    </div>
  );
};