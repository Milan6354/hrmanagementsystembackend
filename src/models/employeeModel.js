const { pool } = require('../db/pool');

// User functions (for auth)
async function findUserByEmail(email) {
  const { rows } = await pool.query(`
    SELECT u.*, r.name as role_name 
    FROM users u 
    JOIN roles r ON u.role_id = r.id 
    WHERE u.email = $1
  `, [email]);
  return rows[0] || null;
}

async function findUserById(id) {
  const { rows } = await pool.query(`
    SELECT u.*, r.name as role_name 
    FROM users u 
    JOIN roles r ON u.role_id = r.id 
    WHERE u.id = $1
  `, [id]);
  return rows[0] || null;
}

async function createUser({ name, email, passwordHash, roleName }) {
  const { rows } = await pool.query(`
    WITH role_lookup AS (
      SELECT id FROM roles WHERE name = $4
    )
    INSERT INTO users (name, email, password_hash, role_id)
    SELECT $1, $2, $3, id FROM role_lookup
    RETURNING id, name, email, role_id
  `, [name, email, passwordHash, roleName]);
  return rows[0];
}

// Employee functions
async function findById(id) {
  const { rows } = await pool.query(`
    SELECT e.id, e.position, e.department, e.salary, e.created_at, e.updated_at,
           u.email, u.name, r.name as role_name
    FROM employees e
    JOIN users u ON e.user_id = u.id
    JOIN roles r ON u.role_id = r.id
    WHERE e.id = $1
  `, [id]);
  return rows[0] || null;
}

async function listAll() {
  const { rows } = await pool.query(`
    SELECT e.id, u.name, u.email, e.position, e.department, e.salary, r.name as role, e.created_at, e.updated_at
    FROM employees e
    JOIN users u ON e.user_id = u.id
    JOIN roles r ON u.role_id = r.id
    ORDER BY e.id DESC
  `);
  return rows;
}

async function createEmployee({ name, email, passwordHash, position, department, salary, role }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Create user first
    const userResult = await client.query(`
      WITH role_lookup AS (
        SELECT id FROM roles WHERE name = $4
      )
      INSERT INTO users (name, email, password_hash, role_id)
      SELECT $1, $2, $3, id FROM role_lookup
      RETURNING id
    `, [name, email, passwordHash, role]);
    
    const userId = userResult.rows[0].id;
    
    // Create employee
    const { rows } = await client.query(`
      INSERT INTO employees (user_id, position, department, salary)
      VALUES ($1, $2, $3, $4)
      RETURNING id, position, department, salary, created_at, updated_at
    `, [userId, position || null, department || null, salary || 0]);
    
    await client.query('COMMIT');
    
    // Return with name, email and role from user
    return {
      ...rows[0],
      name,
      email,
      role
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function updateEmployee(id, { name, position, department, salary }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Update employee
    const { rows } = await client.query(`
      UPDATE employees
      SET position = COALESCE($2, position),
          department = COALESCE($3, department),
          salary = COALESCE($4, salary),
          updated_at = NOW()
      WHERE id = $1
      RETURNING user_id, position, department, salary, created_at, updated_at
    `, [id, position ?? null, department ?? null, salary ?? null]);
    
    if (rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }
    
    // Update user name if provided
    if (name) {
      await client.query(`
        UPDATE users 
        SET name = $2,
            updated_at = NOW()
        WHERE id = $1
      `, [rows[0].user_id, name]);
    }
    
    await client.query('COMMIT');
    
    // Get updated data with email and role
    const result = await findById(id);
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function deleteEmployee(id) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query('SELECT user_id FROM employees WHERE id = $1', [id]);
    if (rows.length === 0) {
      await client.query('ROLLBACK');
      return false;
    }
    const userId = rows[0].user_id;

    // Prefer deleting the user (will cascade if FK has ON DELETE CASCADE)
    await client.query('DELETE FROM users WHERE id = $1', [userId]);
    // Ensure employee removed even if FK is not cascading
    await client.query('DELETE FROM employees WHERE id = $1', [id]);

    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  findById,
  listAll,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
