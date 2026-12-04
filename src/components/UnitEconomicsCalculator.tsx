import React, { useState } from 'react';
import styles from './UnitEconomicsCalculator.module.scss';

export const UnitEconomicsCalculator: React.FC = () => {
  const [salePrice, setSalePrice] = useState<number>(1800);
  const [costPrice, setCostPrice] = useState<number>(550);
  const [commissionPercent, setCommissionPercent] = useState<number>(19);
  const [deliveryToClient, setDeliveryToClient] = useState<number>(85);
  const [returnCost, setReturnCost] = useState<number>(50);
  const [buyoutPercent, setBuyoutPercent] = useState<number>(80);
  const [taxPercent, setTaxPercent] = useState<number>(6);

  const buyoutRate = Math.max(1, Math.min(100, buyoutPercent)) / 100;
  const commissionRub = (salePrice * commissionPercent) / 100;
  const taxRub = (salePrice * taxPercent) / 100;

  const effectiveLogistics =
    (deliveryToClient + (1 - buyoutRate) * returnCost) / buyoutRate;

  const netProfit =
    salePrice - costPrice - commissionRub - effectiveLogistics - taxRub;
  const marginPercent = salePrice > 0 ? (netProfit / salePrice) * 100 : 0;
  const roiPercent = costPrice > 0 ? (netProfit / costPrice) * 100 : 0;

  const isPositive = netProfit >= 0;

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>Калькулятор юнит-экономики WB / Ozon</h2>

      <div className={styles.grid}>
        <label className={styles.field}>
          Цена продажи (₽):
          <input
            type="number"
            value={salePrice}
            onChange={(e) => setSalePrice(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Себестоимость + упаковка (₽):
          <input
            type="number"
            value={costPrice}
            onChange={(e) => setCostPrice(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Комиссия маркетплейса (%):
          <input
            type="number"
            value={commissionPercent}
            onChange={(e) => setCommissionPercent(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Логистика до клиента (₽):
          <input
            type="number"
            value={deliveryToClient}
            onChange={(e) => setDeliveryToClient(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Обратная логистика возврата (₽):
          <input
            type="number"
            value={returnCost}
            onChange={(e) => setReturnCost(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Процент выкупа (%):
          <input
            type="number"
            min={1}
            max={100}
            value={buyoutPercent}
            onChange={(e) => setBuyoutPercent(Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Налог УСН (%):
          <select
            value={taxPercent}
            onChange={(e) => setTaxPercent(Number(e.target.value))}
            className={styles.input}
          >
            <option value={6}>6% (УСН Доходы)</option>
            <option value={7}>7% (Доходы + 1% свыше 300 тыс.)</option>
            <option value={1}>1% (Льготный регион)</option>
          </select>
        </label>
      </div>

      <div className={`${styles.resultBox} ${isPositive ? styles.positive : styles.negative}`}>
        <div className={styles.profitTitle}>
          Чистая прибыль с 1 продажи: {netProfit.toFixed(0)} ₽
        </div>
        <div className={styles.metrics}>
          <span>Маржинальность: <b>{marginPercent.toFixed(1)}%</b></span>
          <span>Окупаемость вложений (ROI): <b>{roiPercent.toFixed(0)}%</b></span>
          <span>Комиссия: <b>{commissionRub.toFixed(0)} ₽</b></span>
          <span>Логистика (с учётом возвратов): <b>{effectiveLogistics.toFixed(0)} ₽</b></span>
          <span>Налог: <b>{taxRub.toFixed(0)} ₽</b></span>
        </div>
      </div>
    </div>
  );
};
