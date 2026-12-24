import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MovieRow from "../components/MovieRow.jsx";
import { getCurrentUser, logoutUser } from "../services/api.js";
import {
  TMDB_IMAGE_BACKDROP,
  TMDB_IMAGE_W500,
  fetchActionMovies,
  fetchComedyMovies,
  fetchTopRated,
  fetchTrending,
  fetchTVShows,
  fetchUpcoming,
  isTmdbConfigured,
} from "../services/tmdbApi.js";

const ROW_CONFIG = [
  { key: "trending", title: "Trending Now", fetcher: fetchTrending },
  { key: "topRated", title: "Top Rated", fetcher: fetchTopRated },
  { key: "action", title: "Action Movies", fetcher: fetchActionMovies },
  { key: "comedy", title: "Comedy Movies", fetcher: fetchComedyMovies },
  { key: "upcoming", title: "Upcoming Movies", fetcher: fetchUpcoming },
  { key: "tvShows", title: "Popular TV Shows", fetcher: fetchTVShows },
];

function getTitle(item) {
  if (!item) return "";
  return item.title || item.name || item.original_title || item.original_name || "Untitled";
}

function truncateText(text, maxLength = 190) {
  if (!text) return "No description available.";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}

function getYear(item) {
  const date = item?.release_date || item?.first_air_date || "";
  return date ? date.slice(0, 4) : "";
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [authChecking, setAuthChecking] = useState(true);
  const [username, setUsername] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const [scrolled, setScrolled] = useState(false);
  const [moviesByRow, setMoviesByRow] = useState({});
  const [heroMovie, setHeroMovie] = useState(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [tmdbLoading, setTmdbLoading] = useState(true);
  const [tmdbError, setTmdbError] = useState("");

  const [myList, setMyList] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      try {
        const result = await getCurrentUser();
        if (!active) return;

        if (!result.ok || !result.data?.username) {
          sessionStorage.removeItem("kodflix_token");
          localStorage.removeItem("username");
          navigate("/login", { replace: true });
          return;
        }

        localStorage.setItem("username", result.data.username);
        setUsername(result.data.username);
        setAuthChecking(false);
      } catch {
        if (!active) return;
        sessionStorage.removeItem("kodflix_token");
        localStorage.removeItem("username");
        navigate("/login", { replace: true });
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 40);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!selectedItem) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSelectedItem(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItem]);

  useEffect(() => {
    if (authChecking) return undefined;

    let active = true;

    async function loadCatalog() {
      if (!isTmdbConfigured()) {
        setTmdbError(
          "TMDB API key not configured. Add your v3 key to VITE_TMDB_API_KEY in frontend/.env and restart the dev server."
        );
        setTmdbLoading(false);
        return;
      }

      setTmdbLoading(true);
      setTmdbError("");
      setHeroImgFailed(false);

      const requests = ROW_CONFIG.map((row) =>
        row.fetcher().then((items) => {
          if (!active) return items;

          setMoviesByRow((prev) => ({ ...prev, [row.key]: items }));

          if (row.key === "trending") {
            const candidates = items.filter(
              (item) => item && (item.backdrop_path || item.poster_path)
            );
            if (candidates.length > 0) {
              const randomIndex = Math.floor(Math.random() * candidates.length);
              setHeroMovie(candidates[randomIndex]);
            }
            setTmdbLoading(false);
          }

          return items;
        })
      );

      const results = await Promise.allSettled(requests);

      if (!active) return;

      const failed = results.filter((r) => r.status === "rejected");
      if (failed.length === results.length) {
        setTmdbError(
          failed[0]?.reason?.message || "Failed to load movies from TMDB."
        );
      }

      setTmdbLoading(false);
    }

    loadCatalog();

    return () => {
      active = false;
    };
  }, [authChecking]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      sessionStorage.removeItem("kodflix_token");
      localStorage.removeItem("username");
      navigate("/login", { replace: true });
    }
  }

  function toggleMyList(item) {
    if (!item) return;
    setMyList((prev) =>
      prev.includes(item.id)
        ? prev.filter((id) => id !== item.id)
        : [...prev, item.id]
    );
  }

  if (authChecking) {
    return (
      <div className="kodflix-loading-screen">
        <span className="kodflix-logo">KODFLIX</span>
        <div className="kodflix-spinner" aria-label="Verifying session" />
      </div>
    );
  }

  const heroTitle = getTitle(heroMovie);
  const heroInList = heroMovie ? myList.includes(heroMovie.id) : false;
  const heroBackdropSrc =
    heroMovie && !heroImgFailed
      ? heroMovie.backdrop_path
        ? `${TMDB_IMAGE_BACKDROP}${heroMovie.backdrop_path}`
        : heroMovie.poster_path
          ? `${TMDB_IMAGE_W500}${heroMovie.poster_path}`
          : ""
      : "";

  return (
    <div className="kodflix-page">
      <header className={`kodflix-navbar${scrolled ? " scrolled" : ""}`}>
        <div className="kodflix-navbar-inner">
          <span className="kodflix-logo">KODFLIX</span>

          <div className="kodflix-nav-actions">
            <span className="kodflix-username">{username}</span>
            <button
              type="button"
              className="kodflix-logout-btn"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <main className="kodflix-main">
        {heroMovie ? (
          <section className="kodflix-hero" aria-label="Featured title">
            {heroBackdropSrc && (
              <img
                src={heroBackdropSrc}
                alt={heroTitle}
                className="kodflix-hero-bg"
                decoding="async"
                fetchPriority="high"
                onError={() => setHeroImgFailed(true)}
              />
            )}
            <div className="kodflix-hero-vignette" />
            <div className="kodflix-hero-content">
              <h1 className="kodflix-hero-title">{heroTitle}</h1>
              <p className="kodflix-hero-overview">
                {truncateText(heroMovie.overview, 190)}
              </p>
              <div className="kodflix-hero-buttons">
                <button
                  type="button"
                  className="kodflix-btn-play"
                  onClick={() => setSelectedItem(heroMovie)}
                >
                  <span aria-hidden="true">&#9654;</span> Play
                </button>
                <button
                  type="button"
                  className="kodflix-btn-list"
                  onClick={() => toggleMyList(heroMovie)}
                >
                  <span aria-hidden="true">{heroInList ? "✓" : "+"}</span>{" "}
                  {heroInList ? "In My List" : "My List"}
                </button>
              </div>
            </div>
            <div className="kodflix-hero-fade" />
          </section>
        ) : (
          <div className="kodflix-hero-spacer" />
        )}

        <div className="kodflix-rows-container">
          {tmdbError && (
            <div className="kodflix-notice" role="alert">
              <p className="kodflix-notice-title">Unable to load TMDB catalog</p>
              <p className="kodflix-notice-text">{tmdbError}</p>
            </div>
          )}

          {tmdbLoading && !tmdbError ? (
            <div className="kodflix-rows-loading">
              <div className="kodflix-spinner" aria-label="Loading movies" />
              <p>Loading movies...</p>
            </div>
          ) : (
            ROW_CONFIG.map((row) => (
              <MovieRow
                key={row.key}
                title={row.title}
                movies={moviesByRow[row.key]}
                onSelect={setSelectedItem}
              />
            ))
          )}
        </div>
      </main>

      {selectedItem && (
        <div
          className="kodflix-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={getTitle(selectedItem)}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="kodflix-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="kodflix-modal-close"
              onClick={() => setSelectedItem(null)}
              aria-label="Close preview"
            >
              &#10005;
            </button>

            {(selectedItem.backdrop_path || selectedItem.poster_path) && (
              <div
                className="kodflix-modal-banner"
                style={{
                  backgroundImage: `url("${
                    selectedItem.backdrop_path
                      ? `${TMDB_IMAGE_BACKDROP}${selectedItem.backdrop_path}`
                      : `${TMDB_IMAGE_W500}${selectedItem.poster_path}`
                  }")`,
                }}
              >
                <div className="kodflix-modal-banner-fade" />
              </div>
            )}

            <div className="kodflix-modal-body">
              <h3 className="kodflix-modal-title">{getTitle(selectedItem)}</h3>
              <div className="kodflix-modal-meta">
                {getYear(selectedItem) && <span>{getYear(selectedItem)}</span>}
                {typeof selectedItem.vote_average === "number" &&
                  selectedItem.vote_average > 0 && (
                    <span className="kodflix-modal-rating">
                      &#9733; {selectedItem.vote_average.toFixed(1)}
                    </span>
                  )}
              </div>
              <p className="kodflix-modal-overview">
                {selectedItem.overview || "No description available."}
              </p>
              <div className="kodflix-hero-buttons">
                <button
                  type="button"
                  className="kodflix-btn-list"
                  onClick={() => toggleMyList(selectedItem)}
                >
                  <span aria-hidden="true">
                    {myList.includes(selectedItem.id) ? "✓" : "+"}
                  </span>{" "}
                  {myList.includes(selectedItem.id) ? "In My List" : "My List"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
