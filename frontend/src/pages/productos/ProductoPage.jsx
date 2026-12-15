import { useCallback, useEffect, useState } from 'react';
import api, { mensajeError } from '../../api/api';
import { formatearPesos } from '../mesas/utils';

const formularioVacio = { nombre: '', categoria: '', precio: '', stock: '', stockMinimo: '' };

function estadoInventario(producto) {
  if (producto.stock <= 0) return { texto: 'Agotado', clase: 'status-pill--danger' };
  if (producto.stock <= producto.stockMinimo) return { texto: 'Stock bajo', clase: 'status-pill--warning' };
  return { texto: 'Disponible', clase: '' };
}

export default function ProductoPage() {
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState(formularioVacio);
  const [editando, setEditando] = useState('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    try {
      const { data } = await api.get('/productos');
      setProductos(data);
      setError('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    // The request updates state after the API response settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  function cancelarEdicion() {
    setForm(formularioVacio);
    setEditando('');
    setMostrarFormulario(false);
  }

  function editar(producto) {
    setForm({
      nombre: producto.nombre,
      categoria: producto.categoria,
      precio: String(producto.precio),
      stock: String(producto.stock),
      stockMinimo: String(producto.stockMinimo),
    });
    setEditando(producto._id);
    setMostrarFormulario(true);
  }

  async function guardar(evento) {
    evento.preventDefault();
    const datos = {
      nombre: form.nombre.trim(),
      categoria: form.categoria.trim(),
      precio: Number(form.precio),
      stock: Number(form.stock),
      stockMinimo: Number(form.stockMinimo),
    };

    try {
      if (editando) await api.patch(`/productos/${editando}`, datos);
      else await api.post('/productos', datos);
      cancelarEdicion();
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function eliminar(producto) {
    if (!window.confirm(`¿Eliminar "${producto.nombre}" del inventario?`)) return;
    try {
      await api.delete(`/productos/${producto._id}`);
      if (editando === producto._id) cancelarEdicion();
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  const agotados = productos.filter((producto) => producto.stock <= 0).length;
  const stockBajo = productos.filter((producto) => producto.stock > 0 && producto.stock <= producto.stockMinimo).length;

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Catálogo y existencias</p>
          <h1>Productos e inventario</h1>
          <p>Administra los productos disponibles para registrar en una cuenta.</p>
        </div>
        <button
          className="boton boton--primario"
          onClick={() => { cancelarEdicion(); setMostrarFormulario(true); }}
        >
          + Nuevo producto
        </button>
      </header>

      {error && <p className="mensaje mensaje--error" role="alert">{error}</p>}

      <section className="stat-grid" aria-label="Resumen del inventario">
        <article className="stat-card">
          <span>Productos registrados</span>
          <strong>{productos.length}</strong>
          <small>En el catálogo</small>
        </article>
        <article className="stat-card">
          <span>Stock bajo</span>
          <strong>{stockBajo}</strong>
          <small>En o por debajo del mínimo configurado</small>
        </article>
        <article className="stat-card">
          <span>Sin existencias</span>
          <strong>{agotados}</strong>
          <small>No disponibles para consumo</small>
        </article>
      </section>

      {mostrarFormulario && (
        <form className="panel form-panel product-form" onSubmit={guardar}>
          <div className="table-title">
            <h2>{editando ? 'Editar producto' : 'Registrar producto'}</h2>
            <button type="button" className="boton boton--texto" onClick={cancelarEdicion}>Cancelar</button>
          </div>
          <div className="product-form-grid">
            <label>Nombre
              <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
            </label>
            <label>Categoría
              <input value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} required />
            </label>
            <label>Precio unitario
              <input type="number" min="0" step="1" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} required />
            </label>
            <label>Existencias
              <input type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
            </label>
            <label>Stock mínimo
              <input type="number" min="0" step="1" value={form.stockMinimo} onChange={(e) => setForm({ ...form, stockMinimo: e.target.value })} required />
            </label>
          </div>
          <div className="button-row">
            <button className="boton boton--primario" type="submit">{editando ? 'Guardar cambios' : 'Guardar producto'}</button>
          </div>
        </form>
      )}

      <section className="panel catalog-panel">
        <div className="table-title">
          <div>
            <h2>Catálogo de productos</h2>
            <p className="panel-subtitle">Consulta precios, existencias y disponibilidad.</p>
          </div>
        </div>
        {cargando ? <p className="mensaje">Cargando productos...</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Producto</th><th>Categoría</th><th>Precio unitario</th><th>Existencias</th><th>Estado</th><th>Acción</th></tr></thead>
              <tbody>
                {productos.map((producto) => {
                  const estado = estadoInventario(producto);
                  return (
                    <tr key={producto._id}>
                      <td><strong>{producto.nombre}</strong></td>
                      <td>{producto.categoria}</td>
                      <td>{formatearPesos(producto.precio)}</td>
                      <td>{producto.stock} u.</td>
                      <td><span className={`status-pill ${estado.clase}`}>{estado.texto}</span></td>
                      <td>
                        <div className="button-row">
                          <button className="boton boton--claro" onClick={() => editar(producto)}>Editar</button>
                          <button className="boton boton--texto boton--peligro" onClick={() => eliminar(producto)}>Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {productos.length === 0 && !error && <p className="mensaje">No hay productos registrados.</p>}
          </div>
        )}
      </section>
      <p className="page-footnote">{productos.length} productos en el catálogo · Precios en COP</p>
    </main>
  );
}
