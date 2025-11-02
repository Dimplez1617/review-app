import React, { useState } from 'react';
import { Form, Button, Row, Col, Alert, Card } from 'react-bootstrap';
import axios from 'axios';
import { buildOMDbUrl } from '../config/api';

const MovieSearch = ({ onMovieSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchMovies = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setError('Please enter a movie title to search');
      return;
    }

    setLoading(true);
    setError('');
    setMovies([]);

    try {
      const url = buildOMDbUrl({
        s: searchTerm.trim(),
        type: 'movie'
      });

      const response = await axios.get(url);
      
      if (response.data.Response === 'True') {
        setMovies(response.data.Search || []);
        if (response.data.Search.length === 0) {
          setError('No movies found. Try a different search term.');
        }
      } else {
        setError(response.data.Error || 'No movies found. Please try again.');
      }
    } catch (err) {
      console.error('Search error:', err);
      if (err.response?.status === 401) {
        setError('API key error. Please check your OMDb API key configuration.');
      } else if (err.response?.status === 429) {
        setError('Too many requests. Please wait a moment and try again.');
      } else {
        setError('Failed to search movies. Please check your internet connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const popularMovies = [
    {
      imdbID: 'tt1375666',
      Title: 'Inception',
      Year: '2010',
      Poster: 'https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg',
      Type: 'movie'
    },
    {
      imdbID: 'tt0816692',
      Title: 'Interstellar',
      Year: '2014',
      Poster: 'https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFmMjktY2FiMmZkNWIyODZiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg',
      Type: 'movie'
    },
    {
      imdbID: 'tt0111161',
      Title: 'The Shawshank Redemption',
      Year: '1994',
      Poster: 'https://m.media-amazon.com/images/M/MV5BNDE3ODcxYzMtY2YzZC00NmNlLWJiNDMtZDViZWM2MzIxZDYwXkEyXkFqcGdeQXVyNjAwNDUxODI@._V1_SX300.jpg',
      Type: 'movie'
    },
    {
      imdbID: 'tt0068646',
      Title: 'The Godfather',
      Year: '1972',
      Poster: 'https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg',
      Type: 'movie'
    }
  ];

  const useDemoData = () => {
    setMovies(popularMovies);
    setError('Using demo data. Your API key may need configuration.');
  };

  return (
    <div>
      <Card className="p-4 mb-4">
        <Form onSubmit={searchMovies}>
          <Row>
            <Col md={8}>
              <Form.Control
                type="text"
                placeholder="Search for movies (e.g., Avengers, Titanic, Inception)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                required
                size="lg"
              />
            </Col>
            <Col md={4}>
              <Button 
                variant="primary" 
                type="submit" 
                disabled={loading} 
                className="w-100"
                size="lg"
              >
                {loading ? 'Searching...' : '🔍 Search Movies'}
              </Button>
            </Col>
          </Row>
        </Form>

        <div className="text-center mt-3">
          <Button 
            variant="outline-secondary" 
            onClick={useDemoData}
            size="sm"
          >
            Use Demo Movies for Testing
          </Button>
        </div>
      </Card>

      {error && (
        <Alert variant="warning" className="mb-4">
          <strong>Note:</strong> {error}
        </Alert>
      )}

      {movies.length > 0 && (
        <div>
          <h4 className="mb-4">Search Results ({movies.length} movies found)</h4>
          <Row>
            {movies.map(movie => (
              <Col key={movie.imdbID} xl={3} lg={4} md={6} className="mb-4">
                <Card 
                  className="h-100 shadow-sm movie-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                  onClick={() => onMovieSelect(movie)}
                >
                  <Card.Img 
                    variant="top"
                    src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450/6c757d/ffffff?text=No+Poster'}
                    style={{ height: '400px', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x450/6c757d/ffffff?text=No+Image';
                    }}
                  />
                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="h6">{movie.Title}</Card.Title>
                    <Card.Text className="text-muted mt-auto">
                      {movie.Year} • {movie.Type}
                    </Card.Text>
                    <Button variant="outline-primary" size="sm">
                      View Details & Reviews
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {loading && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Searching for "{searchTerm}"...</p>
        </div>
      )}

      {!loading && movies.length === 0 && searchTerm && !error && (
        <Alert variant="info" className="text-center">
          <h5>No movies found for "{searchTerm}"</h5>
          <p className="mb-0">Try searching for popular movies like: Avengers, Titanic, Star Wars, etc.</p>
        </Alert>
      )}

      {!loading && movies.length === 0 && !searchTerm && (
        <div className="text-center text-muted">
          <h5>Search for your favorite movies</h5>
          <p>Try: Avengers, Titanic, The Dark Knight, Inception, or any movie title</p>
        </div>
      )}
    </div>
  );
};

export default MovieSearch;