const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Listify API server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start Listify server:', err.message);
    process.exit(1);
  }
}

startServer();
