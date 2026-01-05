import { useEffect, useMemo, useState } from 'react';
import type { Movie } from './types';
import MovieCard from './MovieCard';

type SortKey = 'none' | 'rating' | 'year';

const MOVIES_API_URL =
  'https://6954cf161cd5294d2c7d8aad.mockapi.io/api/v1/movies';

const MOVIES_PER_PAGE = 3;

const App: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortKey>('none');
  const [currentPage, setCurrentPage] = useState<number>(1);

  
  useEffect(() => {
    let cancelled = false;

    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(MOVIES_API_URL);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }

        const data: Movie[] = await response.json();
        if (!cancelled) {
          setMovies(data);
        }
      } catch (err) {
        if (!cancelled) {
          
          console.error(err);
          setError('Failed to load movies');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchMovies();

    return () => {
      cancelled = true;
    };
  }, []);

 
  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => {
      window.clearTimeout(handle);
    };
  }, [search]);

  
  const filteredMovies = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();

    let result = term
      ? movies.filter((movie) =>
          movie.title.toLowerCase().includes(term)
        )
      : movies;

    if (sortBy === 'rating') {
      result = [...result].sort(
        (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
      );
    } else if (sortBy === 'year') {
      result = [...result].sort(
        (a, b) => Number(b.year || 0) - Number(a.year || 0)
      );
    }

    return result;
  }, [movies, debouncedSearch, sortBy]);

  // Reset to page 1 when search or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, sortBy]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredMovies.length / MOVIES_PER_PAGE);
  const startIndex = (currentPage - 1) * MOVIES_PER_PAGE;
  const endIndex = startIndex + MOVIES_PER_PAGE;
  const paginatedMovies = filteredMovies.slice(startIndex, endIndex);
  const displayCount = Math.min(MOVIES_PER_PAGE, filteredMovies.length - startIndex);

  const showEmptyState =
    !loading && !error && movies.length > 0 && filteredMovies.length === 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <main className="mx-auto max-w-7xl px-4 py-6">
        <header className="mb-4 border-b border-gray-300 pb-4">
          <h1 className="text-5xl font-bold text-center text-gray-800">
            Movie Explorer
          </h1>
          
        </header>

        <section className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:w-64">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title..."
              className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            
          </div>

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortKey)}
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:w-56"
          >
            <option value="none">No sorting</option>
            <option value="rating">Sort by rating (desc)</option>
            <option value="year">Sort by year (desc)</option>
          </select>
        </section>

        <section className="mb-3 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <div className="text-xs text-gray-700">
            <p>
              Showing <span className="font-semibold">{displayCount}</span> of{' '}
              <span className="font-semibold">{filteredMovies.length}</span> movies
            </p>
            {filteredMovies.length > MOVIES_PER_PAGE && (
              <p className="mt-1 text-gray-600">
                Page <span className="font-semibold">{currentPage}</span> of{' '}
                <span className="font-semibold">{totalPages}</span>
              </p>
            )}
            {debouncedSearch && (
              <p className="mt-1">
                Filtered by title containing{' '}
                <span className="font-semibold">"{debouncedSearch}"</span>
              </p>
            )}
          </div>

          
        </section>

        {loading && (
          <div className="mt-6 flex min-h-[150px] items-center justify-center rounded border border-dashed border-gray-300 bg-white">
            <p className="text-sm text-gray-700">Loading movies…</p>
          </div>
        )}

        {!loading && error && (
          <div className="mt-6 flex min-h-[150px] items-center justify-center rounded border border-red-300 bg-red-50">
            <p className="text-sm font-medium text-red-700">{error}</p>
          </div>
        )}

        {showEmptyState && (
          <div className="mt-6 flex min-h-[150px] items-center justify-center rounded border border-gray-300 bg-white">
            <p className="text-sm text-gray-700">No movies found</p>
          </div>
        )}

        {!loading && !error && filteredMovies.length > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {paginatedMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </main>
      {filteredMovies.length > MOVIES_PER_PAGE && (
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="rounded bg-blue-500 px-5 py-1 text-lg font-medium text-white disabled:bg-gray-400 hover:enabled:bg-blue-600"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="rounded bg-blue-500 px-5 py-1 text-lg font-medium text-white disabled:bg-gray-400 hover:enabled:bg-blue-600"
              >
                Next
              </button>
            </div>
          )}
    </div>
  );
};

export default App;


