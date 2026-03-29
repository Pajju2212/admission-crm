const mongoose = require('mongoose');
const Admission = require('../models/Admission');
const Applicant = require('../models/Applicant');
const Program   = require('../models/Program');

// ─── ALLOCATE SEAT (atomic transaction) ───────────────────
const allocateSeat = async (req, res) => {
  const { applicantId, programId, quotaType, allotmentNumber } = req.body;

  if (!applicantId || !programId || !quotaType)
    return res.status(400).json({ message: 'applicantId, programId and quotaType are required' });

  // Check applicant not already allocated
  const existingAdmission = await Admission.findOne({ applicant: applicantId });
  if (existingAdmission) return res.status(400).json({ message: 'Applicant already has a seat allocated' });

  try {
    // Fetch and validate quota availability
    const program = await Program.findById(programId);
    if (!program) return res.status(404).json({ message: 'Program not found' });

    const quota = program.quotas.find(q => q.type === quotaType);
    if (!quota || quota.filled >= quota.seats) {
      return res.status(409).json({ message: `No seats available in ${quotaType} quota` });
    }

    // Update quota seats atomically
    const updatedProgram = await Program.findByIdAndUpdate(
      programId,
      { $inc: { 'quotas.$[quota].filled': 1 } },
      { 
        returnDocument: 'after',
        arrayFilters: [{ 'quota.type': quotaType }]
      }
    );

    // Create admission record
    const admission = await Admission.create({
      applicant: applicantId,
      program: programId,
      quotaType,
      allotmentNumber: allotmentNumber || null,
      feeStatus: 'Pending'
    });

    // Update applicant status
    await Applicant.findByIdAndUpdate(applicantId, { status: 'Allocated' }, { returnDocument: 'after' });
    res.status(201).json(admission);
  } catch (err) {
    throw err;
  }
};

// ─── MARK FEE PAID ────────────────────────────────────────
const markFeePaid = async (req, res) => {
  const admission = await Admission.findById(req.params.id);
  if (!admission) return res.status(404).json({ message: 'Admission not found' });
  if (admission.feeStatus === 'Paid') return res.status(400).json({ message: 'Fee already marked as paid' });

  admission.feeStatus = 'Paid';
  await admission.save();
  res.json(admission);
};

// ─── CONFIRM ADMISSION + GENERATE ADMISSION NUMBER ────────
const confirmAdmission = async (req, res) => {
  const admission = await Admission.findById(req.params.id).populate('program');
  if (!admission) return res.status(404).json({ message: 'Admission not found' });
  if (admission.feeStatus !== 'Paid') return res.status(400).json({ message: 'Fee must be paid before confirmation' });
  if (admission.admissionNumber) return res.status(400).json({ message: 'Admission already confirmed' });

  // Generate unique admission number
  const program   = admission.program;
  const year      = new Date().getFullYear();
  const prefix    = `${program.code}/${year}/${program.courseType}/${admission.quotaType}`;

  const last = await Admission.findOne({
    admissionNumber: { $regex: `^${prefix}/` }
  }).sort({ admissionNumber: -1 });

  let seq = 1;
  if (last && last.admissionNumber) {
    const parts = last.admissionNumber.split('/');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }

  const admissionNumber = `${prefix}/${String(seq).padStart(4, '0')}`;

  admission.admissionNumber = admissionNumber;
  admission.confirmedAt     = new Date();
  await admission.save();

  await Applicant.findByIdAndUpdate(admission.applicant, { status: 'Confirmed' });

  res.json(admission);
};

// ─── GET ALL ADMISSIONS ───────────────────────────────────
const getAdmissions = async (req, res) => {
  const data = await Admission.find()
    .populate('applicant', 'name email phone quotaType status')
    .populate('program', 'name code courseType')
    .sort({ createdAt: -1 });
  res.json(data);
};

const getAdmissionById = async (req, res) => {
  const doc = await Admission.findById(req.params.id)
    .populate('applicant')
    .populate('program');
  if (!doc) return res.status(404).json({ message: 'Admission not found' });
  res.json(doc);
};

module.exports = { allocateSeat, markFeePaid, confirmAdmission, getAdmissions, getAdmissionById };