import { Router } from 'express';
import { verifyJWT } from '../middlewares/authMiddleware.js';
import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  searchTasks,
} from '../controllers/taskController.js';

const router = Router();

// All task routes are protected
router.use(verifyJWT);

router.post('/', createTask);
router.get('/', getAllTasks);
router.get('/search', searchTasks);
router.get('/:taskId', getTaskById);
router.patch('/:taskId', updateTask);
router.delete('/:taskId', deleteTask);

export default router;