const express = require('express');
const router = express.Router();

// Simple in-memory storage for development (replace with database later)
let reviews = [];
let nextId = 1;

// GET all reviews
router.get('/', (req, res) => {
  res.json(reviews);
});

// GET all reviews for a specific movie
router.get('/movie/:movieId', (req, res) => {
  const { movieId } = req.params;
  const movieReviews = reviews.filter(review => review.movieId === movieId);
  res.json(movieReviews);
});

// GET all reviews by a specific user
router.get('/user/:userId', (req, res) => {
  const { userId } = req.params;
  const userReviews = reviews.filter(review => review.userId === userId);
  res.json(userReviews);
});

// POST a new review
router.post('/', (req, res) => {
  const { movieId, movieTitle, movieYear, moviePoster, rating, comment, containsSpoilers, userId, userEmail } = req.body;

  // Validate required fields
  if (!movieId || !movieTitle || !rating || !userId) {
    return res.status(400).json({ error: 'Missing required fields: movieId, movieTitle, rating, userId' });
  }

  const newReview = {
    id: nextId++,
    movieId,
    movieTitle,
    movieYear: movieYear || '',
    moviePoster: moviePoster || '',
    rating: parseInt(rating),
    comment: comment || '',
    containsSpoilers: Boolean(containsSpoilers),
    userId,
    userEmail: userEmail || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  reviews.push(newReview);
  res.status(201).json({ message: 'Review created successfully', review: newReview });
});

// DELETE a review
router.delete('/:reviewId', (req, res) => {
  const { reviewId } = req.params;
  const initialLength = reviews.length;
  reviews = reviews.filter(review => review.id != reviewId);
  
  if (reviews.length < initialLength) {
    res.json({ message: 'Review deleted successfully' });
  } else {
    res.status(404).json({ error: 'Review not found' });
  }
});

module.exports = router;