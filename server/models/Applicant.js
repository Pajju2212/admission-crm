const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Submitted', 'Verified'], default: 'Pending' }
});

const applicantSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  email:      { type: String, required: true },
  phone:      { type: String, required: true },
  dob:        { type: Date, required: true },
  gender:     { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  category:   { type: String, enum: ['GM', 'SC', 'ST', 'OBC', 'EWS'], required: true },
  entryType:  { type: String, enum: ['Regular', 'Lateral'], required: true },
  quotaType:  { type: String, enum: ['KCET', 'COMEDK', 'Management'], required: true },
  marks:      { type: Number, required: true },
  program:    { type: mongoose.Schema.Types.ObjectId, ref: 'Program', required: true },
  documents:  [documentSchema],
  status:     { type: String, enum: ['Applied', 'Allocated', 'Confirmed'], default: 'Applied' }
}, { timestamps: true });

module.exports = mongoose.model('Applicant', applicantSchema);