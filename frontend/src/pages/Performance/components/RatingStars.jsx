import { Star } from 'lucide-react';

export function RatingStars({ rating, showValue = true }) {
  if (typeof rating !== 'number' || Number.isNaN(rating)) {
    return <span className="text-xs font-normal text-gray-400">No data</span>;
  }

  const filled = Math.round(rating);
  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5 text-amber-400" aria-label={`Rating ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={13}
            className={star <= filled ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}
          />
        ))}
      </div>
      {showValue && <span className="text-xs font-semibold text-gray-800">{rating} / 5</span>}
    </div>
  );
}

export default RatingStars;
