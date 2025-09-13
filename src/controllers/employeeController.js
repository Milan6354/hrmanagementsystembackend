const { listAll, findById, createEmployee, updateEmployee, deleteEmployee } = require('../models/employeeModel');
const { success } = require('../utils/apiResponse');

async function listEmployees(req, res, next) {
  try {
    const employees = await listAll();
    return res.json(success(employees));
  } catch (err) { return next(err); }
}

async function getEmployee(req, res, next) {
  try {
    const id = Number(req.params.id);
    const employee = await findById(id);
    if (!employee) return res.status(404).json({ error: 'Not found' });
    return res.json(success(employee));
  } catch (err) { return next(err); }
}

async function createEmployeeHandler(req, res, next) {
  try {
    const { name, email, password, position, department, salary, image } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    const passwordHash = require('bcryptjs').hashSync(password, 10);
    
    // Extract image data
    const imageBase64 = image?.data || null;
    const imageType = image?.type || null;
    
    const created = await createEmployee({ 
      name, 
      email, 
      passwordHash, 
      position, 
      department, 
      salary, 
      role: 'user',
      imageBase64,
      imageType
    });
    return res.status(201).json(success(created));
  } catch (err) { return next(err); }
}

async function updateEmployeeHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { name, position, department, salary, image } = req.body;
    
    // Extract image data - handle explicit null values
    const imageBase64 = image?.data !== undefined ? image.data : null;
    const imageType = image?.type !== undefined ? image.type : null;
    
    const updated = await updateEmployee(id, { 
      name, 
      position, 
      department, 
      salary,
      imageBase64,
      imageType
    });
    if (!updated) return res.status(404).json({ error: 'Not found' });
    return res.json(success(updated));
  } catch (err) { return next(err); }
}

async function deleteEmployeeHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const ok = await deleteEmployee(id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    return res.status(204).send();
  } catch (err) { return next(err); }
}

module.exports = {
  listEmployees,
  getEmployee,
  createEmployeeHandler,
  updateEmployeeHandler,
  deleteEmployeeHandler,
};


