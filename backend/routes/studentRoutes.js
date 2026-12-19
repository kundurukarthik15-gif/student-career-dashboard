import { Router } from 'express';
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} from '../controllers/studentController.js';
import {
  validateStudentId,
  validateCreateStudent,
  validateUpdateStudent,
} from '../middleware/validateStudent.js';

const router = Router();

router.post('/', validateCreateStudent, createStudent);
router.get('/', getStudents);
router.get('/:id', validateStudentId, getStudentById);
router.put('/:id', validateStudentId, validateUpdateStudent, updateStudent);
router.delete('/:id', validateStudentId, deleteStudent);

export default router;
