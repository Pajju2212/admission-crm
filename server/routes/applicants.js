const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { role }    = require('../middleware/role');
const { getApplicants, getApplicantById, createApplicant, updateDocuments } = require('../controllers/applicantsController');

const officerOrAdmin = [protect, role('admin', 'officer')];

router.get ('/',              protect,        getApplicants);
router.get ('/:id',           protect,        getApplicantById);
router.post('/',              officerOrAdmin, createApplicant);
router.patch('/:id/documents',officerOrAdmin, updateDocuments);

module.exports = router;