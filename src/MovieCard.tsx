import type { Movie } from './types';

type MovieCardProps = {
  movie: Movie;
};

const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  const hasPoster = movie.poster && movie.poster.trim().length > 0;

  return (
    <article className="flex flex-col overflow-hidden rounded border border-gray-300 shadow-lg bg-white">
      {hasPoster ? (
        <img
          src={movie.poster}
          alt={movie.title}
          className="h-56 w-full object-cover"
        />
      ) : (
        <div className="flex h-56 w-full items-center justify-center bg-gray-200 text-sm text-gray-600">
          No poster available
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-3">
        <h2 className="text-xl text-center font-bold text-gray-800 underline">
          {movie.title}
        </h2>
        <div className="flex flex-1 items-center justify-between gap-2 text-md text-gray-700">
          <div className="flex-1 text-center">
            <span className="font-medium ">Year:</span> <span className='text-red-500 font-bold'>{movie.year || 'N/A'}</span>
          </div>
          <div className="h-4 w-px bg-gray-300" />
          <div className="flex-1 text-center">
            <span className="font-medium">Rating:</span> <span className='text-yellow-500 font-bold'>{movie.rating ? Number(movie.rating).toFixed(1) : 'N/A'}</span>
          </div>
          <div className="h-4 w-px bg-gray-300" />
          <div className="flex-1 text-center">
            <span className="font-medium">Genre:</span> <span>{movie.genre || 'Unknown'}</span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default MovieCard;


