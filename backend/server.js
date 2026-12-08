require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

// Register EventEmitter listeners once at server startup
require('./listeners/notificationListener');

const app = express();

// Middleware pipeline: cors -> requestLogger -> express.json() -> routers -> 404 -> errorHandler
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(requestLogger);
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, message: 'SwiftParcel API is healthy' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SwiftParcel backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
