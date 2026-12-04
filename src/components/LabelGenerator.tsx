import React, { useState, useEffect, useRef } from 'react';
import {
  LABEL_FORMATS,
  type LabelData,
  type LabelFormat,
  type Marketplace,
  type PrintMode,
  renderLabelToCanvas,
  getLabelsPerA4,
  generateRandomEan13,
} from '../utils/labelPdf';
import { MarketTabs } from './MarketTabs';
import { LabelPreview } from './LabelPreview';
import { BarcodeScannerModal } from './BarcodeScannerModal';
import styles from './LabelGenerator.module.scss';

interface Props {
  defaultMarket?: Marketplace;
}

const STORAGE_KEY = 'seller_label_draft_v4';

const MARKET_NAMES: Record<Marketplace, string> = {
  wb: 'Wildberries',
  ozon: 'Ozon',
  ym: 'Яндекс Маркет',
};

const DEFAULT_FORMAT: Record<Marketplace, LabelFormat> = {
  wb: '58x40',
  ozon: '75x120',
  ym: '75x120-ym',
};

export const LabelGenerator: React.FC<Props> = ({ defaultMarket = 'wb' }) => {
  const [form, setForm] = useState<LabelData>(() => {
    const base: LabelData = {
      marketplace: defaultMarket,
      format: DEFAULT_FORMAT[defaultMarket],
      printMode: 'thermal',
      copiesCount: 24,
      barcode: '2039485712345',
      title: 'Футболка хлопковая оверсайз',
      article: 'TSH-001-BLK',
      color: 'Черный',
      size: '48 (L)',
      brandOrSeller: 'ИП Иванов И.И.',
      country: 'Россия',
      showEac: true,
    };

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return base;
      const parsed = JSON.parse(saved);
      return {
        ...base,
        ...parsed,
        marketplace: defaultMarket,
        format: DEFAULT_FORMAT[defaultMarket],
      };
    } catch {
      return base;
    }
  });

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isBarcodeValid = form.barcode.trim().length > 0;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    if (canvasRef.current && isBarcodeValid) {
      renderLabelToCanvas(canvasRef.current, form);
    }
  }, [form, isBarcodeValid]);

  const handleMarketSwitch = (market: Marketplace) => {
    setForm((prev) => ({
      ...prev,
      marketplace: market,
      format: DEFAULT_FORMAT[market],
    }));
  };

  const update = <K extends keyof LabelData>(key: K, value: LabelData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const perA4 = getLabelsPerA4(form.format).total;

  return (
    <div className={styles.card}>
      <div className={styles.formColumn}>
        <MarketTabs value={form.marketplace} onChange={handleMarketSwitch} />

        <h2 className={styles.title}>
          Генератор этикеток {MARKET_NAMES[form.marketplace]}
        </h2>

        <div className={styles.row}>
          <label className={styles.field}>
            Размер этикетки:
            <select
              value={form.format}
              onChange={(e) => update('format', e.target.value as LabelFormat)}
              className={styles.input}
            >
              {Object.entries(LABEL_FORMATS).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            Формат печати:
            <select
              value={form.printMode}
              onChange={(e) => update('printMode', e.target.value as PrintMode)}
              className={styles.input}
            >
              <option value="thermal">Термопринтер (1 шт.)</option>
              <option value="a4">Лист А4 (сеткой)</option>
            </select>
          </label>
        </div>

        {form.printMode === 'a4' && (
          <label className={styles.field}>
            Количество этикеток (на 1 лист А4 — {perA4} шт.):
            <input
              type="number"
              min={1}
              max={500}
              value={form.copiesCount}
              onChange={(e) => update('copiesCount', Number(e.target.value))}
              className={styles.input}
            />
          </label>
        )}

        <label className={styles.field}>
          Баркод (EAN-13 или Code128):
          <div className={styles.barcodeRow}>
            <input
              type="text"
              value={form.barcode}
              onChange={(e) => update('barcode', e.target.value)}
              className={styles.input}
            />
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className={styles.generateBtn}
            >
              Камера
            </button>
            <button
              type="button"
              onClick={() => update('barcode', generateRandomEan13())}
              className={styles.generateBtn}
            >
              Новый EAN-13
            </button>
          </div>
        </label>

        <label className={styles.field}>
          Наименование товара:
          <input
            type="text"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            className={styles.input}
          />
        </label>

        <div className={styles.row}>
          <label className={styles.field}>
            Артикул:
            <input
              type="text"
              value={form.article}
              onChange={(e) => update('article', e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            Размер:
            <input
              type="text"
              value={form.size}
              onChange={(e) => update('size', e.target.value)}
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
              onChange={(e) => update('color', e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            Страна:
            <input
              type="text"
              value={form.country}
              onChange={(e) => update('country', e.target.value)}
              className={styles.input}
            />
          </label>
        </div>

        <label className={styles.field}>
          Продавец / Бренд (сохраняется автоматически):
          <input
            type="text"
            value={form.brandOrSeller}
            onChange={(e) => update('brandOrSeller', e.target.value)}
            className={styles.input}
          />
        </label>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={form.showEac}
            onChange={(e) => update('showEac', e.target.checked)}
          />
          Добавить знак EAC
        </label>
      </div>

      <LabelPreview
        canvasRef={canvasRef}
        form={form}
        isBarcodeValid={isBarcodeValid}
      />

      {isScannerOpen && (
        <BarcodeScannerModal
          onDetected={(code) => update('barcode', code)}
          onClose={() => setIsScannerOpen(false)}
        />
      )}
    </div>
  );
};