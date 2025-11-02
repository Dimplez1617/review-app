import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Badge, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { buildOMDbUrl } from '../config/api';
import ReviewForm from './ReviewForm';
import ReviewsList from './ReviewsList';

const MovieDetail = ({ movie }) => {
  const [movieDetails, setMovieDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        setError('');
        
        const url = buildOMDbUrl({
          i: movie.imdbID,
          plot: 'short'
        });

        const response = await axios.get(url);
        
        if (response.data.Response === 'True') {
          setMovieDetails(response.data);
        } else {
          setError('Movie details not available');
        }
      } catch (err) {
        console.error('Error fetching movie details:', err);
        setError('Failed to load movie details');
      } finally {
        setLoading(false);
      }
    };

    if (movie && movie.imdbID) {
      fetchMovieDetails();
    }
  }, [movie]);

  const handleReviewUpdate = () => {
    // Trigger refresh of reviews list
    setRefreshKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-2">Loading movie details...</p>
      </div>
    );
  }

  if (error && !movieDetails) {
    return <Alert variant="warning">{error}</Alert>;
  }

  const displayMovie = movieDetails || movie;

  return (
    <div>
      <Card>
        <Row className="g-0">
          <Col md={4}>
            <img
              src={displayMovie.Poster !== 'N/A' ? displayMovie.Poster : 'https://via.placeholder.com/300x450/6c757d/ffffff?text=No+Poster'}
              className="img-fluid rounded-start"
              alt={displayMovie.Title}
              style={{ width: '100%', height: 'auto' }}
            />
          </Col>
          <Col md={8}>
            <Card.Body>
              <Card.Title>{displayMovie.Title} ({displayMovie.Year})</Card.Title>
              
              <div className="mb-2">
                <Badge bg="primary" className="me-2">{displayMovie.Rated || 'N/A'}</Badge>
                <Badge bg="secondary" className="me-2">{displayMovie.Runtime || 'N/A'}</Badge>
                <Badge bg="info">{displayMovie.Genre || 'N/A'}</Badge>
              </div>

              <p className="text-muted">{displayMovie.Plot || 'Plot not available.'}</p>

              <Row className="mb-2">
                <Col sm={6}>
                  <strong>Director:</strong> {displayMovie.Director || 'N/A'}
                </Col>
                <Col sm={6}>
                  <strong>Actors:</strong> {displayMovie.Actors || 'N/A'}
                </Col>
              </Row>

              <Row className="mb-2">
                <Col sm={6}>
                  <strong>Released:</strong> {displayMovie.Released || 'N/A'}
                </Col>
                <Col sm={6}>
                  <strong>Language:</strong> {displayMovie.Language || 'N/A'}
                </Col>
              </Row>

              <Row className="mb-2">
                <Col sm={6}>
                  <strong>IMDb Rating:</strong> {displayMovie.imdbRating || 'N/A'}/10
                </Col>
                <Col sm={6}>
                  <strong>Votes:</strong> {displayMovie.imdbVotes || 'N/A'}
                </Col>
              </Row>
            </Card.Body>
          </Col>
        </Row>
      </Card>

      <ReviewForm movie={displayMovie} onReviewSubmit={handleReviewUpdate} />
      <ReviewsList key={refreshKey} movieId={movie.imdbID} onReviewUpdate={handleReviewUpdate} />
    </div>
  );
};

export default MovieDetail;