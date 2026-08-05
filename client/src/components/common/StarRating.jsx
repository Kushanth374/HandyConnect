import { FiStar } from 'react-icons/fi';
import { FaStar, FaStarHalfAlt } from 'react-icons/fa';

export default function StarRating({ rating, size = 16, showValue = true }) {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  for (let i = 0; i < fullStars; i++) stars.push(<FaStar key={`f${i}`} size={size} className="text-amber-400" />);
  if (hasHalf) stars.push(<FaStarHalfAlt key="h" size={size} className="text-amber-400" />);
  for (let i = 0; i < emptyStars; i++) stars.push(<FiStar key={`e${i}`} size={size} className="text-gray-300" />);

  return (
    <div className="flex items-center gap-1">
      <div className="flex">{stars}</div>
      {showValue && <span className="text-sm text-gray-600 ml-1">{rating.toFixed(1)}</span>}
    </div>
  );
}