const Program   = require('../models/Program');
const Applicant = require('../models/Applicant');
const Admission = require('../models/Admission');

const getDashboard = async (req, res) => {
  const [programs, pendingDocs, pendingFees, totalApplicants] = await Promise.all([
    Program.find().populate('department', 'name'),
    Applicant.countDocuments({
      documents: { $elemMatch: { status: { $in: ['Pending', 'Submitted'] } } }
    }),
    Admission.countDocuments({ feeStatus: 'Pending' }),
    Applicant.countDocuments()
  ]);

  const programStats = programs.map(p => {
    const admitted = p.quotas.reduce((sum, q) => sum + q.filled, 0);
    return {
      id:          p._id,
      name:        p.name,
      code:        p.code,
      department:  p.department?.name,
      courseType:  p.courseType,
      totalIntake: p.totalIntake,
      admitted,
      remaining:   p.totalIntake - admitted,
      quotas: p.quotas.map(q => ({
        type:      q.type,
        seats:     q.seats,
        filled:    q.filled,
        remaining: q.seats - q.filled
      }))
    };
  });

  res.json({
    summary: {
      totalPrograms:    programs.length,
      totalApplicants,
      pendingDocuments: pendingDocs,
      pendingFees
    },
    programs: programStats
  });
};

module.exports = { getDashboard };