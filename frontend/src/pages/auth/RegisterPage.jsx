import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api, { mensajeError } from '../../api/api';
import { useAuth } from '../../context/useAuth';

export default function RegisterPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: '',
    usuario: '',
    contrasena: '',
    confirmarContrasena: '',
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (usuario) return <Navigate to="/mesas" replace />;

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    if (form.contrasena !== form.confirmarContrasena) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);
    try {
      await api.post('/usuario', {
        nombre: form.nombre.trim(),
        usuario: form.usuario.trim(),
        contrasena: form.contrasena,
      });
      navigate('/login', {
        replace: true,
        state: { mensaje: 'Cuenta creada. Ya puedes iniciar sesión.' },
      });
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
          <h2>Crear cuenta</h2>
          {error && <p className="mensaje mensaje--error" role="alert">{error}</p>}
          <label>
            Nombre completo
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              autoComplete="name"
              required
            />
          </label>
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
              autoComplete="new-password"
              required
            />
          </label>
          <label>
            Confirmar contraseña
            <input
              type="password"
              value={form.confirmarContrasena}
              onChange={(e) => setForm({ ...form, confirmarContrasena: e.target.value })}
              autoComplete="new-password"
              required
            />
          </label>
          <button className="boton boton--primario login-button" disabled={cargando}>
            {cargando ? 'Creando cuenta...' : 'Registrarse'}
          </button>
          <p className="auth-link">¿Ya tienes una cuenta? <Link to="/login">Iniciar sesión</Link></p>
        </form>
      </section>
    </main>
  );
}
