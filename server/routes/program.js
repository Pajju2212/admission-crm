const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { role }    = require('../middleware/role');
const { getPrograms, getProgramById, createProgram, updateProgram, deleteProgram } = require('../controllers/programsController');

router.get   ('/',     protect,                        getPrograms);
router.get   ('/:id',  protect,                        getProgramById);
router.post  ('/',    [protect, role('admin')],         createProgram);
router.put   ('/:id', [protect, role('admin')],         updateProgram);
router.delete('/:id', [protect, role('admin')],         deleteProgram);

module.exports = router;