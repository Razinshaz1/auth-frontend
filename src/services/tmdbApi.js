const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;

export const TMDB_IMAGE_BACKDROP = "https://image.tmdb.org/t/p/w1280";
export const TMDB_IMAGE_W342 = "https://image.tmdb.org/t/p/w342";
export const TMDB_IMAGE_W500 = "https://image.tmdb.org/t/p/w500";

export function isTmdbConfigured() {
  return Boolean(TMDB_API_KEY && TMDB_API_KEY !== "YOUR_TMDB_V3_API_KEY");
}

async function fetchTMDB(endpoint) {
  if (!isTmdbConfigured()) {
    throw new Error(
      "TMDB API key is missing. Add your key to VITE_TMDB_API_KEY in frontend/.env and restart the dev server."
    );
  }

  const separator = endpoint.includes("?") ? "&" : "?";
  const url = `${TMDB_BASE_URL}${endpoint}${separator}api_key=${encodeURIComponent(
    TMDB_API_KEY
  )}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status})`);
  }

  const data = await response.json();
  return Array.isArray(data.results) ? data.results : [];
}

export function fetchTrending() {
  return fetchTMDB("/trending/all/week");
}

export function fetchTopRated() {
  return fetchTMDB("/movie/top_rated");
}

export function fetchActionMovies() {
  return fetchTMDB("/discover/movie?with_genres=28");
}

export function fetchComedyMovies() {
  return fetchTMDB("/discover/movie?with_genres=35");
}

export function fetchUpcoming() {
  return fetchTMDB("/movie/upcoming");
}

export function fetchTVShows() {
  return fetchTMDB("/tv/popular");
}
