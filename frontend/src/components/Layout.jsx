import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Layout() {
  const { usuario, esAdmin, logout } = useAuth()

  return (
    <>
      <header className="barra">
        <NavLink to="/" className="logo">
          <span className="sello">SS</span>
          <span>
            Bitácora
            <small>de servicio social</small>
          </span>
        </NavLink>

        <nav className="menu">
          {usuario && <NavLink to="/actividades" end>Actividades</NavLink>}
          {usuario && <NavLink to="/actividades/nueva">Registrar</NavLink>}
          {usuario ? (
            <>
              <span className="quien">
                {usuario.nombre}
                {esAdmin && <b className="chip">admin</b>}
              </span>
              <button className="boton boton-claro" onClick={logout}>Salir</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Iniciar sesión</NavLink>
              <NavLink to="/registro" className="boton boton-claro">Crear cuenta</NavLink>
            </>
          )}
        </nav>
      </header>

      {/* Cinta con los municipios que se mueve sola */}
      <div className="cinta" aria-hidden="true">
        <div className="cinta-texto">
          {[1, 2].map((n) => (
            <span key={n}>
              Torreón ✦ Gómez Palacio ✦ Lerdo ✦ Matamoros ✦ Francisco I. Madero ✦ San Pedro ✦ 480 horas ✦{' '}
            </span>
          ))}
        </div>
      </div>

      <main className="hoja">
        <Outlet />
      </main>

      <footer className="pie">
        Hecho en La Laguna · Instituto Tecnológico de La Laguna · Desarrollo Web FullStack I
      </footer>
    </>
  )
}