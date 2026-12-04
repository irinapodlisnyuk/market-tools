import React, { useState } from 'react';
import type { Marketplace } from '../utils/labelPdf';
import {
  type CalcMode,
  type TaxRegime,
  type UnitCalcInput,
  MARKET_DEFAULTS,
  calculateUnitEconomics,
} from '../utils/unitEconomics';
import { MarketTabs } from './MarketTabs';
import styles from './UnitEconomicsCalculator.module.scss';

interface Props {
  defaultMarket?: Marketplace;
}

export const UnitEconomicsCalculator: React.FC<Props> = ({ defaultMarket = 'wb' }) => {
  const [form, setForm] = useState<UnitCalcInput>(() => {
    const def = MARKET_DEFAULTS[defaultMarket];
    return {
      market: defaultMarket,
      mode: 'profitFromPrice',
      salePrice: 1800,
      targetProfit: 450,
      costPrice: 550,
      commissionPercent: def.commission,
      deliveryToClient: 85,
      returnCost: 50,
      buyoutPercent: 80,
      taxRegime: 'usn6',
      acquiringPercent: def.acquiring,
      lastMilePercent: def.lastMile,
    };
  });

  const update = <K extends keyof UnitCalcInput>(key: K, value: UnitCalcInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleMarketChange = (next: Marketplace) => {
    const def = MARKET_DEFAULTS[next];
    setForm((prev) => ({
      ...prev,
      market: next,
      commissionPercent: def.commission,
      acquiringPercent: def.acquiring,
      lastMilePercent: def.lastMile,
    }));
  };

  const res = calculateUnitEconomics(form);
  const marketInfo = MARKET_DEFAULTS[form.market];

  return (
    <div className={styles.card}>
      <MarketTabs value={form.market} onChange={handleMarketChange} />

      <h2 className={styles.title}>Калькулятор юнит-экономики {marketInfo.name}</h2>

      <div className={styles.modeSwitch}>
        {(['profitFromPrice', 'priceFromProfit'] as CalcMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => update('mode', m)}
            className={`${styles.modeBtn} ${form.mode === m ? styles.modeActive : ''}`}
          >
            {m === 'profitFromPrice'
              ? 'Посчитать прибыль от цены'
              : 'Подобрать цену от желаемой прибыли'}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        {form.mode === 'profitFromPrice' ? (
          <label className={styles.field}>
            Цена продажи (₽):
            <input
              type="number"
              value={form.salePrice}
              onChange={(e) => update('salePrice', Number(e.target.value))}
              className={styles.input}
            />
          </label>
        ) : (
          <label className={styles.field}>
            Желаемая чистая прибыль (₽):
            <input
              type="number"
              value={form.targetProfit}
              onChange={(e) => update('targetProfit', Number(e.target.value))}
              className={styles.input}
            />
          </label>
        )}

        <label className={styles.field}>
          Себестоимость + упаковка (₽):
          <input
            type="number"
            value={form.costPrice}
            onChange={(e) => update('costPrice', Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Комиссия {marketInfo.shortName} (%):
          <input
            type="number"
            value={form.commissionPercent}
            onChange={(e) => update('commissionPercent', Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Логистика до клиента (₽):
          <input
            type="number"
            value={form.deliveryToClient}
            onChange={(e) => update('deliveryToClient', Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Обратная логистика возврата (₽):
          <input
            type="number"
            value={form.returnCost}
            onChange={(e) => update('returnCost', Number(e.target.value))}
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          Процент выкупа (%):
          <input
            type="number"
            min={1}
            max={100}
            value={form.buyoutPercent}
            onChange={(e) => update('buyoutPercent', Number(e.target.value))}
            className={styles.input}
          />
        </label>

        {form.market !== 'wb' && (
          <label className={styles.field}>
            {form.market === 'ozon' ? 'Эквайринг Ozon (%):' : 'Приём платежей / Эквайринг (%):'}
            <input
              type="number"
              step="0.1"
              value={form.acquiringPercent}
              onChange={(e) => update('acquiringPercent', Number(e.target.value))}
              className={styles.input}
            />
          </label>
        )}

        {form.market === 'ozon' && (
          <label className={styles.field}>
            Последняя миля (% до 500 ₽):
            <input
              type="number"
              step="0.1"
              value={form.lastMilePercent}
              onChange={(e) => update('lastMilePercent', Number(e.target.value))}
              className={styles.input}
            />
          </label>
        )}

        <label className={styles.field}>
          Система налогообложения:
          <select
            value={form.taxRegime}
            onChange={(e) => update('taxRegime', e.target.value as TaxRegime)}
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

      <div className={`${styles.resultBox} ${res.isPositive ? styles.positive : styles.negative}`}>
        <div className={styles.profitTitle}>
          {form.mode === 'profitFromPrice'
            ? `Чистая прибыль с 1 продажи: ${res.netProfit.toFixed(0)} ₽`
            : `Рекомендуемая цена продажи: ${res.activePrice.toLocaleString('ru-RU')} ₽`}
        </div>
        <div className={styles.metrics}>
          {form.mode === 'priceFromProfit' && (
            <span>Чистая прибыль: <b>{res.netProfit.toFixed(0)} ₽</b></span>
          )}
          <span>Маржинальность: <b>{res.marginPercent.toFixed(1)}%</b></span>
          <span>Окупаемость (ROI): <b>{res.roiPercent.toFixed(0)}%</b></span>
          <span>Комиссия: <b>{res.commissionRub.toFixed(0)} ₽</b></span>
          <span>Логистика (с возвратами): <b>{res.effectiveLogistics.toFixed(0)} ₽</b></span>
          {form.market !== 'wb' && (
            <span>
              {form.market === 'ozon' ? 'Эквайринг + посл. миля:' : 'Приём платежей:'}{' '}
              <b>{res.extraRub.toFixed(0)} ₽</b>
            </span>
          )}
          <span>Налог: <b>{res.taxRub.toFixed(0)} ₽</b></span>
        </div>
      </div>
    </div>
  );
};