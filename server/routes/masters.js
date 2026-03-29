const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { role }    = require('../middleware/role');
const {
  getInstitutions, createInstitution, updateInstitution, deleteInstitution,
  getCampuses,     createCampus,     updateCampus,     deleteCampus,
  getDepartments,  createDepartment, updateDepartment, deleteDepartment
} = require('../controllers/mastersController');

const adminOnly = [protect, role('admin')];
const allStaff  = [protect, role('admin', 'officer')];

router.get   ('/institutions',      protect,   getInstitutions);
router.post  ('/institutions',      adminOnly, createInstitution);
router.put   ('/institutions/:id',  adminOnly, updateInstitution);
router.delete('/institutions/:id',  adminOnly, deleteInstitution);

router.get   ('/campuses',          protect,   getCampuses);
router.post  ('/campuses',          adminOnly, createCampus);
router.put   ('/campuses/:id',      adminOnly, updateCampus);
router.delete('/campuses/:id',      adminOnly, deleteCampus);

router.get   ('/departments',       protect,   getDepartments);
router.post  ('/departments',       adminOnly, createDepartment);
router.put   ('/departments/:id',   adminOnly, updateDepartment);
router.delete('/departments/:id',   adminOnly, deleteDepartment);

module.exports = router;