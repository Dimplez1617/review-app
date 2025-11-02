import React, { useState } from 'react';
import { Form, Button, Card, Row, Col, Alert } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/firebase';
import { collection, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';

const ReviewForm = ({ movie }) => {
  const [review, setReview] = useState({
    rating: 5,
    comment: '',
    containsSpoilers: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { currentUser } = useAuth();

  const hasUserReviewed = async (movieId, userId) => {
    try {
      const querySnapshot = await getDocs(collection(db, 'reviews'));
      let hasReviewed = false;
      
      querySnapshot.forEach((doc) => {
        const reviewData = doc.data();
        if (reviewData.movieId === movieId && reviewData.userId === userId) {
          hasReviewed = true;
        }
      });
      
      return hasReviewed;
    } catch (error) {
      console.error('Error checking existing review:', error);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      setError('Please log in to submit a review');
      return;
    }

    if (!review.comment.trim()) {
      setError('Please write a review comment');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const alreadyReviewed = await hasUserReviewed(movie.imdbID, currentUser.uid);
      if (alreadyReviewed) {
        setError('You have already reviewed this movie. You can update your existing review from your profile.');
        setLoading(false);
        return;
      }

      const reviewData = {
        movieId: movie.imdbID,
        movieTitle: movie.Title,
        movieYear: movie.Year,
        moviePoster: movie.Poster,
        rating: review.rating,
        comment: review.comment.trim(),
        containsSpoilers: review.containsSpoilers,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'reviews'), reviewData);
      
      setSuccess('Review submitted successfully!');
      setReview({
        rating: 5,
        comment: '',
        containsSpoilers: false
      });

      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (error) {
      console.error('Error submitting review:', error);
      setError('Failed to submit review: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <Card className="mt-4">
        <Card.Body className="text-center">
          <Card.Title>Want to Review This Movie?</Card.Title>
          <Card.Text>Please log in to share your thoughts and rate this movie.</Card.Text>
          <Button variant="primary">Log In to Review</Button>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="mt-4">
      <Card.Body>
        <Card.Title>Write Your Review</Card.Title>
        <Card.Text className="text-muted">
          Share your thoughts about "{movie.Title}"
        </Card.Text>
        
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <strong>Your Rating: {review.rating} ⭐</strong>
                </Form.Label>
                <Form.Range
                  min="1"
                  max="10"
                  value={review.rating}
                  onChange={(e) => setReview({...review, rating: parseInt(e.target.value)})}
                />
                <Form.Text className="text-muted">
                  Slide to rate from 1 (worst) to 10 (best)
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3">
            <Form.Label>
              <strong>Your Review</strong>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={review.comment}
              onChange={(e) => setReview({...review, comment: e.target.value})}
              placeholder="What did you think of this movie? Share your thoughts on the story, acting, direction..."
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="This review contains spoilers"
              checked={review.containsSpoilers}
              onChange={(e) => setReview({...review, containsSpoilers: e.target.checked})}
            />
          </Form.Group>

          <Button 
            variant="primary" 
            type="submit" 
            disabled={loading}
            className="w-100"
          >
            {loading ? 'Submitting Review...' : 'Submit Review'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default ReviewForm;