import { useState } from 'react'
import { NavLink, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import './auth.css'

export default function Login() {
  const { usuario, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Si ya hay sesión, no tiene caso ver el login
  if (usuario) return <Navigate to="/actividades" replace />

  async function enviar(e) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Escribe tu correo y tu contraseña.')
      return
    }
    setEnviando(true)
    setError('')
    try {
      await login(email.trim(), password)
      navigate('/actividades', { replace: true })
    } catch (err) {
      if (err.status === 401) setError('Correo o contraseña incorrectos.')
      else if (!err.status) setError('No se pudo conectar con el servidor.')
      else setError(err.message)
      setEnviando(false)
    }
  }

  return (
    <section className="auth">
      <div className="auth-cartel">
        <p className="kicker">De regreso</p>
        <h1>¿Cuántas horas llevas hoy?</h1>
        <p>Entra para registrar tus actividades y ver tus horas acumuladas.</p>
        <span className="auth-sello">Entrada</span>
        <span className="auth-fondo" aria-hidden="true">480</span>
      </div>

      <form className={`auth-form ${error ? 'sacudir' : ''}`} onSubmit={enviar} noValidate key={error}>
        <h2>Iniciar sesión</h2>
        {error && <div className="error" role="alert">{error}</div>}

        <div className="campo">
          <label htmlFor="email">Correo</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="tu.correo@itlalaguna.mx"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="campo">
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar a mi bitácora'}
        </button>

        <p className="auth-nota">
          ¿No tienes cuenta? <NavLink to="/registro">Créala aquí</NavLink>
        </p>
      </form>
    </section>
  )
}
