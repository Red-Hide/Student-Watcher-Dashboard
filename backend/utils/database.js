// Database utility functions for common operations
const mysql = require('mysql2/promise');

// Create connection pool
function createPool(config) {
  return mysql.createPool({
    host: config.host || 'localhost',
    user: config.user || 'root',
    password: config.password || '',
    database: config.database || 'student_watcher',
    waitForConnections: true,
    connectionLimit: config.connectionLimit || 10,
    queueLimit: 0
  });
}

// Helper function for error handling in queries
async function executeQuery(pool, query, params = []) {
  try {
    const [results] = await pool.query(query, params);
    return {
      success: true,
      data: results
    };
  } catch (error) {
    console.error('Database query error:', error);
    return {
      success: false,
      error: error.message,
      code: error.code
    };
  }
}

// Get single record
async function getOne(pool, table, condition) {
  const keys = Object.keys(condition);
  const whereClause = keys.map(key => `${key} = ?`).join(' AND ');
  const values = Object.values(condition);

  const query = `SELECT * FROM ${table} WHERE ${whereClause} LIMIT 1`;
  const result = await executeQuery(pool, query, values);

  return result.success && result.data.length > 0 ? result.data[0] : null;
}

// Get all records
async function getAll(pool, table, orderBy = null) {
  let query = `SELECT * FROM ${table}`;
  if (orderBy) {
    query += ` ORDER BY ${orderBy}`;
  }
  const result = await executeQuery(pool, query);
  return result.success ? result.data : [];
}

// Insert record
async function insert(pool, table, data) {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const placeholders = keys.map(() => '?').join(',');

  const query = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${placeholders})`;
  const result = await executeQuery(pool, query, values);

  return result.success ? result.data.insertId : null;
}

// Update record
async function update(pool, table, data, condition) {
  const dataKeys = Object.keys(data);
  const dataValues = Object.values(data);
  const conditionKeys = Object.keys(condition);
  const conditionValues = Object.values(condition);

  const setClause = dataKeys.map(key => `${key} = ?`).join(',');
  const whereClause = conditionKeys.map(key => `${key} = ?`).join(' AND ');

  const query = `UPDATE ${table} SET ${setClause} WHERE ${whereClause}`;
  const allValues = [...dataValues, ...conditionValues];

  const result = await executeQuery(pool, query, allValues);
  return result.success;
}

// Delete record
async function deleteRecord(pool, table, condition) {
  const keys = Object.keys(condition);
  const whereClause = keys.map(key => `${key} = ?`).join(' AND ');
  const values = Object.values(condition);

  const query = `DELETE FROM ${table} WHERE ${whereClause}`;
  const result = await executeQuery(pool, query, values);

  return result.success;
}

// Get paginated results
async function getPaginated(pool, table, page = 1, limit = 10, orderBy = null) {
  const offset = (page - 1) * limit;

  // Get total count
  const countQuery = `SELECT COUNT(*) as count FROM ${table}`;
  const countResult = await executeQuery(pool, countQuery);
  const total = countResult.success ? countResult.data[0].count : 0;

  // Get paginated results
  let query = `SELECT * FROM ${table}`;
  if (orderBy) {
    query += ` ORDER BY ${orderBy}`;
  }
  query += ` LIMIT ? OFFSET ?`;

  const result = await executeQuery(pool, query, [limit, offset]);

  return {
    success: result.success,
    data: result.success ? result.data : [],
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
}

module.exports = {
  createPool,
  executeQuery,
  getOne,
  getAll,
  insert,
  update,
  deleteRecord,
  getPaginated
};

