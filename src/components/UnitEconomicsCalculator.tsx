import React, { useState } from 'react';
import type { Marketplace } from '../utils/labelPdf';
import styles from './UnitEconomicsCalculator.module.scss';

type TaxRegime = 'usn6' | 'usn7' | 'usn15' | 'ausn8' | 'npd6' | 'usn1';

interface Props {
  defaultMarket?: Marketplace;
}

export const UnitEconomicsCalculator: React.FC<Props> = ({ defaultMarket = 'wb' }) => {
  const [market, setMarket] = useState<Marketplace>(defaultMarket);
  const [salePrice, setSalePrice] = useState<number>(1800);
  const [costPrice, setCostPrice] = useState<number>(550);
  const [commissionPercent, setCommissionPercent] = useState<number>(19);
  const [deliveryToClient, setDeliveryToClient] = useState<number>(85);
  const [returnCost, setReturnCost] = useState<number>(50);
  const [buyoutPercent, setBuyoutPercent] = useState<number>(80);
  const [taxRegime, setTaxRegime] = useState<TaxRegime>('usn6');

  // Дополнительные расходы для Ozon
  const [acquiringPercent, setAcquiringPercent] = useState<number>(1.5);
  const [lastMilePercent, setLastMilePercent] = useState<number>(5.5);

  const buyoutRate = Math.max(1, Math.min(100, buyoutPercent)) / 100;
  const commissionRub = (salePrice * commissionPercent) / 100;

  const effectiveLogistics =
    (deliveryToClient + (1 - buyoutRate) * returnCost) / buyoutRate;

  // Эквайринг и последняя миля считаются только для Ozon (последняя миля не более 500 ₽)
  const ozonExtraRub =
    market === 'ozon'
      ? (salePrice * acquiringPercent) / 100 + Math.min(500, (salePrice * lastMilePercent) / 100)
      : 0;

  const profitBeforeTax =
    salePrice - costPrice - commissionRub - effectiveLogistics - ozonExtraRub;

  let taxRub = 0;
  if (taxRegime === 'usn6' || taxRegime === 'npd6') {
    taxRub = salePrice * 0.06;
  } else if (taxRegime === 'usn7') {
    taxRub = salePrice * 0.07;
  } else if (taxRegime === 'usn1') {
    taxRub = salePrice * 0.01;
  } else if (taxRegime === 'ausn8') {
    taxRub = salePrice * 0.08;
  } else if (taxRegime === 'usn15') {
    const taxFromMargin = Math.max(0, profitBeforeTax) * 0.15;
    const minTax = salePrice * 0.01;
    taxRub = Math.max(taxFromMargin, minTax);
  }

  const netProfit = profitBeforeTax - taxRub;
  const marginPercent = salePrice > 0 ? (netProfit / salePrice) * 100 : 0;
  const roiPercent = costPrice > 0 ? (netProfit / costPrice) * 100 : 0;
  const isPositive = netProfit >= 0;

  return (
    <div className={styles.card}>
      <div className={styles.marketTabs}>
        <button
          type="button"
          onClick={() => setMarket('wb')}
          className={`${styles.tabBtn} ${market === 'wb' ? styles.activeWb : ''}`}
        >
          Wildberries
        </button>
        <button
          type="button"
          onClick={() => setMarket('ozon')}
          className={`${styles.tabBtn} ${market === 'ozon' ? styles.activeOzon : ''}`}
        >
          Ozon
        </button>
      </div>

      <h2 className={styles.title}>
        Калькулятор юнит-экономики {market === 'wb' ? 'Wildberries' : 'Ozon'}
      </h2>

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
          Комиссия {market === 'wb' ? 'WB' : 'Ozon'} (%):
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

        {market === 'ozon' && (
          <>
            <label className={styles.field}>
              Эквайринг Ozon (%):
              <input
                type="number"
                step="0.1"
                value={acquiringPercent}
                onChange={(e) => setAcquiringPercent(Number(e.target.value))}
                className={styles.input}
              />
            </label>

            <label className={styles.field}>
              Последняя миля (% до 500 ₽):
              <input
                type="number"
                step="0.1"
                value={lastMilePercent}
                onChange={(e) => setLastMilePercent(Number(e.target.value))}
                className={styles.input}
              />
            </label>
          </>
        )}

        <label className={styles.field}>
          Система налогообложения:
          <select
            value={taxRegime}
            onChange={(e) => setTaxRegime(e.target.value as TaxRegime)}
            className={styles.input}
          >
            <option value="usn6">УСН 6% (Доходы)</option>
            <option value="usn15">УСН 15% (Доходы − Расходы)</option>
            <option value="usn7">УСН 7% (Доходы + 1% свыше 300 тыс.)</option>
            <option value="ausn8">АУСН 8% (Доходы)</option>
            <option value="npd6">Самозанятый / НПД 6%</option>
            <option value="usn1">УСН 1% (Льготный регион)</option>
          </select>
        </label>
      </div>

      <div className={`${styles.resultBox} ${isPositive ? styles.positive : styles.negative}`}>
        <div className={styles.profitTitle}>
          Чистая прибыль с 1 продажи: {netProfit.toFixed(0)} ₽
        </div>
        <div className={styles.metrics}>
          <span>Маржинальность: <b>{marginPercent.toFixed(1)}%</b></span>
          <span>Окупаемость (ROI): <b>{roiPercent.toFixed(0)}%</b></span>
          <span>Комиссия: <b>{commissionRub.toFixed(0)} ₽</b></span>
          <span>Логистика (с возвратами): <b>{effectiveLogistics.toFixed(0)} ₽</b></span>
          {market === 'ozon' && (
            <span>Эквайринг + посл. миля: <b>{ozonExtraRub.toFixed(0)} ₽</b></span>
          )}
          <span>Налог: <b>{taxRub.toFixed(0)} ₽</b></span>
        </div>
      </div>
    </div>
  );
};