import { useEffect, useState } from 'react'
import { NavLink, useSearchParams } from 'react-router-dom'
import { getActividades, deleteActividad } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { INSTITUCIONES, MUNICIPIOS, CATEGORIAS, ESTATUS, formatearFecha, claseEstatus } from '../catalogos.js'
import ContadorAnimado from '../components/ContadorAnimado.jsx'
import './listado.css'

export default function Listado() {
  const { esAdmin } = useAuth()
  // Los filtros viven en la URL (?municipio=Lerdo), así se pueden compartir o recargar
  const [params, setParams] = useSearchParams()
  const [actividades, setActividades] = useState([])
  const [horas, setHoras] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('') // texto del buscador

  async function cargar() {
    setCargando(true)
    setError('')
    try {
      // El backend responde { total, horasTotales, data }
      const respuesta = await getActividades(Object.fromEntries(params))
      setActividades(respuesta.data)
      setHoras(respuesta.horasTotales)
    } catch (err) {
      setError(err.status ? err.message : 'No se pudo conectar con el servidor.')
    } finally {
      setCargando(false)
    }
  }

  // Se vuelve a cargar cada vez que cambia un filtro
  useEffect(() => {
    cargar()
  }, [params])

  function cambiarFiltro(e) {
    const nuevos = new URLSearchParams(params)
    if (e.target.value) nuevos.set(e.target.name, e.target.value)
    else nuevos.delete(e.target.name)
    setParams(nuevos)
  }

  async function eliminar(actividad) {
    if (!window.confirm(`¿Eliminar "${actividad.titulo}"? No se puede deshacer.`)) return
    try {
      await deleteActividad(actividad._id)
      cargar()
    } catch (err) {
      alert(err.message)
    }
  }

  // El buscador filtra aquí mismo lo que ya llegó del servidor
  const texto = busqueda.trim().toLowerCase()
  const visibles = texto
    ? actividades.filter((a) =>
        [a.titulo, a.descripcion, a.institucion, a.municipio, a.categoria, a.usuario?.nombre]
          .join(' ')
          .toLowerCase()
          .includes(texto)
      )
    : actividades
  // Si hay búsqueda, sumamos las horas de lo que se ve; si no, usamos las del servidor
  const horasVisibles = texto ? visibles.reduce((suma, a) => suma + a.horas, 0) : horas

  const hayFiltros = params.toString() !== '' || texto !== ''

  return (
    <section>
      <div className="encabezado-pagina">
        <h1>Actividades</h1>
        <NavLink to="/actividades/nueva" className="boton">+ Registrar actividad</NavLink>
      </div>

      <label className="buscador">
        <span>Buscar</span>
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Título, descripción, persona…"
        />
      </label>

      <div className="filtros">
        <Filtro nombre="institucion" etiqueta="Institución" opciones={INSTITUCIONES} params={params} onChange={cambiarFiltro} />
        <Filtro nombre="municipio" etiqueta="Municipio" opciones={MUNICIPIOS} params={params} onChange={cambiarFiltro} />
        <Filtro nombre="categoria" etiqueta="Categoría" opciones={CATEGORIAS} params={params} onChange={cambiarFiltro} />
        <Filtro nombre="estatus" etiqueta="Estatus" opciones={ESTATUS} params={params} onChange={cambiarFiltro} />
        {hayFiltros && (
          <button className="quitar" onClick={() => { setParams({}); setBusqueda('') }}>Quitar filtros</button>
        )}
      </div>

      {/* Estado: cargando */}
      {cargando && (
        <div aria-label="Cargando">
          <div className="cargando-fila" />
          <div className="cargando-fila" />
          <div className="cargando-fila" />
        </div>
      )}

      {/* Estado: error */}
      {!cargando && error && (
        <div className="error" role="alert">
          {error}
          <button onClick={cargar}>Reintentar</button>
        </div>
      )}

      {/* Estado: vacío */}
      {!cargando && !error && visibles.length === 0 && (
        <div className="vacio">
          {hayFiltros ? 'No hay actividades con esos filtros.' : 'Todavía no hay actividades.'}
          <br />
          <NavLink to="/actividades/nueva" className="boton">Registrar la primera</NavLink>
        </div>
      )}

      {/* Con datos */}
      {!cargando && !error && visibles.length > 0 && (
        <>
          <div className="contador">
            <div className="contador-numero" key={horasVisibles}><ContadorAnimado valor={horasVisibles} /><small> h</small></div>
            <div className="contador-texto">
              Horas acumuladas
              <b>
                en {visibles.length} {visibles.length === 1 ? 'actividad' : 'actividades'}
                {hayFiltros && ' filtradas'}
              </b>
            </div>
          </div>

          <div className="tabla-envoltura">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Actividad</th>
                  <th>Institución</th>
                  <th>Municipio</th>
                  <th className="col-horas">Horas</th>
                  <th>Estatus</th>
                  {esAdmin && <th></th>}
                </tr>
              </thead>
              <tbody>
                {visibles.map((a) => (
                  <tr key={a._id}>
                    <td className="col-fecha">{formatearFecha(a.fecha)}</td>
                    <td className="col-titulo">
                      <NavLink to={`/actividades/${a._id}`}>{a.titulo}</NavLink>
                      <small>{a.categoria} · {a.usuario?.nombre}</small>
                    </td>
                    <td>{a.institucion}</td>
                    <td>{a.municipio}</td>
                    <td className="col-horas">{a.horas}</td>
                    <td>
                      <span className={`estampa ${claseEstatus(a.estatus)}`}>{a.estatus}</span>
                    </td>
                    {/* Solo el admin ve el botón de eliminar */}
                    {esAdmin && (
                      <td>
                        <button className="borrar peligro" onClick={() => eliminar(a)}>Eliminar</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}

// Un select de filtro; se repite 4 veces arriba
function Filtro({ nombre, etiqueta, opciones, params, onChange }) {
  return (
    <label className="filtro">
      <span>{etiqueta}</span>
      <select name={nombre} value={params.get(nombre) || ''} onChange={onChange}>
        <option value="">Todas</option>
        {opciones.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}
