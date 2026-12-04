import type { Marketplace } from './labelPdf';

export type TaxRegime = 'usn6' | 'usn7' | 'usn15' | 'ausn8' | 'npd6' | 'usn1';
export type CalcMode = 'profitFromPrice' | 'priceFromProfit';

export interface UnitCalcInput {
  market: Marketplace;
  mode: CalcMode;
  salePrice: number;
  targetProfit: number;
  costPrice: number;
  commissionPercent: number;
  deliveryToClient: number;
  returnCost: number;
  buyoutPercent: number;
  taxRegime: TaxRegime;
  acquiringPercent: number;
  lastMilePercent: number;
}

export interface UnitCalcResult {
  activePrice: number;
  netProfit: number;
  marginPercent: number;
  roiPercent: number;
  commissionRub: number;
  effectiveLogistics: number;
  extraRub: number;
  taxRub: number;
  isPositive: boolean;
}

export const MARKET_DEFAULTS: Record<
  Marketplace,
  { name: string; shortName: string; commission: number; acquiring: number; lastMile: number }
> = {
  wb: { name: 'Wildberries', shortName: 'WB', commission: 19, acquiring: 0, lastMile: 0 },
  ozon: { name: 'Ozon', shortName: 'Ozon', commission: 18, acquiring: 1.5, lastMile: 5.5 },
  ym: { name: 'Яндекс Маркет', shortName: 'Яндекс Маркета', commission: 12, acquiring: 1.8, lastMile: 0 },
};

const INCOME_TAX_RATES: Record<TaxRegime, number> = {
  usn6: 6,
  npd6: 6,
  usn7: 7,
  ausn8: 8,
  usn1: 1,
  usn15: 0, // для УСН 15% налог считается от разницы доходов и расходов
};

export function calculateUnitEconomics(input: UnitCalcInput): UnitCalcResult {
  const {
    market,
    mode,
    salePrice,
    targetProfit,
    costPrice,
    commissionPercent,
    deliveryToClient,
    returnCost,
    buyoutPercent,
    taxRegime,
    acquiringPercent,
    lastMilePercent,
  } = input;

  const buyoutRate = Math.max(1, Math.min(100, buyoutPercent)) / 100;
  const effectiveLogistics = (deliveryToClient + (1 - buyoutRate) * returnCost) / buyoutRate;

  const extraPercent =
    market === 'ozon'
      ? acquiringPercent + lastMilePercent
      : market === 'ym'
        ? acquiringPercent
        : 0;

  const incomeTaxPercent = INCOME_TAX_RATES[taxRegime];

  // Подбор цены от желаемой прибыли или расчёт от введённой цены
  let activePrice = salePrice;
  if (mode === 'priceFromProfit') {
    if (taxRegime === 'usn15') {
      const baseRequired = costPrice + effectiveLogistics + targetProfit / 0.85;
      const keepRate = Math.max(0.05, 1 - (commissionPercent + extraPercent) / 100);
      activePrice = Math.ceil(baseRequired / keepRate);
    } else {
      const fixedCosts = costPrice + effectiveLogistics + targetProfit;
      const keepRate = Math.max(0.05, 1 - (commissionPercent + extraPercent + incomeTaxPercent) / 100);
      activePrice = Math.ceil(fixedCosts / keepRate);
    }
  }

  const commissionRub = (activePrice * commissionPercent) / 100;
  const extraRub =
    market === 'ozon'
      ? (activePrice * acquiringPercent) / 100 + Math.min(500, (activePrice * lastMilePercent) / 100)
      : market === 'ym'
        ? (activePrice * acquiringPercent) / 100
        : 0;

  const profitBeforeTax = activePrice - costPrice - commissionRub - effectiveLogistics - extraRub;

  const taxRub =
    taxRegime === 'usn15'
      ? Math.max(Math.max(0, profitBeforeTax) * 0.15, activePrice * 0.01)
      : (activePrice * incomeTaxPercent) / 100;

  const netProfit = profitBeforeTax - taxRub;
  const marginPercent = activePrice > 0 ? (netProfit / activePrice) * 100 : 0;
  const roiPercent = costPrice > 0 ? (netProfit / costPrice) * 100 : 0;

  return {
    activePrice,
    netProfit,
    marginPercent,
    roiPercent,
    commissionRub,
    effectiveLogistics,
    extraRub,
    taxRub,
    isPositive: netProfit >= 0,
  };
}
