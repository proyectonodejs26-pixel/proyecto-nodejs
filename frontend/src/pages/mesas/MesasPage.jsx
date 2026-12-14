import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  abrirCuenta,
  createMesa,
  deleteMesa,
  getCuentas,
  getMesas,
  mensajeError,
  updateMesa,
} from "../../api/mesasApi";
import {
  formatearCronometro,
  formatearPesos,
  minutosTranscurridos,
  useAhora,
  valorBillar,
} from "./utils";
import "./mesas.css";

export default function MesasPage() {
  const navigate = useNavigate();
  const [mesas, setMesas] = useState([]);
  const [cuentasAbiertas, setCuentasAbiertas] = useState({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [nombreNueva, setNombreNueva] = useState("");
  const [editando, setEditando] = useState(null); // { id, nombre }

  const hayOcupadas = Object.keys(cuentasAbiertas).length > 0;
  const ahora = useAhora(hayOcupadas);

  const cargar = useCallback(async () => {
    try {
      const [listaMesas, listaCuentas] = await Promise.all([getMesas(), getCuentas()]);
      const porMesa = {};
      listaCuentas
        .filter((cuenta) => cuenta.estado === "Abierta")
        .forEach((cuenta) => {
          const idMesa = cuenta.idMesa?._id ?? cuenta.idMesa;
          porMesa[idMesa] = cuenta;
        });
      setMesas(listaMesas);
      setCuentasAbiertas(porMesa);
      setError("");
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

  async function crear(evento) {
    evento.preventDefault();
    const nombre = nombreNueva.trim();
    if (!nombre) return;
    try {
      await createMesa({ nombre });
      setNombreNueva("");
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function guardarNombre(evento) {
    evento.preventDefault();
    const nombre = editando.nombre.trim();
    if (!nombre) return;
    try {
      await updateMesa(editando.id, { nombre });
      setEditando(null);
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function eliminar(mesa) {
    if (!window.confirm(`¿Eliminar "${mesa.nombre}"?`)) return;
    try {
      await deleteMesa(mesa._id);
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function abrir(mesa) {
    try {
      const cuenta = await abrirCuenta(mesa._id);
      navigate(`/mesas/cuenta/${cuenta._id}`);
    } catch (e) {
      setError(mensajeError(e));
      await cargar();
    }
  }

  const ordenadas = [...mesas].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es", { numeric: true }),
  );
  const ocupadas = ordenadas.filter((mesa) => cuentasAbiertas[mesa._id]).length;

  return (
    <main className="mesas-page">
      <header className="mesas-cabecera">
        <div>
          <h1>Mesas</h1>
          <p className="mesas-resumen">
            {ocupadas} ocupadas de {ordenadas.length}
          </p>
        </div>

        <form className="mesa-form" onSubmit={crear}>
          <label htmlFor="nueva-mesa">Nueva mesa</label>
          <input
            id="nueva-mesa"
            value={nombreNueva}
            onChange={(e) => setNombreNueva(e.target.value)}
            placeholder="Ej: Mesa 1"
          />
          <button className="boton boton--primario" type="submit">
            Crear mesa
          </button>
        </form>
      </header>

      {error && (
        <p role="alert" className="mensaje mensaje--error">
          {error}
        </p>
      )}

      {cargando && <p className="mensaje">Cargando mesas...</p>}

      {!cargando && ordenadas.length === 0 && !error && (
        <p className="mensaje">Todavía no hay mesas. Crea la primera con el formulario de arriba.</p>
      )}

      <section className="mesas-grid">
        {ordenadas.map((mesa) => {
          const cuenta = cuentasAbiertas[mesa._id];
          const ocupada = Boolean(cuenta);
          const minutos = ocupada ? minutosTranscurridos(cuenta.horaInicio, ahora) : 0;

          return (
            <article key={mesa._id} className={`mesa ${ocupada ? "mesa--ocupada" : "mesa--libre"}`}>
              <div className="mesa-tapete">
                {editando?.id === mesa._id ? (
                  <form className="mesa-editar" onSubmit={guardarNombre}>
                    <input
                      autoFocus
                      aria-label="Nombre de la mesa"
                      value={editando.nombre}
                      onChange={(e) => setEditando({ ...editando, nombre: e.target.value })}
                    />
                    <button className="boton boton--claro" type="submit">
                      Guardar
                    </button>
                    <button
                      className="boton boton--claro"
                      type="button"
                      onClick={() => setEditando(null)}
                    >
                      Cancelar
                    </button>
                  </form>
                ) : (
                  <>
                    <h2>{mesa.nombre}</h2>
                    <span className="mesa-estado">{ocupada ? "Ocupada" : "Disponible"}</span>
                  </>
                )}
              </div>

              <div className="mesa-cuerpo">
                {ocupada ? (
                  <>
                    <p className="mesa-cronometro">
                      {formatearCronometro(cuenta.horaInicio, ahora)}
                    </p>
                    <p className="mesa-detalle">
                      Billar hasta ahora: {formatearPesos(valorBillar(minutos, cuenta.tarifaPorHora))}
                    </p>
                    <button
                      className="boton boton--primario"
                      onClick={() => navigate(`/mesas/cuenta/${cuenta._id}`)}
                    >
                      Ver cuenta
                    </button>
                  </>
                ) : (
                  <>
                    <p className="mesa-detalle">Lista para jugar.</p>
                    <button className="boton boton--primario" onClick={() => abrir(mesa)}>
                      Abrir cuenta
                    </button>
                  </>
                )}

                <div className="mesa-acciones">
                  <button
                    className="boton boton--texto"
                    onClick={() => setEditando({ id: mesa._id, nombre: mesa.nombre })}
                  >
                    Editar nombre
                  </button>
                  <button
                    className="boton boton--texto boton--peligro"
                    disabled={ocupada}
                    title={ocupada ? "Cierra la cuenta antes de eliminar la mesa" : ""}
                    onClick={() => eliminar(mesa)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}