import { NavLink } from 'react-router-dom'
import './noencontrado.css'

export default function NoEncontrado() {
  return (
    <section className="no-encontrado">
      <div>
        <div className="no-encontrado-numero">404</div>
        <h1>Esta hoja no está en la bitácora.</h1>
        <p>La dirección no existe o la actividad ya fue eliminada.</p>
        <NavLink to="/" className="boton">Volver al inicio</NavLink>
      </div>
      <span className="estampa">Extraviada</span>
    </section>
  )
}
