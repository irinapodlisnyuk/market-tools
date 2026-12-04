import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import styles from './LabelGenerator.module.scss';

interface BarcodeScannerModalProps {
  onDetected: (code: string) => void;
  onClose: () => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  onDetected,
  onClose,
}) => {
  const [cameraError, setCameraError] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const elementId = 'qr-reader-container';
    const html5QrCode = new Html5Qrcode(elementId);
    scannerRef.current = html5QrCode;

    html5QrCode
      .start(
        { facingMode: 'environment' }, // Основная (задняя) камера на телефоне
        {
          fps: 10,
          qrbox: { width: 250, height: 120 },
        },
        (decodedText) => {
          // Как только штрихкод распознан — останавливаем камеру и передаём код
          html5QrCode
            .stop()
            .catch(() => {})
            .finally(() => {
              onDetected(decodedText);
              onClose();
            });
        },
        () => {
          // Игнорируем кадры без штрихкода в процессе наведения
        }
      )
      .catch(() => {
        setCameraError(
          'Не удалось запустить камеру. Проверьте разрешение в браузере (работает только по HTTPS или на localhost).'
        );
      });

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [onDetected, onClose]);

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>Наведите камеру на штрихкод</h3>
          <button type="button" onClick={onClose} className={styles.closeBtn}>
            ✕
          </button>
        </div>

        <div id="qr-reader-container" className={styles.scannerViewport} />

        {cameraError && <p className={styles.error}>{cameraError}</p>}

        <p className={styles.scannerHint}>
          Поддерживаются штрихкоды EAN-13, Code128, QR и DataMatrix.
        </p>
      </div>
    </div>
  );
};