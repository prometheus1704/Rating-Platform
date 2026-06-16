const pool = require('../config/database');

// GET /api/stores - Public: all stores with ratings (for normal users)
const getStores = async (req, res) => {
  try {
    const { name, address, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const userId = req.user ? req.user.id : null;

    const allowedSortFields = ['name', 'address', 'avg_rating'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    let conditions = [];
    let params = [];
    let idx = 1;

    if (name) { conditions.push(`s.name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (address) { conditions.push(`s.address ILIKE $${idx++}`); params.push(`%${address}%`); }

    if (userId) { params.push(userId); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const query = `
      SELECT
        s.id, s.name, s.address, s.email,
        ROUND(AVG(r.rating), 2) as avg_rating,
        COUNT(r.id) as rating_count
        ${userId ? `, ur.rating as user_rating` : ''}
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      ${userId ? `LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $${params.length}` : ''}
      ${whereClause}
      GROUP BY s.id, s.name, s.address, s.email
        ${userId ? `, ur.rating` : ''}
      ORDER BY ${sortField === 'avg_rating' ? 'avg_rating' : `s.${sortField}`} ${order} NULLS LAST
    `;

    const result = await pool.query(query, params);
    res.json({ stores: result.rows });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/stores/:id/ratings - Submit or update a rating
const submitRating = async (req, res) => {
  try {
    const { id: storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Verify store exists
    const storeCheck = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (storeCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    // Upsert: insert or update existing rating
    const result = await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id)
       DO UPDATE SET rating = $3, updated_at = NOW()
       RETURNING *`,
      [userId, storeId, rating]
    );

    res.json({ message: 'Rating submitted successfully.', rating: result.rows[0] });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getStores, submitRating };
