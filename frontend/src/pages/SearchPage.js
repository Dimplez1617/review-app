import React, { useState } from 'react';
import { Container, Modal } from 'react-bootstrap';
import MovieSearch from '../components/MovieSearch';
import MovieDetail from '../components/MovieDetail';

const SearchPage = () => {
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleMovieSelect = (movie) => {
    setSelectedMovie(movie);
    setShowModal(true);
  };

  return (
    <Container>
      <h2 className="mb-4">Search Movies</h2>
      <MovieSearch onMovieSelect={handleMovieSelect} />
      
      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" scrollable>
        <Modal.Header closeButton>
          <Modal.Title>Movie Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedMovie && <MovieDetail movie={selectedMovie} />}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default SearchPage;