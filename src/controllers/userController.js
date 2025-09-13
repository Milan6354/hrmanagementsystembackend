const { findUserById } = require('../models/employeeModel');
const { success } = require('../utils/apiResponse');

async function getMe(req, res, next) {
  try {
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'Not found' });
    
    // Get employee profile
    const { pool } = require('../db/pool');
    const { rows } = await pool.query(`
      SELECT e.name, e.position, e.department, e.salary
      FROM employees e
      WHERE e.user_id = $1
    `, [req.user.id]);
    
    const employee = rows[0];
    if (!employee) return res.status(404).json({ error: 'Employee profile not found' });
    
    return res.json(success({ 
      id: user.id, 
      name: employee.name, 
      email: user.email, 
      position: employee.position, 
      department: employee.department, 
      salary: employee.salary, 
      role: user.role_name 
    }));
  } catch (err) { return next(err); }
}

module.exports = { getMe };


