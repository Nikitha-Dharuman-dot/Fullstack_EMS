import express from 'express';
import pkg from 'sequelize';
const { fn, col } = pkg;
import { Department, Employee } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const departments = await Department.findAll({
      where: { isActive: true },
      include: [{ model: Employee, as: 'employees', attributes: [] }],
      attributes: { include: [[fn('COUNT', col('employees.id')), 'employeeCount']] },
      group: ['Department.id'],
      order: [['name', 'ASC']],
    });
    res.json(departments);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', authorize('Admin'), async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json(dept);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', authorize('Admin', 'HR'), async (req, res) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    await dept.update(req.body);
    res.json(dept);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', authorize('Admin'), async (req, res) => {
  try {
    await Department.update({ isActive: false }, { where: { id: req.params.id } });
    res.json({ message: 'Department deactivated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
