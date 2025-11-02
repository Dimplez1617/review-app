import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const Navigation = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="professional-nav">
      <Container>
        <LinkContainer to="/">
          <Navbar.Brand className="d-flex align-items-center">
            <span className="brand-icon">🎬</span>
            <span className="brand-text ms-2">CineReview Pro</span>
          </Navbar.Brand>
        </LinkContainer>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          {currentUser && (
            <Nav className="me-auto">
              <LinkContainer to="/">
                <Nav.Link active={isActive('/')} className="nav-item-custom">
                  <i className="fas fa-home me-1"></i>
                  Home
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/search">
                <Nav.Link active={isActive('/search')} className="nav-item-custom">
                  <i className="fas fa-search me-1"></i>
                  Search Movies
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/reviews">
                <Nav.Link active={isActive('/reviews')} className="nav-item-custom">
                  <i className="fas fa-list me-1"></i>
                  Browse Reviews
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/profile">
                <Nav.Link active={isActive('/profile')} className="nav-item-custom">
                  <i className="fas fa-user me-1"></i>
                  My Profile
                </Nav.Link>
              </LinkContainer>
            </Nav>
          )}
          
          <Nav>
            {currentUser ? (
              <div className="d-flex align-items-center">
                <span className="navbar-text me-3 user-welcome">
                  <i className="fas fa-user-circle me-2"></i>
                  Welcome, <strong>{currentUser.email}</strong>
                </span>
                <Button 
                  variant="outline-light" 
                  onClick={handleLogout}
                  className="logout-btn"
                >
                  <i className="fas fa-sign-out-alt me-2"></i>
                  Logout
                </Button>
              </div>
            ) : (
              <Button 
                variant="warning" 
                onClick={handleLogin}
                className="login-btn"
              >
                <i className="fas fa-sign-in-alt me-2"></i>
                Login / Sign Up
              </Button>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;