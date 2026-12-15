import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { mensajeError } from '../../api/api';
import { useAuth } from '../../context/useAuth';

export default function LoginPage() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ usuario: '', contrasena: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (usuario) return <Navigate to="/mesas" replace />;

  async function enviar(evento) {
    evento.preventDefault();
    setCargando(true);
    setError('');
    try {
      await login(form.usuario.trim(), form.contrasena);
      navigate('/mesas', { replace: true });
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <img className="login-logo" src="/logo.svg" alt="BILLPOS" />
          <p>Sistema de Gestión</p>
          <h1>BILLPOS</h1>
        </div>
        <form onSubmit={enviar}>
          <h2>Iniciar sesión</h2>
          {location.state?.mensaje && <p className="mensaje mensaje--exito" role="status">{location.state.mensaje}</p>}
          {error && <p className="mensaje mensaje--error" role="alert">{error}</p>}
          <label>
            Usuario
            <input
              value={form.usuario}
              onChange={(e) => setForm({ ...form, usuario: e.target.value })}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              value={form.contrasena}
              onChange={(e) => setForm({ ...form, contrasena: e.target.value })}
              autoComplete="current-password"
              required
            />
          </label>
          <button className="boton boton--primario login-button" disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>
          <p className="auth-link">¿No tienes una cuenta? <Link to="/registro">Registrarse</Link></p>
        </form>
      </section>
    </main>
  );
}
