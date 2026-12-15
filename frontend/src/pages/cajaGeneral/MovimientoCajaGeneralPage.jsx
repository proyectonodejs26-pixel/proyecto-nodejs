import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeError } from '../../api/api';
import { formatearPesos } from '../mesas/utils';

function formularioVacio(cajaId) {
  return {
    tipo: 'Ingreso',
    categoria: '',
    concepto: '',
    valor: '',
    fecha: new Date().toISOString().slice(0, 16),
    idCajaGeneral: cajaId,
  };
}

function obtenerCaja(movimiento) {
  const referencia = movimiento.idCajaGeneral;
  return String(referencia?._id ?? referencia);
}

function fechaParaFormulario(fecha) {
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) return new Date().toISOString().slice(0, 16);
  return new Date(valor.getTime() - valor.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function fechaLegible(fecha) {
  const valor = new Date(fecha);
  return Number.isNaN(valor.getTime()) ? '—' : valor.toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
}

export default function MovimientoCajaGeneralPage() {
  const { cajaId } = useParams();
  const [cajas, setCajas] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [form, setForm] = useState(() => formularioVacio(cajaId));
  const [editando, setEditando] = useState('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    try {
      const [cajasRes, movimientosRes] = await Promise.all([
        api.get('/caja-general'),
        api.get('/movimientos-caja-general'),
      ]);
      setCajas(cajasRes.data);
      setMovimientos(movimientosRes.data);
      setError('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    // These requests update state after their API responses settle.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  function cancelar() {
    setForm(formularioVacio(cajaId));
    setEditando('');
    setMostrarFormulario(false);
  }

  function editar(movimiento) {
    setForm({
      tipo: movimiento.tipo,
      categoria: movimiento.categoria,
      concepto: movimiento.concepto,
      valor: String(movimiento.valor),
      fecha: fechaParaFormulario(movimiento.fecha),
      idCajaGeneral: cajaId,
    });
    setEditando(movimiento._id);
    setMostrarFormulario(true);
  }

  async function guardar(evento) {
    evento.preventDefault();
    const datos = {
      idCajaGeneral: cajaId,
      tipo: form.tipo,
      categoria: form.categoria.trim(),
      concepto: form.concepto.trim(),
      valor: Number(form.valor),
      fecha: new Date(form.fecha).toISOString(),
    };
    try {
      if (editando) await api.patch(`/movimientos-caja-general/${editando}`, datos);
      else await api.post('/movimientos-caja-general', datos);
      cancelar();
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function eliminar(movimiento) {
    if (!window.confirm(`¿Eliminar el movimiento "${movimiento.concepto}"?`)) return;
    try {
      await api.delete(`/movimientos-caja-general/${movimiento._id}`);
      if (editando === movimiento._id) cancelar();
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  const caja = cajas.find((item) => String(item._id) === String(cajaId));
  const movimientosCaja = movimientos
    .filter((movimiento) => obtenerCaja(movimiento) === String(cajaId))
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  const ingresos = movimientosCaja
    .filter((movimiento) => movimiento.tipo?.toLowerCase() === 'ingreso')
    .reduce((total, movimiento) => total + Number(movimiento.valor || 0), 0);
  const gastos = movimientosCaja
    .filter((movimiento) => movimiento.tipo?.toLowerCase() === 'gasto')
    .reduce((total, movimiento) => total + Number(movimiento.valor || 0), 0);

  return (
    <main className="page-shell">
      <Link className="enlace-volver" to="/caja-general">← Volver a caja general</Link>
      <header className="page-header movement-header">
        <div>
          <p className="eyebrow">Detalle del periodo</p>
          <h1>Movimientos de caja</h1>
          <p>{caja ? `${new Intl.DateTimeFormat('es-CO', { month: 'long' }).format(new Date(caja.anio, caja.mes - 1))} ${caja.anio}` : 'Consulta los ingresos y gastos registrados.'}</p>
        </div>
        <button className="boton boton--primario" onClick={() => { cancelar(); setMostrarFormulario(true); }} disabled={!caja}>
          + Registrar movimiento
        </button>
      </header>

      {error && <p className="mensaje mensaje--error" role="alert">{error}</p>}

      {!cargando && !caja && !error && <p className="mensaje mensaje--error" role="alert">No se encontró el periodo de caja solicitado.</p>}

      <section className="cash-summary movement-summary">
        <article><span>Saldo inicial</span><strong>{formatearPesos(caja?.saldoInicial || 0)}</strong></article>
        <article><span>Ingresos</span><strong className="positive">{formatearPesos(ingresos)}</strong></article>
        <article><span>Gastos</span><strong className="negative">{formatearPesos(gastos)}</strong></article>
        <article><span>Saldo del periodo</span><strong>{formatearPesos(Number(caja?.saldoInicial || 0) + ingresos - gastos)}</strong></article>
      </section>

      {mostrarFormulario && (
        <form className="panel form-panel movement-form" onSubmit={guardar}>
          <div className="table-title">
            <h2>{editando ? 'Editar movimiento' : 'Registrar movimiento'}</h2>
            <button type="button" className="boton boton--texto" onClick={cancelar}>Cancelar</button>
          </div>
          <div className="movement-form-grid">
            <label>Tipo
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
                <option>Ingreso</option>
                <option>Gasto</option>
              </select>
            </label>
            <label>Categoría
              <input value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} required />
            </label>
            <label>Concepto
              <input value={form.concepto} onChange={(e) => setForm({ ...form, concepto: e.target.value })} required />
            </label>
            <label>Valor
              <input type="number" min="0" step="1" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} required />
            </label>
            <label>Fecha y hora
              <input type="datetime-local" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} required />
            </label>
          </div>
          <div className="button-row">
            <button className="boton boton--primario" type="submit">{editando ? 'Guardar cambios' : 'Guardar movimiento'}</button>
          </div>
        </form>
      )}

      <section className="panel catalog-panel">
        <div className="table-title">
          <div>
            <h2>Movimientos del periodo</h2>
            <p className="panel-subtitle">Ingresos y gastos asociados a esta caja general.</p>
          </div>
        </div>
        {cargando ? <p className="mensaje">Cargando movimientos...</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th>Tipo</th><th>Valor</th><th>Acciones</th></tr></thead>
              <tbody>
                {movimientosCaja.map((movimiento) => {
                  const ingreso = movimiento.tipo?.toLowerCase() === 'ingreso';
                  return (
                    <tr key={movimiento._id}>
                      <td>{fechaLegible(movimiento.fecha)}</td>
                      <td><strong>{movimiento.concepto}</strong></td>
                      <td>{movimiento.categoria}</td>
                      <td><span className={`status-pill ${ingreso ? '' : 'status-pill--warning'}`}>{movimiento.tipo}</span></td>
                      <td className={ingreso ? 'positive' : 'negative'}>{ingreso ? '+' : '−'}{formatearPesos(movimiento.valor)}</td>
                      <td>
                        <div className="button-row">
                          <button className="boton boton--texto" onClick={() => editar(movimiento)}>Editar</button>
                          <button className="boton boton--texto boton--peligro" onClick={() => eliminar(movimiento)}>Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {movimientosCaja.length === 0 && !error && <p className="mensaje">No hay movimientos registrados para este periodo.</p>}
          </div>
        )}
      </section>
      <p className="page-footnote">{movimientosCaja.length} movimientos · Valores en COP</p>
    </main>
  );
}
