// Carga usuarios de prueba y actividades de ejemplo. BORRA lo que haya antes.
import 'dotenv/config';
import mongoose from 'mongoose';
import Usuario from './models/Usuario.js';
import Actividad from './models/Actividad.js';

await mongoose.connect(process.env.MONGODB_URI);

await Actividad.deleteMany({});
await Usuario.deleteMany({});

// create() uno por uno para que corra el hash de la contraseña
const admin = await Usuario.create({ nombre: 'Coordinación Servicio Social', email: 'admin@itlalaguna.mx', password: 'admin123', rol: 'admin' });
const ana = await Usuario.create({ nombre: 'Ana Sofía Rangel', email: 'ana@itlalaguna.mx', password: 'usuario123' });
const luis = await Usuario.create({ nombre: 'Luis Fernando Ibarra', email: 'luis@itlalaguna.mx', password: 'usuario123' });

await Actividad.insertMany([
  { titulo: 'Asesoría de matemáticas a alumnos de primer semestre', institucion: 'ITL', municipio: 'Torreón', categoria: 'Docencia', fecha: '2026-11-03', horas: 3, descripcion: 'Repaso de cálculo diferencial.', estatus: 'Validada', usuario: ana._id },
  { titulo: 'Captura de expedientes en oficina de becas', institucion: 'ITL', municipio: 'Torreón', categoria: 'Apoyo administrativo', fecha: '2026-11-05', horas: 4, estatus: 'Validada', usuario: luis._id },
  { titulo: 'Mantenimiento a equipos del centro comunitario', institucion: 'DIF Torreón', municipio: 'Torreón', categoria: 'Soporte técnico', fecha: '2026-11-08', horas: 5, descripcion: 'Formateo e instalación de paquetería en 6 computadoras.', estatus: 'Rechazada', motivoRechazo: 'Falta evidencia fotográfica', usuario: luis._id },
  { titulo: 'Colecta anual en cruceros del bulevar Miguel Alemán', institucion: 'Cruz Roja Gómez Palacio', municipio: 'Gómez Palacio', categoria: 'Salud', fecha: '2026-11-10', horas: 6, estatus: 'Validada', usuario: ana._id },
  { titulo: 'Simulacro de evacuación en primaria', institucion: 'Protección Civil Lerdo', municipio: 'Lerdo', categoria: 'Comunitario', fecha: '2026-11-12', horas: 2.5, usuario: ana._id },
  { titulo: 'Taller de computación básica para adultos mayores', institucion: 'DIF Torreón', municipio: 'Torreón', categoria: 'Docencia', fecha: '2026-11-15', horas: 3, usuario: ana._id },
  { titulo: 'Apoyo en campaña de vacunación', institucion: 'Cruz Roja Gómez Palacio', municipio: 'Gómez Palacio', categoria: 'Salud', fecha: '2026-11-18', horas: 5, usuario: luis._id },
  { titulo: 'Limpieza del canal de riego con vecinos', institucion: 'Otra', municipio: 'Matamoros', categoria: 'Comunitario', fecha: '2026-11-22', horas: 3.5, usuario: ana._id },
  { titulo: 'Clases de regularización en telesecundaria', institucion: 'Otra', municipio: 'Francisco I. Madero', categoria: 'Docencia', fecha: '2026-11-26', horas: 4, usuario: luis._id },
  { titulo: 'Red de cómputo para biblioteca municipal', institucion: 'Otra', municipio: 'San Pedro', categoria: 'Soporte técnico', fecha: '2026-11-29', horas: 6, usuario: ana._id }
]);

console.log('Seed listo: 3 usuarios y 10 actividades');
await mongoose.disconnect();