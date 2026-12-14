import { BrowserRouter, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import CajaDiariaPage from './pages/cajaDiaria/CajaDiariaPage';
import UsuariosPage from './pages/usuarios/UsuariosPage';
import MesasRoutes from './routes/MesasRoutes';
import './App.css';

function ProtectedRoutes() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  if (!usuario) return <Navigate to="/login" replace />;

  function salir() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span>LA</span><div><strong>Los Andes</strong><small>Sistema de gestión</small></div></div>
        <nav>
          <NavLink to="/mesas">Mesas y cuentas</NavLink>
          <NavLink to="/usuarios">Usuarios</NavLink>
          <NavLink to="/caja-diaria">Caja diaria</NavLink>
        </nav>
        <div className="user-box"><div><strong>{usuario.nombre}</strong><small>{usuario.usuario}</small></div><button onClick={salir}>Salir</button></div>
      </aside>
      <div className="app-content">
        <Routes>
          <Route path="/mesas/*" element={<MesasRoutes />} />
          <Route path="/usuarios" element={<UsuariosPage />} />
          <Route path="/caja-diaria" element={<CajaDiariaPage />} />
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
