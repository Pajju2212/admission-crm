const mongoose = require('mongoose');

const institutionSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  address: String
}, { timestamps: true });

module.exports = mongoose.model('Institution', institutionSchema);