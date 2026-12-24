import { useRef, useState } from "react";
import { TMDB_IMAGE_W342 } from "../services/tmdbApi.js";

function getDisplayTitle(item) {
  return item.title || item.name || item.original_title || item.original_name || "Untitled";
}

function getImagePath(item) {
  return item?.poster_path || item?.backdrop_path || null;
}

export default function MovieRow({ title, movies = [], onSelect }) {
  const trackRef = useRef(null);
  const [failedIds, setFailedIds] = useState({});

  const visibleMovies = movies.filter((item) => {
    if (!item || !getImagePath(item)) return false;
    const key = `${item.media_type || "item"}-${item.id}`;
    return !failedIds[key];
  });

  function handleImageError(key) {
    setFailedIds((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }

  function scrollByDirection(direction) {
    if (!trackRef.current) return;
    const distance = Math.max(trackRef.current.clientWidth * 0.8, 280);
    trackRef.current.scrollBy({
      left: direction * distance,
      behavior: "smooth",
    });
  }

  if (visibleMovies.length === 0) {
    return null;
  }

  return (
    <section className="kodflix-row" aria-label={title}>
      <h2 className="kodflix-row-title">{title}</h2>

      <div className="kodflix-row-wrapper">
        <button
          type="button"
          className="kodflix-row-arrow kodflix-row-arrow-left"
          onClick={() => scrollByDirection(-1)}
          aria-label={`Scroll ${title} left`}
        >
          &#8249;
        </button>

        <div className="kodflix-row-track" ref={trackRef}>
          {visibleMovies.map((item) => {
            const name = getDisplayTitle(item);
            const key = `${item.media_type || "item"}-${item.id}`;
            const imagePath = getImagePath(item);
            return (
              <button
                key={key}
                type="button"
                className="kodflix-poster-card"
                onClick={() => onSelect?.(item)}
                title={name}
              >
                <img
                  src={`${TMDB_IMAGE_W342}${imagePath}`}
                  alt={name}
                  className="kodflix-poster-img"
                  loading="lazy"
                  decoding="async"
                  onError={() => handleImageError(key)}
                />
                <span className="kodflix-poster-overlay">
                  <span className="kodflix-poster-name">{name}</span>
                  {typeof item.vote_average === "number" && item.vote_average > 0 && (
                    <span className="kodflix-poster-rating">
                      &#9733; {item.vote_average.toFixed(1)}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="kodflix-row-arrow kodflix-row-arrow-right"
          onClick={() => scrollByDirection(1)}
          aria-label={`Scroll ${title} right`}
        >
          &#8250;
        </button>
      </div>
    </section>
  );
}
