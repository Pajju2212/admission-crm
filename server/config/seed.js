require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Institution = require('../models/Institution');
const Campus = require('../models/Campus');
const Department = require('../models/Department');
const Program = require('../models/Program');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected for seeding...');

  // Clear existing
  await Promise.all([
    User.deleteMany(),
    Institution.deleteMany(),
    Campus.deleteMany(),
    Department.deleteMany(),
    Program.deleteMany()
  ]);

  // Users
  const [adminPwd, officerPwd, managementPwd] = await Promise.all([
    bcrypt.hash('admin123', 10),
    bcrypt.hash('officer123', 10),
    bcrypt.hash('management123', 10)
  ]);

  const users = await User.insertMany([
    { name: 'Admin User',      email: 'admin@crm.com',      password: adminPwd,      role: 'admin' },
    { name: 'Admission Officer', email: 'officer@crm.com',  password: officerPwd,    role: 'officer' },
    { name: 'Management User', email: 'management@crm.com', password: managementPwd, role: 'management' }
  ]);
  console.log('Users seeded');

  // Institution
  const institution = await Institution.create({
    name: 'KLE Technological University',
    code: 'KLETU',
    address: 'Hubli, Karnataka'
  });

  // Campus
  const campus = await Campus.create({
    name: 'Main Campus',
    institution: institution._id
  });

  // Departments
  const [cse, ece] = await Department.insertMany([
    { name: 'Computer Science & Engineering', code: 'CSE', campus: campus._id },
    { name: 'Electronics & Communication',    code: 'ECE', campus: campus._id }
  ]);

  // Programs
  await Program.insertMany([
    {
      name: 'B.E Computer Science',
      code: 'BE-CSE',
      department: cse._id,
      courseType: 'UG',
      entryType: 'Regular',
      academicYear: '2026-27',
      totalIntake: 120,
      quotas: [
        { type: 'KCET',       seats: 60, filled: 0 },
        { type: 'COMEDK',     seats: 30, filled: 0 },
        { type: 'Management', seats: 30, filled: 0 }
      ]
    },
    {
      name: 'B.E Electronics & Communication',
      code: 'BE-ECE',
      department: ece._id,
      courseType: 'UG',
      entryType: 'Regular',
      academicYear: '2026-27',
      totalIntake: 60,
      quotas: [
        { type: 'KCET',       seats: 30, filled: 0 },
        { type: 'COMEDK',     seats: 15, filled: 0 },
        { type: 'Management', seats: 15, filled: 0 }
      ]
    }
  ]);
  console.log('Master data seeded');

  console.log('\n--- Login Credentials ---');
  console.log('Admin:      admin@crm.com      / admin123');
  console.log('Officer:    officer@crm.com    / officer123');
  console.log('Management: management@crm.com / management123');
  console.log('-------------------------\n');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});