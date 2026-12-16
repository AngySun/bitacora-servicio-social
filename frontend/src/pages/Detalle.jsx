import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getActividad, deleteActividad, updateActividad } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { formatearFecha, claseEstatus } from '../catalogos.js'
import './listado.css'
import './detalle.css'

export default function Detalle() {
  const { id } = useParams() // el :id de la dirección /actividades/:id
  const navigate = useNavigate()
  const recien = useLocation().state?.recien // 'Registrada' o 'Actualizada' si venimos del formulario
  const { usuario, esAdmin } = useAuth()
  const [actividad, setActividad] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  // Para la revisión del admin
  const [motivo, setMotivo] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorRevision, setErrorRevision] = useState('')

  async function cargar() {
    setCargando(true)
    setError('')
    try {
      setActividad(await getActividad(id))
    } catch (err) {
      if (err.status === 404) setError('Esa actividad no existe o ya fue eliminada.')
      else if (!err.status) setError('No se pudo conectar con el servidor.')
      else setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [id])

  async function eliminar() {
    if (!window.confirm('¿Eliminar esta actividad? No se puede deshacer.')) return
    try {
      await deleteActividad(id)
      navigate('/actividades', { replace: true })
    } catch (err) {
      alert(err.message)
    }
  }

  // El admin cambia el estatus: Validada, Rechazada (con motivo) o Pendiente
  async function cambiarEstatus(estatus) {
    if (estatus === 'Rechazada' && !motivo.trim()) {
      setErrorRevision('Escribe el motivo del rechazo.')
      return
    }
    setGuardando(true)
    setErrorRevision('')
    try {
      const actualizada = await updateActividad(id, {
        estatus,
        motivoRechazo: estatus === 'Rechazada' ? motivo.trim() : ''
      })
      setActividad(actualizada)
      setMotivo('')
    } catch (err) {
      setErrorRevision(err.status ? err.message : 'No se pudo conectar con el servidor.')
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) {
    return (
      <div aria-label="Cargando">
        <div className="cargando-fila" style={{ height: 320 }} />
      </div>
    )
  }

  if (error) {
    return (
      <>
        <div className="error" role="alert">{error}</div>
        <p><NavLink to="/actividades">← Volver al listado</NavLink></p>
      </>
    )
  }

  // Puede editar quien la registró o un admin
  const esDueno = actividad.usuario?._id === usuario?._id
  const puedeEditar = esDueno || esAdmin

  return (
    <article>
      {recien && (
        <div className="sello-recien" aria-hidden="true">
          <span>{recien}</span>
        </div>
      )}
      <p className="migas">
        <NavLink to="/actividades">← Actividades</NavLink> / Detalle
      </p>

      <div className="ficha-grande">
        <span className={`sello-grande ${claseEstatus(actividad.estatus)}`}>{actividad.estatus}</span>

        <div className="ficha-principal">
          <h1>{actividad.titulo}</h1>

          {/* Si la rechazaron, todos ven por qué */}
          {actividad.estatus === 'Rechazada' && (
            <div className="motivo-rechazo">
              <b>No aprobada:</b> {actividad.motivoRechazo || 'Sin motivo.'}
              {esDueno && <small>Corrígela con Editar y volverá a revisión.</small>}
            </div>
          )}

          <h2>Descripción</h2>
          {actividad.descripcion ? (
            <p>{actividad.descripcion}</p>
          ) : (
            <p className="tenue">Sin descripción.</p>
          )}

          <h2>Evidencia</h2>
          {actividad.evidenciaUrl ? (
            <a className="evidencia" href={actividad.evidenciaUrl} target="_blank" rel="noreferrer">
              Abrir evidencia ↗
            </a>
          ) : (
            <p className="tenue">No se adjuntó evidencia.</p>
          )}

          <div className="ficha-acciones">
            <NavLink to="/actividades" className="boton boton-borde">Volver</NavLink>
            {puedeEditar && (
              <NavLink to={`/actividades/${id}/editar`} className="boton">Editar</NavLink>
            )}
            {/* Solo el admin puede eliminar */}
            {esAdmin && (
              <button className="peligro" onClick={eliminar}>Eliminar</button>
            )}
          </div>

          {/* Panel de revisión: solo el admin lo ve */}
          {esAdmin && (
            <div className="revision">
              <h2>Revisión del admin</h2>
              <div className="revision-botones">
                <button className="aprobar" disabled={guardando || actividad.estatus === 'Validada'} onClick={() => cambiarEstatus('Validada')}>
                  ✓ Aprobar
                </button>
                <button className="rechazar" disabled={guardando} onClick={() => cambiarEstatus('Rechazada')}>
                  ✗ No aprobar
                </button>
                <button className="boton-borde" disabled={guardando || actividad.estatus === 'Pendiente'} onClick={() => cambiarEstatus('Pendiente')}>
                  ↺ Pendiente
                </button>
              </div>
              <label className="revision-motivo">
                <span>Motivo (obligatorio para no aprobar)</span>
                <input
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej. Falta evidencia"
                />
              </label>
              {errorRevision && <div className="error" role="alert">{errorRevision}</div>}
            </div>
          )}
        </div>

        <dl className="ficha-datos">
          <div>
            <dt>Horas</dt>
            <dd className="horas-grandes">{actividad.horas} h</dd>
          </div>
          <div>
            <dt>Fecha</dt>
            <dd>{formatearFecha(actividad.fecha)}</dd>
          </div>
          <div>
            <dt>Institución</dt>
            <dd>{actividad.institucion}</dd>
          </div>
          <div>
            <dt>Municipio</dt>
            <dd>{actividad.municipio}</dd>
          </div>
          <div>
            <dt>Categoría</dt>
            <dd>{actividad.categoria}</dd>
          </div>
          <div>
            <dt>Registró</dt>
            <dd>{actividad.usuario?.nombre}</dd>
          </div>
        </dl>
      </div>
    </article>
  )
}
