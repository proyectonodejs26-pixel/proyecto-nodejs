import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import CajaDiariaPage from './pages/cajaDiaria/CajaDiariaPage';
import CajaGeneralPage from './pages/cajaGeneral/CajaGeneralPage';
import MovimientoCajaGeneralPage from './pages/cajaGeneral/MovimientoCajaGeneralPage';
import ProductoPage from './pages/productos/ProductoPage';
import UsuariosPage from './pages/usuarios/UsuariosPage';
import MesasRoutes from './routes/MesasRoutes';
import './App.css';

function ProtectedRoutes() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!usuario) return <Navigate to="/login" replace />;

  const paginaActual = location.pathname.startsWith('/mesas')
    ? 'Mesas'
    : location.pathname.startsWith('/productos')
      ? 'Productos e inventario'
      : location.pathname.startsWith('/caja-diaria')
        ? 'Caja diaria'
        : location.pathname.startsWith('/caja-general')
          ? 'Caja general'
          : location.pathname.startsWith('/usuarios')
            ? 'Usuarios'
            : 'Mesas';

  function salir() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><img className="brand-logo" src="/logo.svg" alt="" /><div><strong>BILLPOS</strong><small>Gestión de billar</small></div></div>
        <p className="nav-caption">Operación</p>
        <nav>
          <NavLink to="/mesas"><span className="nav-icon" aria-hidden="true">▦</span>Mesas</NavLink>
          <NavLink to="/productos"><span className="nav-icon" aria-hidden="true">◇</span>Productos e inventario</NavLink>
          <NavLink to="/caja-diaria"><span className="nav-icon" aria-hidden="true">▣</span>Caja diaria</NavLink>
          <NavLink to="/caja-general"><span className="nav-icon" aria-hidden="true">▤</span>Caja general</NavLink>
          <NavLink to="/usuarios"><span className="nav-icon" aria-hidden="true">♙</span>Usuarios</NavLink>
        </nav>
        <div className="user-box"><div><strong>{usuario.nombre}</strong><small>Sesión iniciada</small></div><button onClick={salir}>Salir</button></div>
      </aside>
      <div className="app-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>Operación</span><span aria-hidden="true">/</span><strong>{paginaActual}</strong></div>
          <time className="topbar-date" dateTime={new Date().toISOString()}>{new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</time>
        </header>
        <Routes>
          <Route path="/mesas/*" element={<MesasRoutes />} />
          <Route path="/productos" element={<ProductoPage />} />
          <Route path="/usuarios" element={<UsuariosPage />} />
          <Route path="/caja-diaria" element={<CajaDiariaPage />} />
          <Route path="/caja-general" element={<CajaGeneralPage />} />
          <Route path="/caja-general/:cajaId/movimientos" element={<MovimientoCajaGeneralPage />} />
          <Route path="*" element={<Navigate to="/mesas" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/*" element={<ProtectedRoutes />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
