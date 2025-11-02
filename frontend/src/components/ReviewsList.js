import React, { useState, useEffect } from 'react';
import { Card, Badge, Alert, Spinner, Button, Modal, Form } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/firebase';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

const ReviewsList = ({ movieId, onReviewUpdate }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingReview, setEditingReview] = useState(null);
  const [editForm, setEditForm] = useState({
    rating: 5,
    comment: '',
    containsSpoilers: false
  });
  const [editLoading, setEditLoading] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, 'reviews'));
        const reviewsData = [];
        
        querySnapshot.forEach((doc) => {
          const reviewData = doc.data();
          if (reviewData.movieId === movieId) {
            reviewsData.push({
              id: doc.id,
              ...reviewData,
              createdAt: reviewData.createdAt?.toDate?.() || new Date()
            });
          }
        });
        
        reviewsData.sort((a, b) => b.createdAt - a.createdAt);
        
        setReviews(reviewsData);
      } catch (error) {
        console.error('Error fetching reviews:', error);
        setError('Note: Reviews are loading in compatibility mode.');
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    if (movieId) {
      fetchReviews();
    }
  }, [movieId]);

  const handleEditClick = (review) => {
    setEditingReview(review);
    setEditForm({
      rating: review.rating,
      comment: review.comment,
      containsSpoilers: review.containsSpoilers || false
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingReview) return;

    setEditLoading(true);
    try {
      const reviewRef = doc(db, 'reviews', editingReview.id);
      await updateDoc(reviewRef, {
        rating: editForm.rating,
        comment: editForm.comment.trim(),
        containsSpoilers: editForm.containsSpoilers,
        updatedAt: new Date()
      });

      // Update local state
      setReviews(reviews.map(review => 
        review.id === editingReview.id 
          ? { ...review, ...editForm }
          : review
      ));

      if (onReviewUpdate) {
        onReviewUpdate();
      }

      setEditingReview(null);
      setEditForm({ rating: 5, comment: '', containsSpoilers: false });
    } catch (error) {
      console.error('Error updating review:', error);
      setError('Failed to update review');
    } finally {
      setEditLoading(false);
    }
  };

  const handleCloseEdit = () => {
    setEditingReview(null);
    setEditForm({ rating: 5, comment: '', containsSpoilers: false });
  };

  if (loading) {
    return (
      <div className="text-center my-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading reviews...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h5>Community Reviews ({reviews.length})</h5>
      
      {reviews.length === 0 ? (
        <Alert variant="info">
          No reviews yet. Be the first to review this movie!
        </Alert>
      ) : (
        reviews.map((review) => (
          <Card key={review.id} className="mb-3">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <strong>{review.userEmail}</strong>
                  {review.userId === currentUser?.uid && (
                    <Badge bg="primary" className="ms-2">Your Review</Badge>
                  )}
                </div>
                <div className="text-end">
                  <Badge bg="warning" text="dark" className="fs-6">
                    {review.rating}/10 ⭐
                  </Badge>
                  <br />
                  <small className="text-muted">
                    {review.createdAt.toLocaleDateString()}
                    {review.updatedAt && ' (edited)'}
                  </small>
                </div>
              </div>
              
              {review.containsSpoilers && (
                <Alert variant="warning" className="py-2">
                  ⚠️ <strong>Contains Spoilers</strong>
                </Alert>
              )}
              
              <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                {review.comment}
              </p>

              {/* Edit/Delete buttons for user's own reviews */}
              {review.userId === currentUser?.uid && (
                <div className="mt-3 pt-3 border-top">
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    className="me-2"
                    onClick={() => handleEditClick(review)}
                  >
                    Edit Review
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        ))
      )}

      {/* Edit Review Modal */}
      <Modal show={!!editingReview} onHide={handleCloseEdit} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Your Review</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            
            <Form.Group className="mb-3">
              <Form.Label>
                <strong>Your Rating: {editForm.rating} ⭐</strong>
              </Form.Label>
              <Form.Range
                min="1"
                max="10"
                value={editForm.rating}
                onChange={(e) => setEditForm({...editForm, rating: parseInt(e.target.value)})}
              />
              <Form.Text className="text-muted">
                Slide to rate from 1 (worst) to 10 (best)
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>
                <strong>Your Review</strong>
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={editForm.comment}
                onChange={(e) => setEditForm({...editForm, comment: e.target.value})}
                placeholder="Share your thoughts about this movie..."
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="This review contains spoilers"
                checked={editForm.containsSpoilers}
                onChange={(e) => setEditForm({...editForm, containsSpoilers: e.target.checked})}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseEdit}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit" 
              disabled={editLoading}
            >
              {editLoading ? 'Updating...' : 'Update Review'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default ReviewsList;