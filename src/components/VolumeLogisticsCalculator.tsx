import React, { useState } from 'react';
import type { Marketplace } from '../utils/labelPdf';
import styles from './VolumeLogisticsCalculator.module.scss';

export const VolumeLogisticsCalculator: React.FC = () => {
  const [market, setMarket] = useState<Marketplace>('wb');
  const [lengthCm, setLengthCm] = useState<number>(30);
  const [widthCm, setWidthCm] = useState<number>(20);
  const [heightCm, setHeightCm] = useState<number>(10);

  const [firstLiterRub, setFirstLiterRub] = useState<number>(38);
  const [extraLiterRub, setExtraLiterRub] = useState<number>(9.5);
  const [warehouseCoeff, setWarehouseCoeff] = useState<number>(100);

  const handleMarketSwitch = (next: Marketplace) => {
    setMarket(next);
    if (next === 'wb') {
      setFirstLiterRub(38);
      setExtraLiterRub(9.5);
      setWarehouseCoeff(100);
    } else {
      setFirstLiterRub(63);
      setExtraLiterRub(10);
      setWarehouseCoeff(100);
    }
  };

  const volumeLiters = Math.max(0, (lengthCm * widthCm * heightCm) / 1000);
  const roundedLiters = Math.max(1, Math.ceil(volumeLiters));
  const sumSides = lengthCm + widthCm + heightCm;
  const maxSide = Math.max(lengthCm, widthCm, heightCm);

  // Проверка на крупногабарит (КГТ): сторона > 120 см или сумма сторон > 200 см
  const isOversized = maxSide > 120 || sumSides > 200;

  const baseDelivery =
    roundedLiters <= 1
      ? firstLiterRub
      : firstLiterRub + (roundedLiters - 1) * extraLiterRub;

  const finalDelivery = (baseDelivery * warehouseCoeff) / 100;

  return (
    <div className={styles.card}>
      <div className={styles.marketTabs}>
        <button
          type="button"
          onClick={() => handleMarketSwitch('wb')}
          className={`${styles.tabBtn} ${market === 'wb' ? styles.activeWb : ''}`}
        >
          Wildberries
        </button>
        <button
          type="button"
          onClick={() => handleMarketSwitch('ozon')}
          className={`${styles.tabBtn} ${market === 'ozon' ? styles.activeOzon : ''}`}
        >
          Ozon
        </button>
      </div>

      <h2 className={styles.title}>
        Калькулятор объёма упаковки и логистики {market === 'wb' ? 'WB' : 'Ozon'}
      </h2>
      <p className={styles.subtitle}>
        Введите габариты товара в индивидуальной упаковке в сантиметрах, чтобы рассчитать литраж, проверить на КГТ и узнать стоимость логистики.
      </p>

      <div className={styles.grid}>
        <label className={styles.field}>
          Длина упаковки (см):
          <input
            type="number"
            min={1}
            value={lengthCm}
            onChange={(e) => setLengthCm(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Ширина упаковки (см):
          <input
            type="number"
            min={1}
            value={widthCm}
            onChange={(e) => setWidthCm(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Высота упаковки (см):
          <input
            type="number"
            min={1}
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Тариф за 1-й литр (₽):
          <input
            type="number"
            step="0.5"
            value={firstLiterRub}
            onChange={(e) => setFirstLiterRub(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          За каждый доп. литр (₽):
          <input
            type="number"
            step="0.5"
            value={extraLiterRub}
            onChange={(e) => setExtraLiterRub(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Коэффициент склада (%):
          <input
            type="number"
            value={warehouseCoeff}
            onChange={(e) => setWarehouseCoeff(Number(e.target.value))}
            className={styles.input}
          />
        </label>
      </div>

      <div className={styles.resultBox}>
        <div className={styles.mainResult}>
          Объём: {volumeLiters.toFixed(2)} л · Логистика: {finalDelivery.toFixed(1)} ₽
        </div>
        <div className={styles.metrics}>
          <span>Расчётный литраж (округление вверх): <b>{roundedLiters} л</b></span>
          <span>Сумма трёх сторон: <b>{sumSides} см</b></span>
          <span>Максимальная сторона: <b>{maxSide} см</b></span>
        </div>

        {isOversized ? (
          <div className={styles.warningBadge}>
            Внимание: товар попадает в категорию крупногабаритного (КГТ) — одна из сторон больше 120 см или сумма трёх сторон превышает 200 см. Тарифы на логистику и хранение будут повышенными.
          </div>
        ) : (
          <div className={styles.okBadge}>
            Стандартные габариты (не КГТ) — товар принимается на обычные склады по стандартному тарифу.
          </div>
        )}
      </div>
    </div>
  );
};