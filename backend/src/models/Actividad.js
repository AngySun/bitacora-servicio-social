import mongoose from 'mongoose';
import { INSTITUCIONES, MUNICIPIOS, CATEGORIAS, ESTATUS } from '../config/catalogos.js';

const actividadSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: [true, 'El título es obligatorio'], trim: true },
    institucion: { type: String, required: [true, 'La institución es obligatoria'], enum: { values: INSTITUCIONES, message: 'Institución no válida: {VALUE}' } },
    municipio: { type: String, required: [true, 'El municipio es obligatorio'], enum: { values: MUNICIPIOS, message: 'Municipio no válido: {VALUE}' } },
    categoria: { type: String, required: [true, 'La categoría es obligatoria'], enum: { values: CATEGORIAS, message: 'Categoría no válida: {VALUE}' } },
    fecha: { type: Date, required: [true, 'La fecha es obligatoria'] },
    horas: {
      type: Number,
      required: [true, 'Las horas son obligatorias'],
      min: [0.5, 'Mínimo 0.5 horas'],
      max: [12, 'Máximo 12 horas por actividad']
    },
    descripcion: { type: String, trim: true, default: '' },
    evidenciaUrl: {
      type: String,
      trim: true,
      default: '',
      match: [/^$|^https?:\/\/\S+$/, 'La evidencia debe ser un enlace http(s)']
    },
    estatus: { type: String, enum: ESTATUS, default: 'Pendiente' },
    motivoRechazo: { type: String, trim: true, default: '' },
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true }
  },
  { timestamps: true }
);

export default mongoose.model('Actividad', actividadSchema, 'actividades');
