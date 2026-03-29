const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema({
  applicant:       { type: mongoose.Schema.Types.ObjectId, ref: 'Applicant', required: true, unique: true },
  program:         { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true },
  quotaType:       { type: String, enum: ['KCET', 'COMEDK', 'Management'], required: true },
  allotmentNumber: { type: String }, // only for govt flow
  admissionNumber: { type: String, unique: true, sparse: true }, // generated on confirmation
  feeStatus:       { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
  confirmedAt:     { type: Date }
}, { timestamps: true });

// Prevent any update to admissionNumber once set
admissionSchema.pre('findOneAndUpdate', function () {
  const update = this.getUpdate();
  if (update.$set && update.$set.admissionNumber) {
    throw new Error('Admission number cannot be modified once assigned');
  }
});

module.exports = mongoose.model('Admission', admissionSchema);