import React from 'react';
import { type LabelData, downloadLabelPdf } from '../utils/labelPdf';
import styles from './LabelGenerator.module.scss';

interface LabelPreviewProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  form: LabelData;
  isBarcodeValid: boolean;
}

export const LabelPreview: React.FC<LabelPreviewProps> = ({
  canvasRef,
  form,
  isBarcodeValid,
}) => {
  const isVerticalLarge = form.format === '75x120' || form.format === '75x120-ym';
  const displaySize = form.format.replace('-ym', '');

  return (
    <div className={styles.previewColumn}>
      <div className={styles.previewHint}>Предпросмотр ({displaySize} мм)</div>

      <canvas
        ref={canvasRef}
        className={`${styles.canvas} ${isVerticalLarge ? styles.large : styles.small}`}
      />

      {!isBarcodeValid && <p className={styles.error}>Введите номер штрихкода</p>}

      <button
        type="button"
        onClick={() => canvasRef.current && downloadLabelPdf(canvasRef.current, form)}
        disabled={!isBarcodeValid}
        className={styles.downloadBtn}
      >
        {form.printMode === 'thermal'
          ? 'Скачать этикетку (PDF)'
          : `Скачать лист А4 (${form.copiesCount} шт.)`}
      </button>
    </div>
  );
};
