import { useEffect, useState } from "react";
import "./App.css";

const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

function App() {
  const [movies, setMovies] = useState([]);
  const [pageMovies, setPageMovies] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [apiPage, setApiPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [sortType, setSortType] = useState("default");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function getUrl(pageNumber, searchValue, sortValue) {
    const trimmedSearch = searchValue.trim();

    if (trimmedSearch !== "") {
      return `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(
        trimmedSearch
      )}&page=${pageNumber}`;
    }

    if (sortValue === "release.desc") {
      return `${BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=primary_release_date.desc&page=${pageNumber}`;
    }

    if (sortValue === "release.asc") {
      return `${BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=primary_release_date.asc&page=${pageNumber}`;
    }

    if (sortValue === "rating.desc") {
      return `${BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=vote_average.desc&vote_count.gte=50&page=${pageNumber}`;
    }

    if (sortValue === "rating.asc") {
      return `${BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=vote_average.asc&vote_count.gte=50&page=${pageNumber}`;
    }

    return `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${pageNumber}`;
  }

  function sortMovies(movieList, sortValue) {
    const copied = [...movieList];

    if (sortValue === "release.desc") {
      copied.sort((a, b) => {
        return new Date(b.release_date || 0) - new Date(a.release_date || 0);
      });
    } else if (sortValue === "release.asc") {
      copied.sort((a, b) => {
        return new Date(a.release_date || 0) - new Date(b.release_date || 0);
      });
    } else if (sortValue === "rating.desc") {
      copied.sort((a, b) => {
        return (b.vote_average || 0) - (a.vote_average || 0);
      });
    } else if (sortValue === "rating.asc") {
      copied.sort((a, b) => {
        return (a.vote_average || 0) - (b.vote_average || 0);
      });
    }

    return copied;
  }

  async function fetchMovies(pageNumber, searchValue, sortValue) {
    if (!API_KEY) {
      setMessage("Please add your TMDB API key in the .env file.");
      setMovies([]);
      setPageMovies([]);
      setTotalPages(1);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const url = getUrl(pageNumber, searchValue, sortValue);
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch movies");
      }

      const data = await response.json();
      let results = data.results || [];

      if (searchValue.trim() !== "") {
        results = sortMovies(results, sortValue);
      }

      setMovies(results);
      setPageMovies(results);
      setApiPage(pageNumber);
      setTotalPages(data.total_pages || 1);

      if (results.length === 0) {
        setMessage("No movies found.");
      }
    } catch (error) {
      setMovies([]);
      setPageMovies([]);
      setTotalPages(1);
      setMessage("Unable to load movies. Check your API key or internet connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMovies(1, "", "default");
  }, []);

  function handleSearchChange(event) {
    const value = event.target.value;
    setSearchText(value);
    setCurrentPage(1);
    fetchMovies(1, value, sortType);
  }

  function handleSortChange(event) {
    const value = event.target.value;
    setSortType(value);
    setCurrentPage(1);
    fetchMovies(1, searchText, value);
  }

  function handlePrevious() {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      fetchMovies(newPage, searchText, sortType);
    }
  }

  function handleNext() {
    if (currentPage < totalPages) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      fetchMovies(newPage, searchText, sortType);
    }
  }

  return (
    <div className="app">
      <header className="top-header">
        <h1>Movie Explorer</h1>
      </header>

      <section className="controls-bar">
        <input
          type="text"
          placeholder="Search for a movie..."
          value={searchText}
          onChange={handleSearchChange}
        />

        <select value={sortType} onChange={handleSortChange}>
          <option value="default">Sort By</option>
          <option value="release.desc">Release Date (Newest)</option>
          <option value="release.asc">Release Date (Oldest)</option>
          <option value="rating.desc">Average Rating (Highest)</option>
          <option value="rating.asc">Average Rating (Lowest)</option>
        </select>
      </section>

      <main className="main-content">
        {loading && <p className="status-message">Loading...</p>}
        {!loading && message && <p className="status-message">{message}</p>}

        <div className="movie-grid">
          {pageMovies.map((movie) => {
            const title = movie.title || "Untitled";
            const releaseDate = movie.release_date || "N/A";
            const rating =
              typeof movie.vote_average === "number"
                ? movie.vote_average.toFixed(3)
                : "N/A";

            return (
              <div className="movie-card" key={movie.id}>
                {movie.poster_path ? (
                  <img
                    className="movie-poster"
                    src={`${IMAGE_BASE_URL}${movie.poster_path}`}
                    alt={title}
                  />
                ) : (
                  <div className="no-image">No Image</div>
                )}

                <h2 className="movie-title">{title}</h2>
                <p className="movie-info">Release Date: {releaseDate}</p>
                <p className="movie-info">Rating: {rating}</p>
              </div>
            );
          })}
        </div>

        <div className="pagination">
          <button onClick={handlePrevious} disabled={currentPage <= 1}>
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button onClick={handleNext} disabled={currentPage >= totalPages}>
            Next
          </button>
        </div>

        <footer className="footer-note">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </footer>
      </main>
    </div>
  );
}

export default App;