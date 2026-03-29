const mongoose = require('mongoose');

const quotaSchema = new mongoose.Schema({
  type: { type: String, enum: ['KCET', 'COMEDK', 'Management'], required: true },
  seats: { type: Number, required: true, min: 0 },
  filled: { type: Number, default: 0 }
});

const programSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  courseType: { type: String, enum: ['UG', 'PG'], required: true },
  entryType: { type: String, enum: ['Regular', 'Lateral'], required: true },
  academicYear: { type: String, required: true },
  totalIntake: { type: Number, required: true },
  quotas: [quotaSchema]
}, { timestamps: true });

// Validate sum of quota seats === totalIntake before saving
programSchema.pre('save', function () {
  const total = this.quotas.reduce((sum, q) => sum + q.seats, 0);
  if (total !== this.totalIntake) {
    throw new Error(`Quota seats (${total}) must equal total intake (${this.totalIntake})`);
  }
});

module.exports = mongoose.model('Program', programSchema);