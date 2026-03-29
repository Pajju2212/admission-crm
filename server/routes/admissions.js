const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { role }    = require('../middleware/role');
const { allocateSeat, markFeePaid, confirmAdmission, getAdmissions, getAdmissionById } = require('../controllers/admissionsController');

const officerOrAdmin = [protect, role('admin', 'officer')];

router.get  ('/',               protect,        getAdmissions);
router.get  ('/:id',            protect,        getAdmissionById);
router.post ('/',               officerOrAdmin, allocateSeat);
router.patch('/:id/fee',        officerOrAdmin, markFeePaid);
router.patch('/:id/confirm',    officerOrAdmin, confirmAdmission);

module.exports = router;