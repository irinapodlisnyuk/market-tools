import React from 'react';
import type { Marketplace } from '../utils/labelPdf';
import styles from './LabelGenerator.module.scss';

interface MarketTabsProps {
  value: Marketplace;
  onChange: (market: Marketplace) => void;
}

export const MarketTabs: React.FC<MarketTabsProps> = ({ value, onChange }) => (
  <div className={styles.marketTabs}>
    <button
      type="button"
      onClick={() => onChange('wb')}
      className={`${styles.tabBtn} ${value === 'wb' ? styles.activeWb : ''}`}
    >
      Wildberries
    </button>
    <button
      type="button"
      onClick={() => onChange('ozon')}
      className={`${styles.tabBtn} ${value === 'ozon' ? styles.activeOzon : ''}`}
    >
      Ozon
    </button>
    <button
      type="button"
      onClick={() => onChange('ym')}
      className={`${styles.tabBtn} ${value === 'ym' ? styles.activeYm : ''}`}
    >
      Яндекс Маркет
    </button>
  </div>
);