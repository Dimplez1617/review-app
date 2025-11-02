const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Movie Review API Server is running!',
    endpoints: {
      health: '/api/health',
      reviews: '/api/reviews',
      reviewsByMovie: '/api/reviews/movie/:movieId',
      reviewsByUser: '/api/reviews/user/:userId'
    }
  });
});

// Routes
app.use('/api/reviews', require('./routes/reviews'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Server is healthy!',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`🎬 Movie Review Server running on port ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
});