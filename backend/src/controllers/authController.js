import jwt from 'jsonwebtoken';
import Usuario from '../models/Usuario.js';

function crearToken(usuario) {
  return jwt.sign(
    { id: usuario._id, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

function respuestaSesion(usuario) {
  return {
    token: crearToken(usuario),
    usuario: { _id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
  };
}

// POST /api/auth/register
export async function registrar(req, res) {
  const { nombre, email, password } = req.body;
  // No se toma "rol" del body: todo registro nuevo es usuario normal
  const usuario = await Usuario.create({ nombre, email, password });
  res.status(201).json(respuestaSesion(usuario));
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
  }

  const usuario = await Usuario.findOne({ email: email.toLowerCase() }).select('+password');
  if (!usuario || !(await usuario.compararPassword(password))) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
  }

  res.json(respuestaSesion(usuario));
}