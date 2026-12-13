import { createContext, useContext, useMemo, useState } from 'react';
import api from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('los_andes_usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  async function login(usuario, contrasena) {
    const { data } = await api.post('/auth/login', { usuario, contrasena });
    localStorage.setItem('los_andes_token', data.access_token);
    localStorage.setItem('los_andes_usuario', JSON.stringify(data.usuario));
    setUsuario(data.usuario);
  }

  function logout() {
    localStorage.removeItem('los_andes_token');
    localStorage.removeItem('los_andes_usuario');
    setUsuario(null);
  }

  const valor = useMemo(() => ({ usuario, login, logout }), [usuario]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext);
}
