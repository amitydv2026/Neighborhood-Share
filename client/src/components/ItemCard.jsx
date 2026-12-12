import { useState } from 'react';
import { Link } from 'react-router-dom';

const categoryIcons = {
  Tools: '🔧',
  Books: '📚',
  Electronics: '💻',
  Kitchen: '🍳',
  Sports: '⚽',
  Clothing: '👕',
  Other: '📦',
};

const ItemCard = ({ item }) => {
  const [imgError, setImgError] = useState(false);
  const showImage = item.imageUrl && !imgError;

  return (
    <div className="card hover:shadow-md transition-shadow duration-200 flex flex-col gap-3">
      {showImage ? (
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full h-40 object-cover rounded-lg"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center text-5xl">
          {categoryIcons[item.category] || '📦'}
        </div>
      )}

      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-800 leading-tight">{item.title}</h3>
        <span className={item.status === 'Available' ? 'badge-available' : 'badge-borrowed'}>
          {item.status}
        </span>
      </div>

      <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <span className="bg-gray-100 px-2 py-1 rounded-full">{item.category}</span>
        <span className="bg-gray-100 px-2 py-1 rounded-full">{item.condition}</span>
      </div>

      {item.location && (
        <p className="text-xs text-gray-500 flex items-center gap-1">
          <span>📍</span>
          <span className="truncate">{item.location}</span>
        </p>
      )}

      {item.owner && (
        <p className="text-xs text-gray-400">Listed by {item.owner.name}</p>
      )}

      <Link
        to={`/items/${item._id}`}
        className="btn-primary text-center text-sm mt-auto"
      >
        View Details
      </Link>
    </div>
  );
};

export default ItemCard;
