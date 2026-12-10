const connectDB = require('../server/src/config/db');
const app = require('../server/src/app');

/**
 * Vercel Serverless Function entrypoint.
 * Ensures the cached Mongoose connection is established before handling any API request.
 */
module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (err) {
    console.error('Serverless initialization error:', err);
    return res.status(500).json({
      success: false,
      message: 'Database connection error',
    });
  }
};
