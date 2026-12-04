import React, { useState, useEffect, useRef } from "react";
import {
  LABEL_FORMATS,
  type LabelData,
  type LabelFormat,
  type Marketplace,
  type PrintMode,
  renderLabelToCanvas,
  getLabelsPerA4,
  downloadLabelPdf,
  generateRandomEan13,
} from "../utils/labelPdf";
import { BarcodeScannerModal } from "./BarcodeScannerModal";
import styles from "./LabelGenerator.module.scss";

interface Props {
  defaultMarket?: Marketplace;
}

const STORAGE_KEY = "seller_label_draft_v3";

export const LabelGenerator: React.FC<Props> = ({ defaultMarket = "wb" }) => {
  const [form, setForm] = useState<LabelData>(() => {
    const base: LabelData = {
      marketplace: defaultMarket,
      format: defaultMarket === "ozon" ? "75x120" : "58x40",
      printMode: "thermal",
      copiesCount: 24,
      barcode: "2039485712345",
      title: "Футболка хлопковая оверсайз",
      article: "TSH-001-BLK",
      color: "Черный",
      size: "48 (L)",
      brandOrSeller: "ИП Иванов И.И.",
      country: "Россия",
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
        format: defaultMarket === "ozon" ? "75x120" : "58x40",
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
      format: market === "ozon" ? "75x120" : "58x40",
    }));
  };

  const update = <K extends keyof LabelData>(key: K, value: LabelData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const perA4 = getLabelsPerA4(form.format).total;

  return (
    <div className={styles.card}>
      <div className={styles.formColumn}>
        <div className={styles.marketTabs}>
          <button
            type="button"
            onClick={() => handleMarketSwitch("wb")}
            className={`${styles.tabBtn} ${form.marketplace === "wb" ? styles.activeWb : ""}`}
          >
            Wildberries
          </button>
          <button
            type="button"
            onClick={() => handleMarketSwitch("ozon")}
            className={`${styles.tabBtn} ${form.marketplace === "ozon" ? styles.activeOzon : ""}`}
          >
            Ozon
          </button>
        </div>

        <h2 className={styles.title}>
          Генератор этикеток{" "}
          {form.marketplace === "wb" ? "Wildberries" : "Ozon"}
        </h2>

        <div className={styles.row}>
          <label className={styles.field}>
            Размер этикетки:
            <select
              value={form.format}
              onChange={(e) => update("format", e.target.value as LabelFormat)}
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
              onChange={(e) => update("printMode", e.target.value as PrintMode)}
              className={styles.input}
            >
              <option value="thermal">Термопринтер (1 шт.)</option>
              <option value="a4">Лист А4 (сеткой)</option>
            </select>
          </label>
        </div>

        {form.printMode === "a4" && (
          <label className={styles.field}>
            Количество этикеток (на 1 лист А4 — {perA4} шт.):
            <input
              type="number"
              min={1}
              max={500}
              value={form.copiesCount}
              onChange={(e) => update("copiesCount", Number(e.target.value))}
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
              title="Считать штрихкод камерой"
            >
              Камера
            </button>
            <button
              type="button"
              onClick={() => update('barcode', generateRandomEan13())}
              className={styles.generateBtn}
              title="Сгенерировать случайный валидный EAN-13"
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
            onChange={(e) => update("title", e.target.value)}
            className={styles.input}
          />
        </label>

        <div className={styles.row}>
          <label className={styles.field}>
            Артикул:
            <input
              type="text"
              value={form.article}
              onChange={(e) => update("article", e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            Размер:
            <input
              type="text"
              value={form.size}
              onChange={(e) => update("size", e.target.value)}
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
              onChange={(e) => update("color", e.target.value)}
              className={styles.input}
            />
          </label>
          <label className={styles.field}>
            Страна:
            <input
              type="text"
              value={form.country}
              onChange={(e) => update("country", e.target.value)}
              className={styles.input}
            />
          </label>
        </div>

        <label className={styles.field}>
          Продавец / Бренд (сохраняется автоматически):
          <input
            type="text"
            value={form.brandOrSeller}
            onChange={(e) => update("brandOrSeller", e.target.value)}
            className={styles.input}
          />
        </label>

        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={form.showEac}
            onChange={(e) => update("showEac", e.target.checked)}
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
          className={`${styles.canvas} ${form.format === "75x120" ? styles.large : styles.small}`}
        />

        {!isBarcodeValid && (
          <p className={styles.error}>Введите номер штрихкода</p>
        )}

        <button
          type="button"
          onClick={() =>
            canvasRef.current && downloadLabelPdf(canvasRef.current, form)
          }
          disabled={!isBarcodeValid}
          className={styles.downloadBtn}
        >
          {form.printMode === "thermal"
            ? "Скачать этикетку (PDF)"
            : `Скачать лист А4 (${form.copiesCount} шт.)`}
        </button>
      </div>
      {isScannerOpen && (
        <BarcodeScannerModal
          onDetected={(code) => update("barcode", code)}
          onClose={() => setIsScannerOpen(false)}
        />
      )}
    </div>
  );
};
