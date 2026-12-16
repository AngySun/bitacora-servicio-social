import { Router } from 'express';
import { listar, obtener, crear, actualizar, eliminar } from '../controllers/actividadController.js';
import { protegerRuta, soloAdmin } from '../middleware/auth.js';

const router = Router();

//se pone primero proteger ruta, para ver si quien ingresa tiene token
router.use(protegerRuta);
router.get('/', listar);
router.get('/:id', obtener);
router.post('/', crear);
router.put('/:id', actualizar);
router.delete('/:id', soloAdmin, eliminar);

export default router;
