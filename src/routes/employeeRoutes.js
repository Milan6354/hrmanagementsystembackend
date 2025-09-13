const express = require('express');
const { auth } = require('../middlewares/auth');
const authorizeRole = require('../middlewares/authorizeRole');
const { selfOrAdmin } = require('../middlewares/authorizeRole');
const { listEmployees, getEmployee, createEmployeeHandler, updateEmployeeHandler, deleteEmployeeHandler } = require('../controllers/employeeController');

const router = express.Router();

router.use(auth);

router.get('/', listEmployees);
router.get('/:id', selfOrAdmin, getEmployee);
router.post('/', authorizeRole('admin'), createEmployeeHandler);
router.put('/:id', authorizeRole('admin'), updateEmployeeHandler);
router.delete('/:id', authorizeRole('admin'), deleteEmployeeHandler);

module.exports = router;


