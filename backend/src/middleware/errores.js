// Se ejecuta solo si ninguna ruta coincidió
export function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// Express manda aquí cualquier error que ocurra en una ruta
export function manejadorErrores(err, req, res, next) {
  // Datos que no cumplen el modelo (obligatorios, enum, min/max)
  if (err.name === 'ValidationError') {
    const detalles = {};
    for (const campo in err.errors) {
      detalles[campo] = err.errors[campo].message;
    }
    return res.status(400).json({ error: 'Datos no válidos', detalles });
  }

  // Id con formato incorrecto, ej. /api/actividades/123
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Valor no válido para ${err.path}` });
  }

  // JSON mal escrito en el body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' });
  }

  // Correo ya registrado (campo unique)
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Ese correo ya está registrado' });
  }

  // Cualquier otro error: se imprime en la terminal y al cliente se le da un mensaje genérico
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}