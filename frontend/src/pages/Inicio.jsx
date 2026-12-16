import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import ContadorAnimado from '../components/ContadorAnimado.jsx'

// Datos de muestra solo para la portada
const EJEMPLO = [
  { fecha: '02 dic', titulo: 'Taller de computación para adultos mayores', lugar: 'DIF Torreón', horas: 3, estatus: 'Validada' },
  { fecha: '05 dic', titulo: 'Simulacro de evacuación en primaria', lugar: 'Protección Civil Lerdo', horas: 2.5, estatus: 'Pendiente' },
  { fecha: '09 dic', titulo: 'Apoyo en colecta anual', lugar: 'Cruz Roja Gómez Palacio', horas: 4, estatus: 'Validada' }
]

const SELLO = 'SERVICIO SOCIAL · LA LAGUNA · ITL · '

export default function Inicio() {
  const { usuario } = useAuth()
  const meta = 480
  const llevas = 312

  return (
    <>
      <section className="hero">
        <div>
          <p className="kicker">Servicio social · Comarca Lagunera</p>
          <h1>
            Cada hora <span className="hueca">cuenta.</span>
            <br />
            <mark>Llévala</mark> anotada.
          </h1>
          <p className="lead">
            Registra lo que haces en tu servicio social, dónde lo hiciste, cuántas horas
            te tomó y el enlace a tu evidencia. Al final del periodo tienes todo sumado y
            listo para entregar.
          </p>
          <div className="acciones">
            {usuario ? (
              <>
                <NavLink to="/actividades/nueva" className="boton">Registrar actividad</NavLink>
                <NavLink to="/actividades" className="boton boton-borde">Ver mi bitácora</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/registro" className="boton">Empezar mi bitácora</NavLink>
                <NavLink to="/login" className="boton boton-borde">Ya tengo cuenta</NavLink>
              </>
            )}
          </div>
        </div>

        <aside className="libreta">
          {/* Sello que gira: cada letra se rota un poco para formar el círculo */}
          <div className="giro" aria-hidden="true">
            {SELLO.split('').map((letra, i) => (
              <span key={i} style={{ transform: `rotate(${(360 / SELLO.length) * i}deg)` }}>
                {letra}
              </span>
            ))}
          </div>
          <span className="giro-centro">480<small>horas</small></span>

          <div className="libreta-cabeza">
            <span>Hoja de horas</span>
            <strong><ContadorAnimado valor={llevas} duracion={1400} /> / {meta} h</strong>
          </div>
          <div className="progreso">
            <div style={{ width: `${(llevas / meta) * 100}%` }} />
          </div>
          <ul className="renglones">
            {EJEMPLO.map((a) => (
              <li key={a.titulo}>
                <span className="r-fecha">{a.fecha}</span>
                <span className="r-texto">
                  {a.titulo}
                  <small>{a.lugar}</small>
                </span>
                <span className="r-horas">{a.horas} h</span>
                <span className={`estampa ${a.estatus === 'Validada' ? 'ok' : ''}`}>{a.estatus}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="pasos">
        <article>
          <span className="num">01</span>
          <h3>Registra</h3>
          <p>Título, institución, municipio, categoría, fecha y horas. De media hora a 12 por actividad.</p>
        </article>
        <article>
          <span className="num">02</span>
          <h3>Comprueba</h3>
          <p>Pega el enlace a tu foto, PDF o carpeta de Drive como evidencia.</p>
        </article>
        <article>
          <span className="num">03</span>
          <h3>Suma</h3>
          <p>Filtra por institución o municipio y ve tus horas acumuladas al momento.</p>
        </article>
      </section>
    </>
  )
}