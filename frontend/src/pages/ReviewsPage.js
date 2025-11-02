import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Badge, Alert, Spinner, Form, Button, Modal } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/firebase';
import { collection, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';

const ReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [editingReview, setEditingReview] = useState(null);
  const [editForm, setEditForm] = useState({
    rating: 5,
    comment: '',
    containsSpoilers: false
  });
  const [editLoading, setEditLoading] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchAllReviews = async () => {
      try {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, 'reviews'));
        const reviewsData = [];
        
        querySnapshot.forEach((doc) => {
          const reviewData = doc.data();
          if (reviewData.movieId && reviewData.movieId.trim() !== '' && reviewData.movieTitle) {
            reviewsData.push({
              id: doc.id,
              ...reviewData,
              createdAt: reviewData.createdAt?.toDate?.() || new Date(),
              updatedAt: reviewData.updatedAt?.toDate?.() || null
            });
          }
        });
        
        reviewsData.sort((a, b) => b.createdAt - a.createdAt);
        setReviews(reviewsData);
      } catch (error) {
        console.error('Error fetching reviews:', error);
        setError('Failed to load reviews. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllReviews();
  }, []);

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      setReviews(reviews.filter(review => review.id !== reviewId));
    } catch (error) {
      console.error('Error deleting review:', error);
      setError('Failed to delete review');
    }
  };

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
          ? { ...review, ...editForm, updatedAt: new Date() }
          : review
      ));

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

  // Filter reviews based on selection
  const filteredReviews = reviews.filter(review => {
    if (filter === 'my') {
      return review.userId === currentUser?.uid;
    } else if (filter === 'others') {
      return review.userId !== currentUser?.uid;
    }
    return true;
  });

  // Sort reviews
  const sortedReviews = [...filteredReviews].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return b.createdAt - a.createdAt;
      case 'oldest':
        return a.createdAt - b.createdAt;
      case 'highest':
        return b.rating - a.rating;
      case 'lowest':
        return a.rating - b.rating;
      default:
        return b.createdAt - a.createdAt;
    }
  });

  if (loading) {
    return (
      <Container>
        <div className="text-center my-5">
          <Spinner animation="border" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading reviews...</span>
          </Spinner>
          <p className="mt-3">Loading community reviews...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Community Reviews</h2>
          <p className="text-muted mb-0">
            {sortedReviews.length} review{sortedReviews.length !== 1 ? 's' : ''} found
            {filter !== 'all' && ` (${filter} reviews)`}
          </p>
        </div>
        
        <div className="d-flex gap-2">
          <Form.Select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="all">All Reviews</option>
            <option value="my">My Reviews</option>
            <option value="others">Others' Reviews</option>
          </Form.Select>
          
          <Form.Select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Rated</option>
            <option value="lowest">Lowest Rated</option>
          </Form.Select>
        </div>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      {sortedReviews.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-5">
            <h5>No Reviews Found</h5>
            <p className="text-muted mb-4">
              {filter === 'my' 
                ? "You haven't written any reviews yet. Start by searching for movies and sharing your thoughts!"
                : filter === 'others'
                ? "No other users have written reviews yet. Be the first to share your thoughts!"
                : "No reviews in the community yet. Be the first to write a review!"
              }
            </p>
            {filter === 'my' || filter === 'all' ? (
              <Button variant="primary" href="/search">
                Search Movies to Review
              </Button>
            ) : null}
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {sortedReviews.map((review) => (
            <Col key={review.id} lg={6} className="mb-4">
              <Card className="h-100 shadow-sm">
                <Card.Body className="d-flex flex-column">
                  {/* Movie Header */}
                  <div className="d-flex align-items-start mb-3">
                    {review.moviePoster && review.moviePoster !== 'N/A' ? (
                      <img 
                        src={review.moviePoster} 
                        alt={review.movieTitle}
                        style={{ 
                          width: '60px', 
                          height: '90px', 
                          objectFit: 'cover',
                          borderRadius: '4px',
                          marginRight: '12px'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : null}
                    
                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h6 className="mb-1">{review.movieTitle}</h6>
                          {review.movieYear && (
                            <small className="text-muted">({review.movieYear})</small>
                          )}
                        </div>
                        <Badge bg="warning" text="dark" className="fs-6">
                          {review.rating}/10 ⭐
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Review Content */}
                  <div className="flex-grow-1">
                    {review.containsSpoilers && (
                      <Alert variant="warning" className="py-2 mb-2">
                        ⚠️ <strong>Contains Spoilers</strong>
                      </Alert>
                    )}
                    
                    <p className="mb-3" style={{ whiteSpace: 'pre-wrap' }}>
                      {review.comment}
                    </p>
                  </div>

                  {/* Review Footer */}
                  <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">
                    <div>
                      <small className="text-muted">
                        By: <strong>{review.userEmail}</strong>
                        {review.userId === currentUser?.uid && (
                          <Badge bg="primary" className="ms-2">Your Review</Badge>
                        )}
                      </small>
                      <br />
                      <small className="text-muted">
                        {review.createdAt.toLocaleDateString()} at {review.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {review.updatedAt && (
                          <span className="ms-1">• Edited</span>
                        )}
                      </small>
                    </div>
                    
                    {review.userId === currentUser?.uid && (
                      <div>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          className="me-1"
                          onClick={() => handleEditClick(review)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDeleteReview(review.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Statistics Card */}
      {reviews.length > 0 && (
        <Card className="mt-4">
          <Card.Body>
            <Card.Title>Community Statistics</Card.Title>
            <Row>
              <Col md={3} className="text-center">
                <h4 className="text-primary mb-1">{reviews.length}</h4>
                <small className="text-muted">Total Reviews</small>
              </Col>
              <Col md={3} className="text-center">
                <h4 className="text-success mb-1">
                  {reviews.length > 0 
                    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
                    : '0'
                  }
                </h4>
                <small className="text-muted">Average Rating</small>
              </Col>
              <Col md={3} className="text-center">
                <h4 className="text-info mb-1">
                  {new Set(reviews.map(review => review.userId)).size}
                </h4>
                <small className="text-muted">Active Reviewers</small>
              </Col>
              <Col md={3} className="text-center">
                <h4 className="text-warning mb-1">
                  {new Set(reviews.map(review => review.movieId)).size}
                </h4>
                <small className="text-muted">Movies Reviewed</small>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Edit Review Modal */}
      <Modal show={!!editingReview} onHide={handleCloseEdit} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Your Review</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            {editingReview && (
              <div className="mb-3">
                <h6>{editingReview.movieTitle} ({editingReview.movieYear})</h6>
              </div>
            )}
            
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
    </Container>
  );
};

export default ReviewsPage;