import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { LabelGenerator } from './components/LabelGenerator';
import { UnitEconomicsCalculator } from './components/UnitEconomicsCalculator';
import styles from './App.module.scss';

const PageMeta: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  useEffect(() => {
    document.title = title;
  }, [title]);
  return <>{children}</>;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className={styles.app}>
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoBadge}>MT</span>
          <span>
            Market<span className={styles.logoAccent}>Tools</span>
          </span>
        </Link>

        <nav className={styles.nav}>
          <Link to="/etiketki" className={styles.navLink}>
            Генератор этикеток
          </Link>
          <Link to="/unit-economika" className={styles.navLink}>
            Юнит-экономика
          </Link>
        </nav>
      </div>
    </header>

    <main className={styles.main}>{children}</main>

    <footer className={styles.footer}>
      © {new Date().getFullYear()} MarketTools — Бесплатные инструменты для селлеров WB и Ozon
    </footer>
  </div>
);

const HomePage: React.FC = () => (
  <PageMeta title="MarketTools — Инструменты и калькуляторы для селлеров WB и Ozon">
    <h1 className={styles.heroTitle}>Инструменты для продавцов маркетплейсов</h1>
    <p className={styles.heroSubtitle}>
      Бесплатные утилиты для работы с Wildberries и Ozon прямо в браузере — без регистрации.
    </p>
    <div className={styles.cardsGrid}>
      <Link to="/etiketki" className={styles.card}>
        <h2 className={styles.cardTitle}>Генератор этикеток 58×40 и 75×120 →</h2>
        <p className={styles.cardText}>
          Создание термоэтикеток со штрихкодом и выгрузка в PDF.
        </p>
      </Link>
      <Link to="/unit-economika" className={styles.card}>
        <h2 className={styles.cardTitle}>Калькулятор юнит-экономики →</h2>
        <p className={styles.cardText}>
          Расчёт чистой прибыли с учётом комиссии, логистики и выкупа.
        </p>
      </Link>
    </div>
  </PageMeta>
);

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/etiketki"
            element={
              <PageMeta title="Генератор этикеток WB и Ozon онлайн — MarketTools">
                <LabelGenerator />
              </PageMeta>
            }
          />
          <Route
            path="/unit-economika"
            element={
              <PageMeta title="Калькулятор юнит-экономики WB и Ozon — MarketTools">
                <UnitEconomicsCalculator />
              </PageMeta>
            }
          />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;