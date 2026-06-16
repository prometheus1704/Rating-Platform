const bcrypt = require('bcryptjs');
const pool = require('../config/database');

// GET /api/admin/dashboard - Stats overview
const getDashboardStats = async (req, res) => {
  try {
    const [usersCount, storesCount, ratingsCount] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM users WHERE role != 'admin'"),
      pool.query('SELECT COUNT(*) FROM stores'),
      pool.query('SELECT COUNT(*) FROM ratings'),
    ]);

    res.json({
      totalUsers: parseInt(usersCount.rows[0].count),
      totalStores: parseInt(storesCount.rows[0].count),
      totalRatings: parseInt(ratingsCount.rows[0].count),
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/admin/users - List all users with filters and sorting
const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', sortOrder = 'asc' } = req.query;

    const allowedSortFields = ['name', 'email', 'address', 'role', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    let conditions = [];
    let params = [];
    let idx = 1;

    if (name) { conditions.push(`u.name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (email) { conditions.push(`u.email ILIKE $${idx++}`); params.push(`%${email}%`); }
    if (address) { conditions.push(`u.address ILIKE $${idx++}`); params.push(`%${address}%`); }
    if (role) { conditions.push(`u.role = $${idx++}`); params.push(role); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT
        u.id, u.name, u.email, u.address, u.role, u.created_at,
        s.id as store_id, s.name as store_name,
        ROUND(AVG(r.rating), 2) as store_avg_rating
      FROM users u
      LEFT JOIN stores s ON s.owner_id = u.id AND u.role = 'store_owner'
      LEFT JOIN ratings r ON r.store_id = s.id
      ${whereClause}
      GROUP BY u.id, u.name, u.email, u.address, u.role, u.created_at, s.id, s.name
      ORDER BY u.${sortField} ${order}
    `;

    const result = await pool.query(query, params);
    res.json({ users: result.rows });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/admin/users/:id - Get single user details
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT
        u.id, u.name, u.email, u.address, u.role, u.created_at,
        s.id as store_id, s.name as store_name,
        ROUND(AVG(r.rating), 2) as store_avg_rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE u.id = $1
       GROUP BY u.id, u.name, u.email, u.address, u.role, u.created_at, s.id, s.name`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/admin/users - Create user (admin or normal user)
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const allowed = ['admin', 'user', 'store_owner'];
    if (!allowed.includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be admin, user, or store_owner.' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at`,
      [name, email, hashedPassword, address, role]
    );

    res.status(201).json({ message: 'User created successfully.', user: result.rows[0] });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/admin/stores - List all stores with filters and sorting
const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', sortOrder = 'asc' } = req.query;

    const allowedSortFields = ['name', 'email', 'address', 'avg_rating', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    let conditions = [];
    let params = [];
    let idx = 1;

    if (name) { conditions.push(`s.name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (email) { conditions.push(`s.email ILIKE $${idx++}`); params.push(`%${email}%`); }
    if (address) { conditions.push(`s.address ILIKE $${idx++}`); params.push(`%${address}%`); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT
        s.id, s.name, s.email, s.address, s.created_at,
        u.name as owner_name, u.email as owner_email,
        ROUND(AVG(r.rating), 2) as avg_rating,
        COUNT(r.id) as rating_count
      FROM stores s
      LEFT JOIN users u ON u.id = s.owner_id
      LEFT JOIN ratings r ON r.store_id = s.id
      ${whereClause}
      GROUP BY s.id, s.name, s.email, s.address, s.created_at, u.name, u.email
      ORDER BY ${sortField === 'avg_rating' ? 'avg_rating' : `s.${sortField}`} ${order} NULLS LAST
    `;

    const result = await pool.query(query, params);
    res.json({ stores: result.rows });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/admin/stores - Create a new store
const createStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    const existing = await pool.query('SELECT id FROM stores WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'A store with this email already exists.' });
    }

    // If owner provided, validate they are a store_owner role
    if (owner_id) {
      const ownerCheck = await pool.query("SELECT id FROM users WHERE id = $1 AND role = 'store_owner'", [owner_id]);
      if (ownerCheck.rows.length === 0) {
        return res.status(400).json({ message: 'Owner must be a user with store_owner role.' });
      }
    }

    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id, created_at`,
      [name, email, address, owner_id || null]
    );

    res.status(201).json({ message: 'Store created successfully.', store: result.rows[0] });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/admin/store-owners - Get list of store owners for dropdown
const getStoreOwners = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email FROM users WHERE role = 'store_owner' ORDER BY name ASC"
    );
    res.json({ owners: result.rows });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  getUserById,
  createUser,
  getStores,
  createStore,
  getStoreOwners,
};
