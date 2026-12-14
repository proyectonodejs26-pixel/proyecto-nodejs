import { useCallback, useEffect, useState } from 'react';
import api, { mensajeError } from '../../api/api';

const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

export default function CajaDiariaPage() {
  const [cajas, setCajas] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [saldoInicial, setSaldoInicial] = useState('');
  const [formMovimiento, setFormMovimiento] = useState({ tipo: 'Ingreso', concepto: '', valor: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    try {
      const [cajasRes, movimientosRes] = await Promise.all([
        api.get('/caja-diaria'), api.get('/movimiento-caja-diaria'),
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
    // This callback updates state only after its API requests settle.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  const cajaAbierta = cajas.find((caja) => caja.estado === 'Abierta');
  const movimientosCaja = cajaAbierta
    ? movimientos.filter((mov) => String(mov.idCaja?._id ?? mov.idCaja) === String(cajaAbierta._id))
    : [];

  async function abrirCaja(evento) {
    evento.preventDefault();
    try {
      await api.post('/caja-diaria', { fecha: new Date().toISOString(), saldoInicial: Number(saldoInicial || 0) });
      setSaldoInicial('');
      await cargar();
    } catch (e) { setError(mensajeError(e)); }
  }

  async function cerrarCaja() {
    if (!window.confirm('¿Cerrar la caja diaria?')) return;
    try {
      await api.patch(`/caja-diaria/${cajaAbierta._id}`, { estado: 'Cerrada', saldoFinal: cajaAbierta.saldoFinal });
      await cargar();
    } catch (e) { setError(mensajeError(e)); }
  }

  async function registrarMovimiento(evento) {
    evento.preventDefault();
    if (!cajaAbierta) return;
    try {
      await api.post('/movimiento-caja-diaria', {
        idCaja: cajaAbierta._id,
        tipo: formMovimiento.tipo,
        concepto: formMovimiento.concepto.trim(),
        valor: Number(formMovimiento.valor),
        fechaHora: new Date().toISOString(),
      });
      setFormMovimiento({ tipo: 'Ingreso', concepto: '', valor: '' });
      await cargar();
    } catch (e) { setError(mensajeError(e)); }
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div><p className="eyebrow">Control financiero</p><h1>Caja diaria</h1></div>
      </header>

      {error && <p className="mensaje mensaje--error" role="alert">{error}</p>}
      {cargando ? <p className="mensaje">Cargando caja...</p> : !cajaAbierta ? (
        <section className="panel open-cash">
          <div><h2>Abrir caja diaria</h2><p>No hay una caja abierta para el turno actual.</p></div>
          <form onSubmit={abrirCaja}>
            <label>Saldo inicial<input type="number" min="0" step="100" value={saldoInicial} onChange={(e) => setSaldoInicial(e.target.value)} required /></label>
            <button className="boton boton--primario">Abrir caja</button>
          </form>
        </section>
      ) : (
        <>
          <section className="cash-summary">
            <article><span>Saldo inicial</span><strong>{pesos.format(cajaAbierta.saldoInicial || 0)}</strong></article>
            <article><span>Ingresos</span><strong className="positive">{pesos.format(cajaAbierta.totalIngresos || 0)}</strong></article>
            <article><span>Gastos</span><strong className="negative">{pesos.format(cajaAbierta.totalGastos || 0)}</strong></article>
            <article><span>Saldo actual</span><strong>{pesos.format(cajaAbierta.saldoFinal || 0)}</strong></article>
          </section>

          <section className="management-grid">
            <form className="panel form-panel" onSubmit={registrarMovimiento}>
              <h2>Registrar movimiento</h2>
              <label>Tipo
                <select value={formMovimiento.tipo} onChange={(e) => setFormMovimiento({ ...formMovimiento, tipo: e.target.value })}><option>Ingreso</option><option>Gasto</option></select>
              </label>
              <label>Concepto<input value={formMovimiento.concepto} onChange={(e) => setFormMovimiento({ ...formMovimiento, concepto: e.target.value })} required /></label>
              <label>Valor<input type="number" min="1" step="100" value={formMovimiento.valor} onChange={(e) => setFormMovimiento({ ...formMovimiento, valor: e.target.value })} required /></label>
              <button className="boton boton--primario">Registrar</button>
            </form>

            <section className="panel table-panel">
              <div className="table-title"><h2>Movimientos</h2><button className="boton boton--peligro" onClick={cerrarCaja}>Cerrar caja</button></div>
              <div className="table-wrap">
                <table><thead><tr><th>Fecha</th><th>Tipo</th><th>Concepto</th><th>Valor</th></tr></thead>
                  <tbody>{movimientosCaja.map((mov) => <tr key={mov._id}><td>{mov.fechaHora ? new Date(mov.fechaHora).toLocaleString('es-CO') : '—'}</td><td>{mov.tipo}</td><td>{mov.concepto}</td><td>{pesos.format(mov.valor)}</td></tr>)}</tbody>
                </table>
                {movimientosCaja.length === 0 && <p className="mensaje">No hay movimientos registrados.</p>}
              </div>
            </section>
          </section>
        </>
      )}
    </main>
  );
}
