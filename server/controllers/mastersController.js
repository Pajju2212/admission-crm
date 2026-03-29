const Institution = require('../models/Institution');
const Campus = require('../models/Campus');
const Department = require('../models/Department');

// ─── INSTITUTION ───────────────────────────────────────────
const getInstitutions = async (req, res) => {
  const data = await Institution.find().sort({ createdAt: -1 });
  res.json(data);
};

const createInstitution = async (req, res) => {
  const { name, code, address } = req.body;
  if (!name || !code) return res.status(400).json({ message: 'Name and code required' });
  const doc = await Institution.create({ name, code, address });
  res.status(201).json(doc);
};

const updateInstitution = async (req, res) => {
  const doc = await Institution.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
  if (!doc) return res.status(404).json({ message: 'Institution not found' });
  res.json(doc);
};

const deleteInstitution = async (req, res) => {
  await Institution.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
};

// ─── CAMPUS ────────────────────────────────────────────────
const getCampuses = async (req, res) => {
  const data = await Campus.find().populate('institution', 'name').sort({ createdAt: -1 });
  res.json(data);
};

const createCampus = async (req, res) => {
  const { name, institution } = req.body;
  if (!name || !institution) return res.status(400).json({ message: 'Name and institution required' });
  const doc = await Campus.create({ name, institution });
  res.status(201).json(doc);
};

const updateCampus = async (req, res) => {
  const doc = await Campus.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
  if (!doc) return res.status(404).json({ message: 'Campus not found' });
  res.json(doc);
};

const deleteCampus = async (req, res) => {
  await Campus.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
};

// ─── DEPARTMENT ────────────────────────────────────────────
const getDepartments = async (req, res) => {
  const data = await Department.find().populate('campus', 'name').sort({ createdAt: -1 });
  res.json(data);
};

const createDepartment = async (req, res) => {
  const { name, code, campus } = req.body;
  if (!name || !code || !campus) return res.status(400).json({ message: 'Name, code and campus required' });
  const doc = await Department.create({ name, code, campus });
  res.status(201).json(doc);
};

const updateDepartment = async (req, res) => {
  const doc = await Department.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
  if (!doc) return res.status(404).json({ message: 'Department not found' });
  res.json(doc);
};

const deleteDepartment = async (req, res) => {
  await Department.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
};

module.exports = {
  getInstitutions, createInstitution, updateInstitution, deleteInstitution,
  getCampuses,     createCampus,     updateCampus,     deleteCampus,
  getDepartments,  createDepartment, updateDepartment, deleteDepartment
};