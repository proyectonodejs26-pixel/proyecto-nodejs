import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { mensajeError } from '../../api/api';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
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
          <span className="login-mark">LA</span>
          <p>Sistema de Gestión</p>
          <h1>Los Andes</h1>
        </div>
        <form onSubmit={enviar}>
          <h2>Iniciar sesión</h2>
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
        </form>
      </section>
    </main>
  );
}
