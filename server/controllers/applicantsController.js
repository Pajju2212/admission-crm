const Applicant = require('../models/Applicant');

const DEFAULT_DOCUMENTS = [
  '10th Marksheet', '12th Marksheet', 'Transfer Certificate',
  'Caste Certificate', 'Aadhar Card', 'Passport Photo'
];

const getApplicants = async (req, res) => {
  const filter = {};
  if (req.query.status)    filter.status    = req.query.status;
  if (req.query.quotaType) filter.quotaType = req.query.quotaType;
  if (req.query.program)   filter.program   = req.query.program;

  const data = await Applicant.find(filter)
    .populate('program', 'name code')
    .sort({ createdAt: -1 });
  res.json(data);
};

const getApplicantById = async (req, res) => {
  const doc = await Applicant.findById(req.params.id).populate('program');
  if (!doc) return res.status(404).json({ message: 'Applicant not found' });
  res.json(doc);
};

const createApplicant = async (req, res) => {
  const { name, email, phone, dob, gender, category, entryType, quotaType, marks, program } = req.body;

  if (!name || !email || !phone || !dob || !gender || !category || !entryType || !quotaType || !marks || !program)
    return res.status(400).json({ message: 'All fields required' });

  // Check duplicate email per program
  const exists = await Applicant.findOne({ email, program });
  if (exists) return res.status(400).json({ message: 'Applicant already exists for this program' });

  const documents = DEFAULT_DOCUMENTS.map(name => ({ name, status: 'Pending' }));
  const doc = await Applicant.create({ name, email, phone, dob, gender, category, entryType, quotaType, marks, program, documents });
  res.status(201).json(doc);
};

const updateDocuments = async (req, res) => {
  const { documents } = req.body;
  if (!documents || !Array.isArray(documents))
    return res.status(400).json({ message: 'Documents array required' });

  const doc = await Applicant.findByIdAndUpdate(
    req.params.id,
    { $set: { documents } },
    { returnDocument: 'after' }
  );
  if (!doc) return res.status(404).json({ message: 'Applicant not found' });
  res.json(doc);
};

module.exports = { getApplicants, getApplicantById, createApplicant, updateDocuments };