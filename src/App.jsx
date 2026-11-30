import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { GameDetailPage } from './pages/GameDetailPage';

function NotFoundPage() {
  return (
    <main className="container">
      <div className="status-box">
        <h1>404 — Página no encontrada</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          La ruta solicitada no existe.
        </p>
        <Link to="/" className="btn btn-primary">
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/games/:id" element={<GameDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
