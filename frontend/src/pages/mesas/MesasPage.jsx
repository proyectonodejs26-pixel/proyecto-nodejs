import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  abrirCuenta,
  getCuentas,
  getMesas,
  mensajeError,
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

  async function abrir(mesa) {
    try {
      const cuenta = await abrirCuenta(mesa._id);
      navigate(`/mesas/cuenta/${cuenta._id}`);
    } catch (e) {
      setError(mensajeError(e));
      await cargar();
    }
  }

  const mesasEstaticas = Array.from({ length: 5 }, (_, index) => {
    const nombre = `Mesa ${index + 1}`;
    return {
      nombre,
      mesa: mesas.find((item) => item.nombre?.trim().toLowerCase() === nombre.toLowerCase()),
    };
  });
  const ocupadas = mesasEstaticas.filter(({ mesa }) => mesa && cuentasAbiertas[mesa._id]).length;

  return (
    <main className="mesas-page">
      <header className="mesas-cabecera">
        <div>
          <h1>Mesas</h1>
          <p className="mesas-resumen">
            {ocupadas} ocupadas de 5
          </p>
        </div>
      </header>

      {error && (
        <p role="alert" className="mensaje mensaje--error">
          {error}
        </p>
      )}

      {cargando && <p className="mensaje">Cargando mesas...</p>}

      <section className="mesas-grid">
        {mesasEstaticas.map(({ nombre, mesa }) => {
          const cuenta = mesa ? cuentasAbiertas[mesa._id] : null;
          const ocupada = Boolean(cuenta);
          const minutos = ocupada ? minutosTranscurridos(cuenta.horaInicio, ahora) : 0;

          return (
            <article key={nombre} className={`mesa ${ocupada ? "mesa--ocupada" : "mesa--libre"}`}>
              <div className="mesa-tapete">
                <h2>{nombre}</h2>
                <span className="mesa-estado">{ocupada ? "Ocupada" : "Disponible"}</span>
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
                    <button
                      className="boton boton--primario"
                      disabled={!mesa}
                      onClick={() => abrir(mesa)}
                    >
                      Abrir cuenta
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}