import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createActividad, getActividad, updateActividad } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { INSTITUCIONES, MUNICIPIOS, CATEGORIAS, ESTATUS } from '../catalogos.js'
import './auth.css'
import './alta.css'

const VACIO = {
  titulo: '',
  institucion: '',
  municipio: '',
  categoria: '',
  fecha: new Date().toLocaleDateString('en-CA'), // hoy (hora local) en formato 2026-12-15
  horas: '',
  descripcion: '',
  evidenciaUrl: ''
}

// Validación en el cliente (las mismas reglas que el backend)
function validar(v) {
  const errores = {}
  if (!v.titulo.trim()) errores.titulo = 'Escribe un título.'
  if (!v.institucion) errores.institucion = 'Elige la institución.'
  if (!v.municipio) errores.municipio = 'Elige el municipio.'
  if (!v.categoria) errores.categoria = 'Elige una categoría.'
  if (!v.fecha) errores.fecha = 'Indica la fecha.'
  const horas = Number(v.horas)
  if (v.horas === '') errores.horas = 'Indica las horas.'
  else if (horas < 0.5 || horas > 12) errores.horas = 'Entre 0.5 y 12 horas.'
  if (v.evidenciaUrl && !/^https?:\/\//.test(v.evidenciaUrl))
    errores.evidenciaUrl = 'Debe empezar con http:// o https://'
  return errores
}

// Esta página sirve para crear (/actividades/nueva) y para editar (/actividades/:id/editar)
export default function Alta() {
  const { id } = useParams() // solo existe cuando estamos editando
  const editando = Boolean(id)
  const { esAdmin } = useAuth()
  const navigate = useNavigate()
  const [valores, setValores] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Al editar, primero se cargan los datos actuales en el formulario
  useEffect(() => {
    if (!editando) return
    getActividad(id)
      .then((a) =>
        setValores({
          titulo: a.titulo,
          institucion: a.institucion,
          municipio: a.municipio,
          categoria: a.categoria,
          fecha: a.fecha.slice(0, 10),
          horas: String(a.horas),
          descripcion: a.descripcion || '',
          evidenciaUrl: a.evidenciaUrl || '',
          estatus: a.estatus
        })
      )
      .catch((err) => setErrorServidor(err.message))
  }, [id])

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
      const datos = { ...valores, titulo: valores.titulo.trim(), horas: Number(valores.horas) }
      if (!esAdmin) delete datos.estatus // solo el admin cambia el estatus

      const guardada = editando
        ? await updateActividad(id, datos) // PUT
        : await createActividad(datos) // POST
      // Al guardar, nos vamos al detalle de la actividad
      navigate(`/actividades/${guardada._id}`, { state: { recien: editando ? 'Actualizada' : 'Registrada' } })
    } catch (err) {
      // Si el backend rechaza algún campo, se marca en el formulario
      if (err.detalles) setErrores(err.detalles)
      setErrorServidor(err.status ? err.message : 'No se pudo conectar con el servidor.')
      setEnviando(false)
    }
  }

  const campo = (name) => ({
    id: name,
    name,
    value: valores[name],
    onChange: cambiar,
    'aria-invalid': errores[name] ? true : undefined
  })

  const mensaje = (name) =>
    errores[name] && <span className="error-campo">{errores[name]}</span>

  return (
    <section className="alta">
      <div className="alta-cartel">
        <p className="kicker">{editando ? 'Corrección' : 'Nueva entrada'}</p>
        <h1>{editando ? 'Editar actividad' : 'Registrar actividad'}</h1>
        <ul>
          <li>De 0.5 a 12 horas por actividad.</li>
          <li>La evidencia puede ser un link a foto, PDF o Drive.</li>
          <li>Queda como <b>Pendiente</b> hasta que la valide un admin.</li>
        </ul>
      </div>

      <form className="alta-form" onSubmit={enviar} noValidate>
        {errorServidor && <div className="error ancho" role="alert">{errorServidor}</div>}

        <div className="campo ancho">
          <label htmlFor="titulo">Título de la actividad</label>
          <input placeholder="Ej. Taller de computación para adultos mayores" {...campo('titulo')} />
          {mensaje('titulo')}
        </div>

        <div className="campo">
          <label htmlFor="institucion">Institución</label>
          <select {...campo('institucion')}>
            <option value="">Selecciona…</option>
            {INSTITUCIONES.map((i) => <option key={i}>{i}</option>)}
          </select>
          {mensaje('institucion')}
        </div>

        <div className="campo">
          <label htmlFor="municipio">Municipio</label>
          <select {...campo('municipio')}>
            <option value="">Selecciona…</option>
            {MUNICIPIOS.map((m) => <option key={m}>{m}</option>)}
          </select>
          {mensaje('municipio')}
        </div>

        <div className="campo">
          <label htmlFor="categoria">Categoría</label>
          <select {...campo('categoria')}>
            <option value="">Selecciona…</option>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
          {mensaje('categoria')}
        </div>

        <div className="campo">
          <label htmlFor="fecha">Fecha</label>
          <input type="date" {...campo('fecha')} />
          {mensaje('fecha')}
        </div>

        <div className="campo">
          <label htmlFor="horas">Horas</label>
          <input type="number" step="0.5" min="0.5" max="12" placeholder="3" {...campo('horas')} />
          {mensaje('horas')}
        </div>

        {/* El estatus solo lo ve el admin al editar */}
        {editando && esAdmin && (
          <div className="campo">
            <label htmlFor="estatus">Estatus</label>
            <select {...campo('estatus')}>
              {ESTATUS.map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
        )}

        <div className="campo ancho">
          <label htmlFor="descripcion">Descripción</label>
          <textarea rows="4" placeholder="Qué hiciste, con quién, qué resultados hubo" {...campo('descripcion')} />
        </div>

        <div className="campo ancho">
          <label htmlFor="evidenciaUrl">Evidencia (opcional)</label>
          <input type="url" placeholder="https://drive.google.com/..." {...campo('evidenciaUrl')} />
          {mensaje('evidenciaUrl')}
          <span className="ayuda">Pega el enlace a tu foto, PDF o carpeta de Drive.</span>
        </div>

        <div className="ancho">
          <button type="submit" disabled={enviando}>
            {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Registrar actividad'}
          </button>
        </div>
      </form>
    </section>
  )
}
