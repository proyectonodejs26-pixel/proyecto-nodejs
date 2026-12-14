import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  agregarConsumo,
  cerrarCuenta,
  eliminarConsumo,
  getConsumosDeCuenta,
  getCuenta,
  getProductos,
  mensajeError,
} from "../../api/mesasApi";
import {
  formatearCronometro,
  formatearHora,
  formatearPesos,
  minutosTranscurridos,
  useAhora,
  valorBillar,
} from "./utils";
import "./mesas.css";

export default function CuentaPage() {
  const { id } = useParams();
  const [cuenta, setCuenta] = useState(null);
  const [consumos, setConsumos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [idProducto, setIdProducto] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  const abierta = cuenta?.estado === "Abierta";
  const ahora = useAhora(abierta);

  const cargarCuenta = useCallback(async () => {
    try {
      const [datosCuenta, listaConsumos] = await Promise.all([
        getCuenta(id),
        getConsumosDeCuenta(id),
      ]);
      setCuenta(datosCuenta);
      setConsumos(listaConsumos);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [id]);

  const cargarProductos = useCallback(async () => {
    try {
      setProductos(await getProductos());
      setAviso("");
    } catch {
      setAviso(
        "No se pudo cargar la lista de productos. Revisa que el módulo de productos esté activo en el backend.",
      );
    }
  }, []);

  useEffect(() => {
    // These callbacks update state only after their API requests settle.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarCuenta();
    cargarProductos();
  }, [cargarCuenta, cargarProductos]);

  async function agregar(evento) {
    evento.preventDefault();
    if (!idProducto) return;
    setGuardando(true);
    try {
      await agregarConsumo({ idCuenta: id, idProducto, cantidad: Number(cantidad) });
      setCantidad(1);
      setError("");
      await Promise.all([cargarCuenta(), cargarProductos()]);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  }

  async function quitar(consumo) {
    try {
      await eliminarConsumo(consumo._id);
      setError("");
      await Promise.all([cargarCuenta(), cargarProductos()]);
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function cerrar() {
    const mensaje =
      "¿Cerrar la cuenta? El tiempo de juego queda fijo y la mesa vuelve a estar disponible.";
    if (!window.confirm(mensaje)) return;
    try {
      await cerrarCuenta(id);
      setError("");
      await cargarCuenta();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  if (cargando) {
    return (
      <main className="mesas-page">
        <p className="mensaje">Cargando cuenta...</p>
      </main>
    );
  }

  if (!cuenta) {
    return (
      <main className="mesas-page">
        <Link className="enlace-volver" to="/mesas">
          Volver a las mesas
        </Link>
        <p role="alert" className="mensaje mensaje--error">
          {error || "No se encontró la cuenta."}
        </p>
      </main>
    );
  }

  const minutos = abierta ? minutosTranscurridos(cuenta.horaInicio, ahora) : cuenta.minutosJugados;
  const totalBillar = abierta ? valorBillar(minutos, cuenta.tarifaPorHora) : cuenta.totalBillar;
  const totalConsumos = consumos.reduce((suma, consumo) => suma + consumo.subtotal, 0);
  const totalGeneral = totalBillar + totalConsumos;

  return (
    <main className="mesas-page">
      <Link className="enlace-volver" to="/mesas">
        Volver a las mesas
      </Link>

      <header className="cuenta-cabecera">
        <h1>Cuenta de {cuenta.idMesa?.nombre ?? "la mesa"}</h1>
        <span className={`insignia ${abierta ? "insignia--abierta" : "insignia--cerrada"}`}>
          {abierta ? "Abierta" : "Cerrada"}
        </span>
      </header>

      {error && (
        <p role="alert" className="mensaje mensaje--error">
          {error}
        </p>
      )}

      <div className="cuenta-layout">
        <section className="panel panel--tiempo">
          <h2>Tiempo de juego</h2>
          <p className="cronometro">
            {abierta
              ? formatearCronometro(cuenta.horaInicio, ahora)
              : `${minutos} min`}
          </p>
          <dl className="datos">
            <div>
              <dt>Inicio</dt>
              <dd>{formatearHora(cuenta.horaInicio)}</dd>
            </div>
            {!abierta && cuenta.horaFin && (
              <div>
                <dt>Fin</dt>
                <dd>{formatearHora(cuenta.horaFin)}</dd>
              </div>
            )}
            <div>
              <dt>Tarifa por hora</dt>
              <dd>{formatearPesos(cuenta.tarifaPorHora)}</dd>
            </div>
            <div>
              <dt>{abierta ? "Billar hasta ahora" : "Total billar"}</dt>
              <dd>{formatearPesos(totalBillar)}</dd>
            </div>
          </dl>
        </section>

        <section className="panel">
          <h2>Consumos</h2>

          {abierta && (
            <form className="consumo-form" onSubmit={agregar}>
              <div className="campo">
                <label htmlFor="producto">Producto</label>
                <select
                  id="producto"
                  value={idProducto}
                  onChange={(e) => setIdProducto(e.target.value)}
                  required
                >
                  <option value="">Elige un producto</option>
                  {productos.map((producto) => (
                    <option key={producto._id} value={producto._id} disabled={producto.stock <= 0}>
                      {producto.nombre} - {formatearPesos(producto.precio)}
                      {producto.stock <= 0 ? " (agotado)" : ` (quedan ${producto.stock})`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="campo campo--corto">
                <label htmlFor="cantidad">Cantidad</label>
                <input
                  id="cantidad"
                  type="number"
                  min="1"
                  step="1"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  required
                />
              </div>
              <button className="boton boton--primario" type="submit" disabled={guardando}>
                Agregar consumo
              </button>
            </form>
          )}

          {aviso && <p className="mensaje mensaje--aviso">{aviso}</p>}

          {consumos.length === 0 ? (
            <p className="mensaje">
              {abierta ? "Aún no hay consumos. Agrega el primero arriba." : "Esta cuenta no tuvo consumos."}
            </p>
          ) : (
            <div className="tabla-contenedor">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th className="num">Cantidad</th>
                    <th className="num">Precio</th>
                    <th className="num">Subtotal</th>
                    {abierta && <th />}
                  </tr>
                </thead>
                <tbody>
                  {consumos.map((consumo) => (
                    <tr key={consumo._id}>
                      <td>{consumo.idProducto?.nombre ?? "Producto eliminado"}</td>
                      <td className="num">{consumo.cantidad}</td>
                      <td className="num">{formatearPesos(consumo.precioUnitario)}</td>
                      <td className="num">{formatearPesos(consumo.subtotal)}</td>
                      {abierta && (
                        <td className="num">
                          <button
                            className="boton boton--texto boton--peligro"
                            onClick={() => quitar(consumo)}
                          >
                            Quitar
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel panel--total">
          <h2>Resumen</h2>
          <dl className="datos">
            <div>
              <dt>Billar</dt>
              <dd>{formatearPesos(totalBillar)}</dd>
            </div>
            <div>
              <dt>Consumos</dt>
              <dd>{formatearPesos(totalConsumos)}</dd>
            </div>
          </dl>
          <p className="total-general">
            <span>{abierta ? "Total hasta ahora" : "Total a cobrar"}</span>
            <strong>{formatearPesos(totalGeneral)}</strong>
          </p>
          {abierta && (
            <button className="boton boton--cerrar" onClick={cerrar}>
              Cerrar cuenta
            </button>
          )}
        </section>
      </div>
    </main>
  );
}