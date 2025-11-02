import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useAuth } from '../contexts/AuthContext';

const HomePage = () => {
  const { currentUser } = useAuth();

  return (
    <Container className="fade-in">
      {/* Hero Section */}
      <Row className="text-center mb-5 py-5">
        <Col>
          <div className="hero-section">
            <h1 className="display-4 hero-title">
              Welcome to <span className="text-navy">CineReview</span> Pro
            </h1>
            <p className="lead hero-subtitle">
              {currentUser 
                ? `Hello, ${currentUser.email}! Discover, review, and share your cinematic experiences.`
                : 'Your premier destination for movie reviews and ratings.'
              }
            </p>
            {!currentUser && (
              <div className="hero-tags mt-4">
                <span className="hero-tag me-2 px-3 py-2">🎬 10,000+ Movies</span>
                <span className="hero-tag me-2 px-3 py-2">⭐ 50,000+ Reviews</span>
                <span className="hero-tag px-3 py-2">👥 5,000+ Reviewers</span>
              </div>
            )}
          </div>
        </Col>
      </Row>

      {/* Features Grid */}
      <Row className="mb-5">
        <Col md={4} className="mb-4">
          <Card className="h-100 feature-card text-center">
            <Card.Body className="d-flex flex-column p-4">
              <div className="feature-icon mb-3">
                <i className="fas fa-search fa-3x text-navy"></i>
              </div>
              <Card.Title className="h4 text-navy">Discover Movies</Card.Title>
              <Card.Text className="flex-grow-1 text-muted">
                Explore our extensive movie database. Find your next favorite film with detailed information and community insights.
              </Card.Text>
              <LinkContainer to="/search">
                <Button variant="primary" className="mt-auto feature-btn">
                  <i className="fas fa-rocket me-2"></i>
                  Start Exploring
                </Button>
              </LinkContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-4">
          <Card className="h-100 feature-card text-center">
            <Card.Body className="d-flex flex-column p-4">
              <div className="feature-icon mb-3">
                <i className="fas fa-star fa-3x text-warning"></i>
              </div>
              <Card.Title className="h4 text-navy">Share Reviews</Card.Title>
              <Card.Text className="flex-grow-1 text-muted">
                Rate movies and share your thoughts with our community. Your reviews help others discover great cinema.
              </Card.Text>
              <LinkContainer to="/search">
                <Button variant="warning" className="mt-auto feature-btn">
                  <i className="fas fa-pen me-2"></i>
                  Write Review
                </Button>
              </LinkContainer>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-4">
          <Card className="h-100 feature-card text-center">
            <Card.Body className="d-flex flex-column p-4">
              <div className="feature-icon mb-3">
                <i className="fas fa-users fa-3x text-primary"></i>
              </div>
              <Card.Title className="h4 text-navy">Join Community</Card.Title>
              <Card.Text className="flex-grow-1 text-muted">
                Connect with fellow movie enthusiasts. Read and discuss reviews from our growing community of cinephiles.
              </Card.Text>
              <LinkContainer to="/reviews">
                <Button variant="outline-primary" className="mt-auto feature-btn">
                  <i className="fas fa-comments me-2"></i>
                  Browse Reviews
                </Button>
              </LinkContainer>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Getting Started Section */}
      <Row className="mt-5">
        <Col>
          <Card className="getting-started-card">
            <Card.Body className="p-5">
              <Card.Title className="h3 text-center text-navy mb-4">
                <i className="fas fa-play-circle me-2"></i>
                Getting Started
              </Card.Title>
              <Card.Text className="text-center text-muted mb-4">
                Welcome to our professional movie review community! Here's how to make the most of your experience:
              </Card.Text>
              
              <Row className="steps-row">
                <Col md={6} className="mb-3">
                  <div className="step-item d-flex align-items-start">
                    <div className="step-number me-3">
                      <span className="step-circle">1</span>
                    </div>
                    <div>
                      <h6 className="text-navy mb-2">Search & Discover</h6>
                      <p className="text-muted mb-0">Find movies using our powerful search and explore detailed information.</p>
                    </div>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="step-item d-flex align-items-start">
                    <div className="step-number me-3">
                      <span className="step-circle">2</span>
                    </div>
                    <div>
                      <h6 className="text-navy mb-2">Read Reviews</h6>
                      <p className="text-muted mb-0">See what the community thinks about movies before you watch them.</p>
                    </div>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="step-item d-flex align-items-start">
                    <div className="step-number me-3">
                      <span className="step-circle">3</span>
                    </div>
                    <div>
                      <h6 className="text-navy mb-2">Share Your Thoughts</h6>
                      <p className="text-muted mb-0">Write detailed reviews and rate movies to help other viewers.</p>
                    </div>
                  </div>
                </Col>
                <Col md={6} className="mb-3">
                  <div className="step-item d-flex align-items-start">
                    <div className="step-number me-3">
                      <span className="step-circle">4</span>
                    </div>
                    <div>
                      <h6 className="text-navy mb-2">Build Your Profile</h6>
                      <p className="text-muted mb-0">Track all your reviews and become a trusted voice in our community.</p>
                    </div>
                  </div>
                </Col>
              </Row>

              <div className="text-center mt-4">
                <LinkContainer to="/search">
                  <Button variant="primary" size="lg" className="me-3 action-btn">
                    <i className="fas fa-search me-2"></i>
                    Explore Movies
                  </Button>
                </LinkContainer>
                <LinkContainer to="/reviews">
                  <Button variant="outline-primary" size="lg" className="action-btn">
                    <i className="fas fa-list me-2"></i>
                    Browse Reviews
                  </Button>
                </LinkContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default HomePage;