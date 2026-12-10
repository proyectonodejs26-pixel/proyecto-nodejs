import { useEffect, useState } from "react";

const pesos = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export const formatearPesos = (valor) => pesos.format(valor || 0);

// Devuelve la hora actual y se actualiza cada segundo mientras "activo" sea true
export function useAhora(activo = true) {
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (!activo) return undefined;
    const intervalo = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(intervalo);
  }, [activo]);

  return ahora;
}

// Mismo cálculo que el backend: minutos redondeados hacia arriba
export function minutosTranscurridos(horaInicio, ahora) {
  const ms = ahora - new Date(horaInicio).getTime();
  return Math.max(0, Math.ceil(ms / 60000));
}

export function valorBillar(minutos, tarifaPorHora) {
  return Math.round((minutos / 60) * tarifaPorHora);
}

export function formatearCronometro(horaInicio, ahora) {
  const total = Math.max(0, Math.floor((ahora - new Date(horaInicio).getTime()) / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export function formatearHora(fecha) {
  return new Date(fecha).toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}