require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { runAllChecks } = require('./services/healthChecker');

const monitorRoutes = require('./routes/monitorRoutes');
const incidentRoutes = require('./routes/incidentRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'UptimePulse Backend' });
});

// API Routes
app.use('/api/monitors', monitorRoutes);
app.use('/api/incidents', incidentRoutes);

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    // Run health checks every 60 seconds
    setInterval(() => {
      runAllChecks().catch((err) => console.error('Scheduled check error:', err.message));
    }, 60 * 1000);
  });
});
