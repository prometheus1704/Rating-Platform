const pool = require('../config/database');

// GET /api/owner/dashboard - Store owner dashboard
const getDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Find the store owned by this user
    const storeResult = await pool.query(
      'SELECT id, name, email, address FROM stores WHERE owner_id = $1',
      [ownerId]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'No store found for this account. Contact admin.' });
    }

    const store = storeResult.rows[0];

    // Get average rating
    const avgResult = await pool.query(
      'SELECT ROUND(AVG(rating), 2) as avg_rating, COUNT(*) as total_ratings FROM ratings WHERE store_id = $1',
      [store.id]
    );

    // Get users who rated with their rating
    const ratingsResult = await pool.query(
      `SELECT
        u.id, u.name, u.email, r.rating, r.created_at, r.updated_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.updated_at DESC`,
      [store.id]
    );

    res.json({
      store: {
        ...store,
        avg_rating: avgResult.rows[0].avg_rating,
        total_ratings: parseInt(avgResult.rows[0].total_ratings),
      },
      raters: ratingsResult.rows,
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getDashboard };
