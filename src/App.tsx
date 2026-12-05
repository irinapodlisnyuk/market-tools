import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PageMeta } from './components/PageMeta';
import { SeoArticle } from './components/SeoArticle';
import { HomePage } from './pages/HomePage';
import { SEO_DATA } from './data/seoContent';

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
                <PageMeta title={SEO_DATA.labels.title} description={SEO_DATA.labels.description}>
                  <LabelGenerator />
                  <SeoArticle
                    mainTitle={SEO_DATA.labels.articleTitle}
                    sections={SEO_DATA.labels.sections}
                  />
                </PageMeta>
              }
            />
            <Route
              path="/unit-economika"
              element={
                <PageMeta title={SEO_DATA.unit.title} description={SEO_DATA.unit.description}>
                  <UnitEconomicsCalculator />
                  <SeoArticle
                    mainTitle={SEO_DATA.unit.articleTitle}
                    sections={SEO_DATA.unit.sections}
                  />
                </PageMeta>
              }
            />
            <Route
              path="/obem-logistika"
              element={
                <PageMeta title={SEO_DATA.volume.title} description={SEO_DATA.volume.description}>
                  <VolumeLogisticsCalculator />
                  <SeoArticle
                    mainTitle={SEO_DATA.volume.articleTitle}
                    sections={SEO_DATA.volume.sections}
                  />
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
