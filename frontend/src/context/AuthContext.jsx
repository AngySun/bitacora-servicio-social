import { createContext, useContext, useEffect, useState } from 'react'
import * as api from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(
    JSON.parse(localStorage.getItem('usuario') || 'null')
  )

  // Si api.js avisa que el token venció, se borra el usuario de la pantalla
  useEffect(() => {
    const alExpirar = () => setUsuario(null)
    window.addEventListener('sesion-expirada', alExpirar)
    return () => window.removeEventListener('sesion-expirada', alExpirar)
  }, [])

  function guardarSesion(respuesta) {
    localStorage.setItem('token', respuesta.token)
    localStorage.setItem('usuario', JSON.stringify(respuesta.usuario))
    setUsuario(respuesta.usuario)
  }

  async function login(email, password) {
    guardarSesion(await api.login(email, password))
  }

  async function register(datos) {
    guardarSesion(await api.register(datos))
  }

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }

  const esAdmin = usuario?.rol === 'admin'

  return (
    <AuthContext.Provider value={{ usuario, esAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
