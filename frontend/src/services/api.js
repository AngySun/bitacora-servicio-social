const BASE_URL = import.meta.env.VITE_API_URL

async function request(ruta, metodo = 'GET', datos) {
  const headers = { 'Content-Type': 'application/json' }
  const token = localStorage.getItem('token')
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(BASE_URL + ruta, {
    method: metodo,
    headers,
    body: datos ? JSON.stringify(datos) : undefined
  })

  const json = await res.json().catch(() => null)

  // Token vencido o inválido: se cierra la sesión y la app manda al login
  if (res.status === 401 && token) {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    window.dispatchEvent(new Event('sesion-expirada'))
  }

  if (!res.ok) {
    const error = new Error(json?.error || 'Error ' + res.status)
    error.status = res.status
    error.detalles = json?.detalles
    throw error
  }
  return json
}

export const login = (email, password) =>
  request('/auth/login', 'POST', { email, password })
export const register = (datos) => request('/auth/register', 'POST', datos)

export const getActividades = (filtros = {}) => {
  const query = new URLSearchParams(filtros).toString()
  return request('/actividades' + (query ? '?' + query : ''))
}
export const getActividad = (id) => request('/actividades/' + id)
export const createActividad = (datos) => request('/actividades', 'POST', datos)
export const updateActividad = (id, datos) => request('/actividades/' + id, 'PUT', datos)
export const deleteActividad = (id) => request('/actividades/' + id, 'DELETE')
