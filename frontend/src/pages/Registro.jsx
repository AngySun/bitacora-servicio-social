import { useState } from 'react'
import { NavLink, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import './auth.css'

// Revisa el formulario antes de mandarlo al backend
function validar(v) {
  const errores = {}
  if (!v.nombre.trim()) errores.nombre = 'Escribe tu nombre.'
  if (!/^\S+@\S+\.\S+$/.test(v.email)) errores.email = 'Ese correo no es válido.'
  if (v.password.length < 6) errores.password = 'Mínimo 6 caracteres.'
  if (v.confirmar !== v.password) errores.confirmar = 'Las contraseñas no coinciden.'
  return errores
}

export default function Registro() {
  const { usuario, register } = useAuth()
  const navigate = useNavigate()
  const [valores, setValores] = useState({ nombre: '', email: '', password: '', confirmar: '' })
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (usuario) return <Navigate to="/actividades" replace />

  function cambiar(e) {
    setValores({ ...valores, [e.target.name]: e.target.value })
    setErrores({ ...errores, [e.target.name]: undefined })
  }

  async function enviar(e) {
    e.preventDefault()
    const encontrados = validar(valores)
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    setEnviando(true)
    setErrorServidor('')
    try {
      await register({
        nombre: valores.nombre.trim(),
        email: valores.email.trim(),
        password: valores.password
      })
      navigate('/actividades', { replace: true })
    } catch (err) {
      if (err.status === 409) setErrorServidor('Ese correo ya está registrado.')
      else if (!err.status) setErrorServidor('No se pudo conectar con el servidor.')
      else setErrorServidor(err.message)
      setEnviando(false)
    }
  }

  // Para no repetir lo mismo en cada campo
  const campo = (name) => ({
    id: name,
    name,
    value: valores[name],
    onChange: cambiar,
    'aria-invalid': errores[name] ? true : undefined
  })

  return (
    <section className="auth">
      <div className="auth-cartel mostaza">
        <p className="kicker">Primera vez</p>
        <h1>Abre tu bitácora.</h1>
        <p>Crea tu cuenta y empieza a anotar tus horas de servicio social en La Laguna.</p>
        <span className="auth-sello">Nuevo registro</span>
        <span className="auth-fondo" aria-hidden="true">01</span>
      </div>

      <form className="auth-form" onSubmit={enviar} noValidate>
        <h2>Crear cuenta</h2>
        {errorServidor && <div className="error" role="alert">{errorServidor}</div>}

        <div className="campo">
          <label htmlFor="nombre">Nombre completo</label>
          <input autoComplete="name" placeholder="Ana Sofía Rangel" {...campo('nombre')} />
          {errores.nombre && <span className="error-campo">{errores.nombre}</span>}
        </div>

        <div className="campo">
          <label htmlFor="email">Correo</label>
          <input type="email" autoComplete="email" placeholder="tu.correo@itlalaguna.mx" {...campo('email')} />
          {errores.email && <span className="error-campo">{errores.email}</span>}
        </div>

        <div className="campo">
          <label htmlFor="password">Contraseña</label>
          <input type="password" autoComplete="new-password" {...campo('password')} />
          {errores.password && <span className="error-campo">{errores.password}</span>}
        </div>

        <div className="campo">
          <label htmlFor="confirmar">Confirmar contraseña</label>
          <input type="password" autoComplete="new-password" {...campo('confirmar')} />
          {errores.confirmar && <span className="error-campo">{errores.confirmar}</span>}
        </div>

        <button type="submit" disabled={enviando}>
          {enviando ? 'Creando cuenta…' : 'Crear mi cuenta'}
        </button>

        <p className="auth-nota">
          ¿Ya tienes cuenta? <NavLink to="/login">Inicia sesión</NavLink>
        </p>
      </form>
    </section>
  )
}
