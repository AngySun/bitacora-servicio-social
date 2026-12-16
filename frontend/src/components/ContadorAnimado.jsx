import { useEffect, useState } from 'react'

// Muestra un número que sube solito desde 0 hasta "valor"
export default function ContadorAnimado({ valor, duracion = 900 }) {
  const [actual, setActual] = useState(0)

  useEffect(() => {
    let cuadro
    const inicio = performance.now()

    function paso(ahora) {
      const avance = Math.min((ahora - inicio) / duracion, 1)
      const suave = 1 - Math.pow(1 - avance, 3) // empieza rápido y frena al final
      setActual(valor * suave)
      if (avance < 1) cuadro = requestAnimationFrame(paso)
    }

    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [valor, duracion])

  // Las horas pueden ser 2.5, así que se deja un decimal solo si hace falta
  const texto = Number.isInteger(valor) ? Math.round(actual) : actual.toFixed(1)
  return <>{texto}</>
}
