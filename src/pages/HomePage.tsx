import React from "react";
import { Link } from "react-router-dom";
import { PageMeta } from "../components/PageMeta";
import styles from "../App.module.scss";

export const HomePage: React.FC = () => (
  <PageMeta title="MarketTools — Инструменты и калькуляторы для селлеров WB и Ozon">
    <section className={styles.hero}>
      <div className={styles.badges}>
        <span className={styles.badgeWb}>Wildberries</span>
        <span className={styles.badgeOzon}>Ozon</span>
        <span className={styles.badgeYm}>Яндекс Маркет</span>
      </div>
      <h1 className={styles.heroTitle}>
        Инструменты для продавцов маркетплейсов
      </h1>
      <p className={styles.heroSubtitle}>
        Бесплатные утилиты для работы с Wildberries и Ozon прямо в браузере —
        без регистрации и подписок.
      </p>
    </section>

    <div className={styles.cardsGrid}>
      <Link to="/etiketki" className={styles.card}>
        <h2 className={styles.cardTitle}>
          Генератор этикеток 58×40 и 75×120 →
        </h2>
        <p className={styles.cardText}>
          Создание термоэтикеток со штрихкодом EAN-13 / Code128, знаком EAC и
          выгрузкой в PDF.
        </p>
      </Link>

      <Link to="/unit-economika" className={styles.card}>
        <h2 className={styles.cardTitle}>Калькулятор юнит-экономики →</h2>
        <p className={styles.cardText}>
          Расчёт чистой прибыли, маржинальности и ROI с учётом комиссии,
          логистики, возвратов и налога УСН.
        </p>
      </Link>
      <Link to="/obem-logistika" className={styles.card}>
        <h2 className={styles.cardTitle}>Калькулятор объёма и логистики →</h2>
        <p className={styles.cardText}>
          Расчёт литража упаковки Д×Ш×В, проверка габаритов на КГТ и стоимость
          доставки до клиента.
        </p>
      </Link>
    </div>
  </PageMeta>
);
