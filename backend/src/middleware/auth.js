import jwt from 'jsonwebtoken';
import Usuario from '../models/Usuario.js';

// Exige "Authorization: Bearer <token>" y deja al usuario en req.usuario
export async function protegerRuta(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Debes iniciar sesión' });
  }

  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Sesión inválida o expirada' });
  }

  const usuario = await Usuario.findById(datos.id);
  if (!usuario) {
    return res.status(401).json({ error: 'El usuario ya no existe' });
  }

  req.usuario = usuario;
  next();
}

// deja pasar solo a los admin
export function soloAdmin(req, res, next) {
  if (req.usuario.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo un administrador puede hacer esto' });
  }
  next();
}