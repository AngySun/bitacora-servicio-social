import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RutaPrivada from './components/RutaPrivada.jsx'
import Inicio from './pages/Inicio.jsx'
import Listado from './pages/Listado.jsx'
import Detalle from './pages/Detalle.jsx'
import Alta from './pages/Alta.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import NoEncontrado from './pages/NoEncontrado.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route element={<RutaPrivada />}>
          <Route path="/actividades" element={<Listado />} />
          <Route path="/actividades/nueva" element={<Alta />} />
          <Route path="/actividades/:id" element={<Detalle />} />
          <Route path="/actividades/:id/editar" element={<Alta />} />
        </Route>
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  )
}
