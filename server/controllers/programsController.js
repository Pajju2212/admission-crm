const Program = require('../models/Program');

const getPrograms = async (req, res) => {
  const data = await Program.find()
    .populate({ path: 'department', populate: { path: 'campus' } })
    .sort({ createdAt: -1 });
  res.json(data);
};

const getProgramById = async (req, res) => {
  const doc = await Program.findById(req.params.id)
    .populate({ path: 'department', populate: { path: 'campus' } });
  if (!doc) return res.status(404).json({ message: 'Program not found' });
  res.json(doc);
};

const createProgram = async (req, res) => {
  const { name, code, department, courseType, entryType, academicYear, totalIntake, quotas } = req.body;

  if (!name || !code || !department || !courseType || !entryType || !academicYear || !totalIntake || !quotas)
    return res.status(400).json({ message: 'All fields required' });

  const doc = await Program.create({ name, code, department, courseType, entryType, academicYear, totalIntake, quotas });
  res.status(201).json(doc);
};

const updateProgram = async (req, res) => {
  // Prevent updating quotas if any seats already filled
  const existing = await Program.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Program not found' });

  const hasAllocations = existing.quotas.some(q => q.filled > 0);
  if (hasAllocations && (req.body.quotas || req.body.totalIntake)) {
    return res.status(400).json({ message: 'Cannot modify intake/quotas after allocations have started' });
  }

  const doc = await Program.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after', runValidators: true });
  res.json(doc);
};

const deleteProgram = async (req, res) => {
  const existing = await Program.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Program not found' });

  const hasAllocations = existing.quotas.some(q => q.filled > 0);
  if (hasAllocations) return res.status(400).json({ message: 'Cannot delete program with active allocations' });

  await Program.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
};

module.exports = { getPrograms, getProgramById, createProgram, updateProgram, deleteProgram };