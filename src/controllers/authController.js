const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { findUserByEmail, createEmployee } = require('../models/employeeModel');
const { success } = require('../utils/apiResponse');

async function signIn(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role_name }, process.env.JWT_SECRET || 'changeme', { expiresIn: '1d' });
    return res.json(success({ token }));
  } catch (err) {
    return next(err);
  }
}

// Optional signup for initial admin/user creation (can be removed in prod)
async function signUp(req, res, next) {
  try {
    const { name, email, password, position, department, salary, role } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ error: 'Missing fields' });
    const existing = await findUserByEmail(email);
    if (existing) return res.status(409).json({ error: 'Email already in use' });
    const passwordHash = await bcrypt.hash(password, 10);
    const employee = await createEmployee({ name, email, passwordHash, position, department, salary, role });
    return res.status(201).json(success(employee));
  } catch (err) {
    return next(err);
  }
}

async function signOut(req, res, next) {
  try {
    // Since JWT tokens are stateless, we just return success
    // The client should remove the token from storage
    return res.json(success({ message: 'Successfully signed out' }));
  } catch (err) {
    return next(err);
  }
}

module.exports = { signIn, signUp, signOut };


