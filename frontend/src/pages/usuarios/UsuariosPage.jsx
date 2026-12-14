import { useCallback, useEffect, useState } from 'react';
import api, { mensajeError } from '../../api/api';

const vacio = { nombre: '', usuario: '', contrasena: '' };

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    try {
      const { data } = await api.get('/usuario');
      setUsuarios(data);
      setError('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    // This callback updates state only after its API request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  function abrirEdicion(item) {
    setEditando(item._id);
    setForm({ nombre: item.nombre, usuario: item.usuario, contrasena: '' });
  }

  async function guardar(evento) {
    evento.preventDefault();
    try {
      const datos = { nombre: form.nombre.trim(), usuario: form.usuario.trim() };
      if (form.contrasena.trim()) datos.contrasena = form.contrasena;
      if (editando) await api.patch(`/usuario/${editando}`, datos);
      else {
        if (!datos.nombre || !datos.usuario || !form.contrasena) return;
        await api.post('/usuario', { ...datos, contrasena: form.contrasena });
      }
      setForm(vacio);
      setEditando(null);
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function eliminar(item) {
    if (!window.confirm(`¿Eliminar al usuario "${item.nombre}"?`)) return;
    try {
      await api.delete(`/usuario/${item._id}`);
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div><p className="eyebrow">Administración</p><h1>Usuarios</h1></div>
      </header>

      {error && <p className="mensaje mensaje--error" role="alert">{error}</p>}

      <section className="management-grid">
        <form className="panel form-panel" onSubmit={guardar}>
          <h2>{editando ? 'Editar usuario' : 'Crear usuario'}</h2>
          <label>Nombre completo<input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></label>
          <label>Usuario<input value={form.usuario} onChange={(e) => setForm({ ...form, usuario: e.target.value })} required /></label>
          <label>Contraseña<input type="password" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} placeholder={editando ? 'Dejar vacío para conservar' : ''} required={!editando} /></label>
          <div className="button-row">
            <button className="boton boton--primario">{editando ? 'Guardar cambios' : 'Crear usuario'}</button>
            {editando && <button type="button" className="boton boton--texto" onClick={() => { setEditando(null); setForm(vacio); }}>Cancelar</button>}
          </div>
        </form>

        <section className="panel table-panel">
          <h2>Usuarios registrados</h2>
          {cargando ? <p className="mensaje">Cargando usuarios...</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Nombre</th><th>Usuario</th><th>Acciones</th></tr></thead>
                <tbody>
                  {usuarios.map((item) => (
                    <tr key={item._id}><td>{item.nombre}</td><td>{item.usuario}</td><td>
                      <button className="boton boton--texto" onClick={() => abrirEdicion(item)}>Editar</button>
                      <button className="boton boton--texto boton--peligro" onClick={() => eliminar(item)}>Eliminar</button>
                    </td></tr>
                  ))}
                </tbody>
              </table>
              {usuarios.length === 0 && <p className="mensaje">No hay usuarios registrados.</p>}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
