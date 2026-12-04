import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PageMeta } from './components/PageMeta';
import { HomePage } from './pages/HomePage';

// Тяжёлые инструменты подгружаются только при переходе на их страницу
const LabelGenerator = lazy(() =>
  import('./components/LabelGenerator').then((m) => ({ default: m.LabelGenerator }))
);
const UnitEconomicsCalculator = lazy(() =>
  import('./components/UnitEconomicsCalculator').then((m) => ({
    default: m.UnitEconomicsCalculator,
  }))
);
const VolumeLogisticsCalculator = lazy(() =>
  import('./components/VolumeLogisticsCalculator').then((m) => ({
    default: m.VolumeLogisticsCalculator,
  }))
);

const PageLoader = () => (
  <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
    Загрузка инструмента...
  </div>
);

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/etiketki"
              element={
                <PageMeta title="Генератор этикеток WB, Ozon и Яндекс Маркет — MarketTools">
                  <LabelGenerator />
                </PageMeta>
              }
            />
            <Route
              path="/unit-economika"
              element={
                <PageMeta title="Калькулятор юнит-экономики WB, Ozon и Яндекс Маркет — MarketTools">
                  <UnitEconomicsCalculator />
                </PageMeta>
              }
            />
            <Route
              path="/obem-logistika"
              element={
                <PageMeta title="Калькулятор объёма упаковки и логистики — MarketTools">
                  <VolumeLogisticsCalculator />
                </PageMeta>
              }
            />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
}

export default App;