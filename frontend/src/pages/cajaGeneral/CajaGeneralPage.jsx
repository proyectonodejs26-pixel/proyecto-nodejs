import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../../api/api';
import { formatearPesos } from '../mesas/utils';

const mesActual = new Date().getMonth() + 1;
const anioActual = new Date().getFullYear();
const formularioVacio = { mes: String(mesActual), anio: String(anioActual), saldoInicial: '0' };
const nombresMes = new Intl.DateTimeFormat('es-CO', { month: 'long' });

function obtenerCaja(movimiento) {
  const referencia = movimiento.idCajaGeneral;
  return String(referencia?._id ?? referencia);
}

function resumirCaja(caja, movimientos) {
  const deLaCaja = movimientos.filter((movimiento) => obtenerCaja(movimiento) === String(caja._id));
  const ingresos = deLaCaja
    .filter((movimiento) => movimiento.tipo?.toLowerCase() === 'ingreso')
    .reduce((total, movimiento) => total + Number(movimiento.valor || 0), 0);
  const gastos = deLaCaja
    .filter((movimiento) => movimiento.tipo?.toLowerCase() === 'gasto')
    .reduce((total, movimiento) => total + Number(movimiento.valor || 0), 0);
  return { ingresos, gastos, saldo: Number(caja.saldoInicial || 0) + ingresos - gastos };
}

export default function CajaGeneralPage() {
  const [cajas, setCajas] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [form, setForm] = useState(formularioVacio);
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
    setForm(formularioVacio);
    setEditando('');
    setMostrarFormulario(false);
  }

  function editar(caja) {
    setForm({
      mes: String(caja.mes),
      anio: String(caja.anio),
      saldoInicial: String(caja.saldoInicial ?? 0),
    });
    setEditando(caja._id);
    setMostrarFormulario(true);
  }

  async function guardar(evento) {
    evento.preventDefault();
    const datos = {
      mes: Number(form.mes),
      anio: Number(form.anio),
      saldoInicial: Number(form.saldoInicial),
    };
    try {
      if (editando) await api.patch(`/caja-general/${editando}`, datos);
      else await api.post('/caja-general', datos);
      cancelar();
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function eliminar(caja) {
    if (!window.confirm(`¿Eliminar la caja de ${nombresMes.format(new Date(caja.anio, caja.mes - 1))} ${caja.anio}?`)) return;
    try {
      await api.delete(`/caja-general/${caja._id}`);
      if (editando === caja._id) cancelar();
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  const ordenadas = [...cajas].sort((a, b) => b.anio - a.anio || b.mes - a.mes);
  const totalIngresos = movimientos
    .filter((movimiento) => movimiento.tipo?.toLowerCase() === 'ingreso')
    .reduce((total, movimiento) => total + Number(movimiento.valor || 0), 0);
  const totalGastos = movimientos
    .filter((movimiento) => movimiento.tipo?.toLowerCase() === 'gasto')
    .reduce((total, movimiento) => total + Number(movimiento.valor || 0), 0);
  const saldoActual = cajas.reduce((total, caja) => total + resumirCaja(caja, movimientos).saldo, 0);

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Resumen por periodo</p>
          <h1>Caja general</h1>
          <p>Consulta los saldos y movimientos registrados por mes.</p>
        </div>
        <button className="boton boton--primario" onClick={() => { cancelar(); setMostrarFormulario(true); }}>
          + Registrar periodo
        </button>
      </header>

      {error && <p className="mensaje mensaje--error" role="alert">{error}</p>}

      <section className="cash-summary">
        <article><span>Periodos registrados</span><strong>{cajas.length}</strong></article>
        <article><span>Ingresos registrados</span><strong className="positive">{formatearPesos(totalIngresos)}</strong></article>
        <article><span>Gastos registrados</span><strong className="negative">{formatearPesos(totalGastos)}</strong></article>
        <article><span>Saldo general</span><strong>{formatearPesos(saldoActual)}</strong></article>
      </section>

      {mostrarFormulario && (
        <form className="panel form-panel period-form" onSubmit={guardar}>
          <div className="table-title">
            <h2>{editando ? 'Editar periodo' : 'Registrar caja general'}</h2>
            <button type="button" className="boton boton--texto" onClick={cancelar}>Cancelar</button>
          </div>
          <div className="period-form-grid">
            <label>Mes
              <select value={form.mes} onChange={(e) => setForm({ ...form, mes: e.target.value })}>
                {Array.from({ length: 12 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {nombresMes.format(new Date(2026, index))}
                  </option>
                ))}
              </select>
            </label>
            <label>Año
              <input type="number" min="2000" step="1" value={form.anio} onChange={(e) => setForm({ ...form, anio: e.target.value })} required />
            </label>
            <label>Saldo inicial
              <input type="number" min="0" step="1" value={form.saldoInicial} onChange={(e) => setForm({ ...form, saldoInicial: e.target.value })} required />
            </label>
          </div>
          <div className="button-row">
            <button className="boton boton--primario" type="submit">{editando ? 'Guardar cambios' : 'Guardar periodo'}</button>
          </div>
        </form>
      )}

      <section className="panel catalog-panel">
        <div className="table-title">
          <div>
            <h2>Periodos de caja</h2>
            <p className="panel-subtitle">Accede al detalle de movimientos de cada periodo.</p>
          </div>
        </div>
        {cargando ? <p className="mensaje">Cargando cajas generales...</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Periodo</th><th>Saldo inicial</th><th>Ingresos</th><th>Gastos</th><th>Saldo</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                {ordenadas.map((caja) => {
                  const resumen = resumirCaja(caja, movimientos);
                  return (
                    <tr key={caja._id}>
                      <td><strong>{nombresMes.format(new Date(caja.anio, caja.mes - 1))} {caja.anio}</strong></td>
                      <td>{formatearPesos(caja.saldoInicial || 0)}</td>
                      <td className="positive">{formatearPesos(resumen.ingresos)}</td>
                      <td className="negative">{formatearPesos(resumen.gastos)}</td>
                      <td><strong>{formatearPesos(resumen.saldo)}</strong></td>
                      <td><span className={`status-pill ${caja.estado === 'Abierta' ? '' : 'status-pill--muted'}`}>{caja.estado}</span></td>
                      <td>
                        <div className="button-row">
                          <Link className="boton boton--claro" to={`/caja-general/${caja._id}/movimientos`}>Movimientos</Link>
                          <button className="boton boton--texto" onClick={() => editar(caja)}>Editar</button>
                          <button className="boton boton--texto boton--peligro" onClick={() => eliminar(caja)}>Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {ordenadas.length === 0 && !error && <p className="mensaje">No hay periodos de caja registrados.</p>}
          </div>
        )}
      </section>
      <p className="page-footnote">{cajas.length} periodos · Valores en COP</p>
    </main>
  );
}
