import { Link } from 'react-router-dom';

export function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-badge" aria-hidden="true">
            RX
          </span>
          <span>RAWG Explorer</span>
        </Link>

        <div className="security-pill" title="API Key protegida en servidor proxy y DOM sanitizado">
          <span aria-hidden="true">🛡️</span>
          <span>Proxy Seguro + DOMPurify</span>
        </div>
      </div>
    </header>
  );
}
