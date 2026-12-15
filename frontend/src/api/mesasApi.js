import api, { mensajeError as compartirMensajeError } from './api';

export function mensajeError(error) {
  return compartirMensajeError(error);
}

// ---------- Mesas (/mesas) ----------
export const getMesas = () => api.get('/mesas').then((r) => r.data);
export const createMesa = (datos) => api.post('/mesas', datos).then((r) => r.data);
export const updateMesa = (id, datos) => api.put(`/mesas/${id}`, datos).then((r) => r.data);
export const deleteMesa = (id) => api.delete(`/mesas/${id}`).then((r) => r.data);

// ---------- Cuentas (/cuenta-mesa) ----------
export const getCuentas = () => api.get('/cuenta-mesa').then((r) => r.data);
export const getCuenta = (id) => api.get(`/cuenta-mesa/${id}`).then((r) => r.data);
export const abrirCuenta = (idMesa) => api.post('/cuenta-mesa', { idMesa }).then((r) => r.data);
export const cerrarCuenta = (id) => api.patch(`/cuenta-mesa/${id}/cerrar`).then((r) => r.data);

// ---------- Consumos (/detalle-consumo) ----------
export const getConsumosDeCuenta = (idCuenta) =>
  api.get(`/detalle-consumo/cuenta/${idCuenta}`).then((r) => r.data);
export const agregarConsumo = ({ idCuenta, idProducto, cantidad }) =>
  api.post('/detalle-consumo', { idCuenta, idProducto, cantidad }).then((r) => r.data);
export const eliminarConsumo = (id) => api.delete(`/detalle-consumo/${id}`).then((r) => r.data);

export const getProductos = () => api.get('/productos').then((r) => r.data);

export default api;