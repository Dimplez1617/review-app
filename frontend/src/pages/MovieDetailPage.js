import React from 'react';
import { Container, Alert } from 'react-bootstrap';
import { useParams } from 'react-router-dom';

const MovieDetailPage = () => {
  const { id } = useParams();

  return (
    <Container>
      <Alert variant="info">
        Movie detail page for ID: {id}
        <br />
        This page would show detailed information for a specific movie.
      </Alert>
    </Container>
  );
};

export default MovieDetailPage;