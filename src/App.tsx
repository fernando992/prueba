import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/components/organisms/layout/AppLayout';
import { DashboardPage } from '@/pages/Dashboard';
import { NuevaOrdenPage } from '@/pages/NuevaOrden';
import { CatalogoPage } from '@/pages/Catalogo';
import { RecepcionPage } from '@/pages/Recepcion';
import { ResultadosPage } from '@/pages/Resultados';
import { ReportesPage } from '@/pages/Reportes';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/nueva-orden" element={<NuevaOrdenPage />} />
          <Route path="/catalogo" element={<CatalogoPage />} />
          <Route path="/recepcion" element={<RecepcionPage />} />
          <Route path="/resultados" element={<ResultadosPage />} />
          <Route path="/reportes" element={<ReportesPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
