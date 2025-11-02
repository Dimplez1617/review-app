const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

// Initialize Firebase Admin (you'll need to set up Firebase project first)
const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

// Get all movies
router.get('/', async (req, res) => {
  try {
    const moviesSnapshot = await db.collection('movies').get();
    const movies = [];
    moviesSnapshot.forEach(doc => {
      movies.push({ id: doc.id, ...doc.data() });
    });
    res.json(movies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get movie by ID
router.get('/:id', async (req, res) => {
  try {
    const movieDoc = await db.collection('movies').doc(req.params.id).get();
    if (!movieDoc.exists) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ id: movieDoc.id, ...movieDoc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search movies from external API (using TMDB as example)
router.get('/search/:query', async (req, res) => {
  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/search/movie?api_key=YOUR_TMDB_API_KEY&query=${req.params.query}`
    );
    const data = await response.json();
    res.json(data.results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;