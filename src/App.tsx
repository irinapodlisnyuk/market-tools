import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PageMeta } from './components/PageMeta';
import { HomePage } from './pages/HomePage';
import { LabelGenerator } from './components/LabelGenerator';
import { UnitEconomicsCalculator } from './components/UnitEconomicsCalculator';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />

          {/* Этикетки */}
          <Route
            path="/etiketki"
            element={
              <PageMeta title="Генератор этикеток WB и Ozon онлайн — MarketTools">
                <LabelGenerator defaultMarket="wb" />
              </PageMeta>
            }
          />
          <Route
            path="/etiketki-wb"
            element={
              <PageMeta title="Генератор этикеток 58×40 для Wildberries — MarketTools">
                <LabelGenerator key="wb" defaultMarket="wb" />
              </PageMeta>
            }
          />
          <Route
            path="/etiketki-ozon"
            element={
              <PageMeta title="Генератор этикеток 75×120 для Ozon — MarketTools">
                <LabelGenerator key="ozon" defaultMarket="ozon" />
              </PageMeta>
            }
          />

          {/* Юнит-экономика */}
          <Route
            path="/unit-economika"
            element={
              <PageMeta title="Калькулятор юнит-экономики WB и Ozon — MarketTools">
                <UnitEconomicsCalculator defaultMarket="wb" />
              </PageMeta>
            }
          />
          <Route
            path="/unit-economika-wb"
            element={
              <PageMeta title="Калькулятор юнит-экономики Wildberries онлайн — MarketTools">
                <UnitEconomicsCalculator key="wb" defaultMarket="wb" />
              </PageMeta>
            }
          />
          <Route
            path="/unit-economika-ozon"
            element={
              <PageMeta title="Калькулятор юнит-экономики Ozon онлайн — MarketTools">
                <UnitEconomicsCalculator key="ozon" defaultMarket="ozon" />
              </PageMeta>
            }
          />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;