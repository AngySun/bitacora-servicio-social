import mongoose from 'mongoose';
import Actividad from '../models/Actividad.js';
import Usuario from '../models/Usuario.js';

const FILTROS = ['institucion', 'municipio', 'categoria', 'estatus', 'usuario'];
const CAMPOS_EDITABLES = ['titulo', 'institucion', 'municipio', 'categoria', 'fecha', 'horas', 'descripcion', 'evidenciaUrl', 'estatus', 'motivoRechazo'];

// Toma del body solo los campos permitidos
function tomarCampos(body, usuario) {
  const datos = {};
  for (const campo of CAMPOS_EDITABLES) {
    if (body[campo] !== undefined) datos[campo] = body[campo];
  }
  if (usuario.rol !== 'admin') {
    // Solo el admin valida o rechaza
    delete datos.estatus;
    delete datos.motivoRechazo;
  }
  return datos;
}

// GET /api/actividades?institucion=ITL&estatus=Validada&q=texto
export async function listar(req, res) {
  const filtro = {};
  for (const campo of FILTROS) {
    if (req.query[campo]) filtro[campo] = req.query[campo];
  }

  // Búsqueda por texto: título, descripción o nombre de quien la registró
  if (req.query.q) {
    const limpio = req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const texto = new RegExp(limpio, 'i');
    const usuarios = await Usuario.find({ nombre: texto }).select('_id');
    filtro.$or = [
      { titulo: texto },
      { descripcion: texto },
      { usuario: { $in: usuarios.map((u) => u._id) } }
    ];
  }

  const actividades = await Actividad.find(filtro)
    .populate('usuario', 'nombre email')
    .sort({ fecha: -1 });

  // aggregate no convierte el id de texto a ObjectId, se hace a mano
  const match = { ...filtro };
  if (match.usuario) match.usuario = new mongoose.Types.ObjectId(match.usuario);

  const [suma] = await Actividad.aggregate([
    { $match: match },
    { $group: { _id: null, horas: { $sum: '$horas' } } }
  ]);

  res.json({
    total: actividades.length,
    horasTotales: suma ? suma.horas : 0,
    data: actividades
  });
}

// GET /api/actividades/:id
export async function obtener(req, res) {
  const actividad = await Actividad.findById(req.params.id).populate('usuario', 'nombre email');
  if (!actividad) return res.status(404).json({ error: 'Actividad no encontrada' });
  res.json(actividad);
}

// POST /api/actividades
export async function crear(req, res) {
  const datos = tomarCampos(req.body, req.usuario);
  const actividad = await Actividad.create({ ...datos, usuario: req.usuario._id });
  await actividad.populate('usuario', 'nombre email');
  res.status(201).json(actividad);
}

// PUT /api/actividades/:id
export async function actualizar(req, res) {
  const actividad = await Actividad.findById(req.params.id);
  if (!actividad) return res.status(404).json({ error: 'Actividad no encontrada' });

  const esDueno = actividad.usuario.equals(req.usuario._id);
  if (!esDueno && req.usuario.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo puedes editar tus propias actividades' });
  }

  actividad.set(tomarCampos(req.body, req.usuario));

  // Si el alumno corrige su actividad, vuelve a revisión
  if (req.usuario.rol !== 'admin') {
    actividad.estatus = 'Pendiente';
    actividad.motivoRechazo = '';
  }

  await actividad.save();
  await actividad.populate('usuario', 'nombre email');
  res.json(actividad);
}

// DELETE /api/actividades/:id (solo admin, lo revisa la ruta)
export async function eliminar(req, res) {
  const actividad = await Actividad.findByIdAndDelete(req.params.id);
  if (!actividad) return res.status(404).json({ error: 'Actividad no encontrada' });
  res.json({ mensaje: 'Actividad eliminada', _id: actividad._id });
}