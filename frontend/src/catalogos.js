// Deben ser iguales a los enum del modelo Actividad en el backend
export const INSTITUCIONES = ['ITL', 'DIF Torreón', 'Cruz Roja Gómez Palacio', 'Protección Civil Lerdo', 'Otra']
export const MUNICIPIOS = ['Torreón', 'Gómez Palacio', 'Lerdo', 'Matamoros', 'Francisco I. Madero', 'San Pedro']
export const CATEGORIAS = ['Docencia', 'Apoyo administrativo', 'Soporte técnico', 'Comunitario', 'Salud', 'Otro']
export const ESTATUS = ['Pendiente', 'Validada', 'Rechazada']

// Clase CSS del sello según el estatus: verde, rojo o normal
export function claseEstatus(estatus) {
  if (estatus === 'Validada') return 'ok'
  if (estatus === 'Rechazada') return 'no'
  return ''
}

// La fecha llega en UTC; con timeZone 'UTC' no se recorre un día
export function formatearFecha(valor) {
  return new Date(valor).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  })
}
