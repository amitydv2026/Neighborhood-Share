/**
 * Express app instance used by tests — does NOT call mongoose.connect()
 * or app.listen(). The test setup (setup.js) handles the database connection
 * via mongodb-memory-server.
 */
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('../routes/authRoutes'));
app.use('/api/items', require('../routes/itemRoutes'));
app.use('/api/requests', require('../routes/requestRoutes'));

app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Internal server error' });
});

module.exports = app;
