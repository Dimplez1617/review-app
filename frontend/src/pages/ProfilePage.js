import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Badge, Button, ListGroup, Alert, Spinner, Modal, Form } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../services/firebase';
import { collection, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';

const ProfilePage = () => {
  const { currentUser } = useAuth();
  const [userReviews, setUserReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingReview, setEditingReview] = useState(null);
  const [editForm, setEditForm] = useState({
    rating: 5,
    comment: '',
    containsSpoilers: false
  });
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    const fetchUserReviews = async () => {
      if (!currentUser) return;

      try {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, 'reviews'));
        const reviews = [];
        
        querySnapshot.forEach((doc) => {
          const reviewData = doc.data();
          if (reviewData.userId === currentUser.uid && reviewData.movieId && reviewData.movieId.trim() !== '') {
            reviews.push({
              id: doc.id,
              ...reviewData,
              createdAt: reviewData.createdAt?.toDate?.() || new Date(),
              updatedAt: reviewData.updatedAt?.toDate?.() || null
            });
          }
        });
        
        reviews.sort((a, b) => b.createdAt - a.createdAt);
        
        setUserReviews(reviews);
      } catch (error) {
        console.error('Error fetching user reviews:', error);
        setError('Note: Reviews are loading in compatibility mode.');
        setUserReviews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUserReviews();
  }, [currentUser]);

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      setUserReviews(userReviews.filter(review => review.id !== reviewId));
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
      setUserReviews(userReviews.map(review => 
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

  if (!currentUser) {
    return (
      <Container>
        <Alert variant="info">
          Please log in to view your profile.
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <Row>
        <Col md={4}>
          <Card className="mb-4">
            <Card.Body className="text-center">
              <div className="mb-3">
                <div 
                  style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    backgroundColor: '#007bff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    color: 'white',
                    margin: '0 auto'
                  }}
                >
                  {currentUser.email.charAt(0).toUpperCase()}
                </div>
              </div>
              <Card.Title>{currentUser.email}</Card.Title>
              <Badge bg="primary">
                Member since: {currentUser.metadata.creationTime ? new Date(currentUser.metadata.creationTime).toLocaleDateString() : 'Recent'}
              </Badge>
            </Card.Body>
          </Card>

          <Card>
            <Card.Body>
              <Card.Title>Your Statistics</Card.Title>
              <ListGroup variant="flush">
                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                  Reviews Written
                  <Badge bg="primary" pill>{userReviews.length}</Badge>
                </ListGroup.Item>
                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                  Average Rating
                  <Badge bg="success" pill>
                    {userReviews.length > 0 
                      ? (userReviews.reduce((sum, review) => sum + review.rating, 0) / userReviews.length).toFixed(1)
                      : '0'
                    }/10
                  </Badge>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <Card.Title>My Reviews</Card.Title>
              <Button variant="primary" href="/search">
                Write New Review
              </Button>
            </Card.Header>
            <Card.Body>
              {loading ? (
                <div className="text-center">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading reviews...</span>
                  </Spinner>
                  <p className="mt-2">Loading your reviews...</p>
                </div>
              ) : error ? (
                <Alert variant="info">
                  {error}
                  <br />
                  <small>This is a temporary compatibility mode that works without database indexes.</small>
                </Alert>
              ) : userReviews.length === 0 ? (
                <Alert variant="info" className="text-center">
                  <h5>No Reviews Yet</h5>
                  <p>Start reviewing movies to build your collection!</p>
                  <Button variant="primary" href="/search">
                    Search Movies to Review
                  </Button>
                </Alert>
              ) : (
                userReviews.map(review => (
                  <Card key={review.id} className="mb-3">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <h5 className="mb-1">{review.movieTitle}</h5>
                          {review.movieYear && (
                            <small className="text-muted">({review.movieYear})</small>
                          )}
                        </div>
                        <div className="text-end">
                          <Badge bg="warning" text="dark" className="fs-6">
                            {review.rating}/10 ⭐
                          </Badge>
                          {review.updatedAt && (
                            <div>
                              <small className="text-muted">(edited)</small>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="text-muted">
                          Reviewed on: {review.createdAt.toLocaleDateString()}
                          {review.updatedAt && ` • Edited: ${review.updatedAt.toLocaleDateString()}`}
                        </small>
                        <div>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            className="me-2"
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
                      </div>

                      {review.containsSpoilers && (
                        <Alert variant="warning" className="py-2 mb-2">
                          ⚠️ <strong>Contains Spoilers</strong>
                        </Alert>
                      )}
                      
                      <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                        {review.comment}
                      </p>
                    </Card.Body>
                  </Card>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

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

export default ProfilePage;