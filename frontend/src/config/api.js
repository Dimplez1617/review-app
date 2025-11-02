// API Configuration
export const API_CONFIG = {
  // Try these options in order:
  OMDB_API_KEY: 'c8a0c4c4', // Your key without spaces
  // OMDB_API_KEY: 'demo', // Free demo key (limited usage)
  OMDB_BASE_URL: 'https://www.omdbapi.com/',
  BACKEND_BASE_URL: 'http://localhost:5000/api'
};

// Helper function to build OMDB URLs
export const buildOMDbUrl = (params) => {
  const searchParams = new URLSearchParams({
    apikey: API_CONFIG.OMDB_API_KEY,
    ...params
  });
  return `${API_CONFIG.OMDB_BASE_URL}?${searchParams.toString()}`;
};