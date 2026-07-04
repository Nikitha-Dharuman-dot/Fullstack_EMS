import express from 'express';
import { Leave, Employee, User } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { employee, status, page = 1, limit = 50 } = req.query;
    const where = {};
    if (employee) where.employeeId = employee;
    if (status) where.status = status;
    const { count, rows } = await Leave.findAndCountAll({
      where,
      include: [{ model: Employee, as: 'employee', attributes: ['id', 'firstName', 'lastName', 'employeeId'] }],
      order: [['createdAt', 'DESC']], offset: (page - 1) * limit, limit: Number(limit),
    });
    res.json({ leaves: rows, total: count });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const leave = await Leave.create(req.body);
    const result = await Leave.findByPk(leave.id, { include: [{ model: Employee, as: 'employee', attributes: ['id', 'firstName', 'lastName', 'employeeId'] }] });
    res.status(201).json(result);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id/status', authorize('Admin', 'HR'), async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    const update = { status };
    if (status === 'Approved') { update.approvedById = req.user.id; update.approvedAt = new Date(); }
    if (status === 'Rejected') update.rejectionReason = rejectionReason;
    await leave.update(update);
    const result = await Leave.findByPk(leave.id, { include: [{ model: Employee, as: 'employee', attributes: ['id', 'firstName', 'lastName', 'employeeId'] }] });
    res.json(result);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });
    if (leave.status !== 'Pending') return res.status(400).json({ message: 'Only pending leaves can be cancelled' });
    await leave.update({ status: 'Cancelled' });
    res.json({ message: 'Leave cancelled' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
