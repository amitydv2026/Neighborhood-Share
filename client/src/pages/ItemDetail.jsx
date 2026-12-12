import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getItemById, createRequest, deleteItem, getMyRequests } from '../services/api';
import { useAuth } from '../context/AuthContext';

const categoryIcons = {
  Tools: '🔧', Books: '📚', Electronics: '💻',
  Kitchen: '🍳', Sports: '⚽', Clothing: '👕', Other: '📦',
};

const ItemDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [message, setMessage] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState('');
  // Accepted request for this item (borrower view — shows owner contact)
  const [acceptedRequest, setAcceptedRequest] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await getItemById(id);
        setItem(data);

        // Check if the current user has an accepted request for this item
        // so we can reveal the owner's contact info
        try {
          const reqRes = await getMyRequests();
          const accepted = reqRes.data.find(
            (r) => r.item?._id === id && r.status === 'Accepted'
          );
          if (accepted) setAcceptedRequest(accepted);
        } catch {
          // Not fatal — just means contact info won't show
        }
      } catch (err) {
        setFetchError(err.response?.data?.message || 'Item not found');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleRequest = async () => {
    setRequesting(true);
    setRequestError('');
    try {
      await createRequest({ itemId: id, message });
      setRequestSuccess(true);
      setMessage('');
    } catch (err) {
      setRequestError(err.response?.data?.message || 'Failed to send request');
    } finally {
      setRequesting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this item? This action cannot be undone.')) return;
    try {
      await deleteItem(id);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete item');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-green-600"></div>
      </div>
    );
  }

  if (fetchError || !item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <p className="text-5xl mb-4">😕</p>
        <p className="text-xl text-gray-600">{fetchError || 'Item not found'}</p>
        <button onClick={() => navigate('/items')} className="btn-secondary mt-4">
          Back to Browse
        </button>
      </div>
    );
  }

  const ownerId = item.owner?._id?.toString() ?? item.owner?.toString();
  const isOwner = user?._id?.toString() === ownerId;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-gray-500 hover:text-gray-700 mb-6 flex items-center gap-1"
      >
        ← Back
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image */}
        <div>
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-72 object-cover rounded-xl"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className="w-full h-72 bg-gray-100 rounded-xl items-center justify-center text-8xl"
            style={{ display: item.imageUrl ? 'none' : 'flex' }}
          >
            {categoryIcons[item.category] || '📦'}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <h1 className="text-2xl font-bold text-gray-800">{item.title}</h1>
            <span className={item.status === 'Available' ? 'badge-available' : 'badge-borrowed'}>
              {item.status}
            </span>
          </div>

          <p className="text-gray-600">{item.description}</p>

          <div className="flex gap-2 flex-wrap">
            <span className="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-600">
              {item.category}
            </span>
            <span className="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-600">
              {item.condition}
            </span>
          </div>

          {/* Location */}
          {item.location && (
            <p className="text-sm text-gray-600 flex items-center gap-1">
              <span>📍</span>
              <span>{item.location}</span>
            </p>
          )}

          {/* Listed by */}
          {item.owner && (
            <p className="text-sm text-gray-500">
              Listed by <span className="font-medium text-gray-700">{item.owner.name}</span>
            </p>
          )}

          {/* ── Contact info box — visible only after request accepted ── */}
          {acceptedRequest && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex flex-col gap-1">
              <p className="text-sm font-semibold text-green-700 mb-1">
                ✅ Request accepted — contact the owner
              </p>
              <p className="text-sm text-gray-700">
                <span className="font-medium">Name:</span> {acceptedRequest.owner?.name}
              </p>
              <p className="text-sm text-gray-700">
                <span className="font-medium">Email:</span>{' '}
                <a href={`mailto:${acceptedRequest.owner?.email}`} className="text-green-700 underline">
                  {acceptedRequest.owner?.email}
                </a>
              </p>
              {acceptedRequest.owner?.phone && (
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Mobile:</span>{' '}
                  <a href={`tel:${acceptedRequest.owner?.phone}`} className="text-green-700 underline">
                    {acceptedRequest.owner?.phone}
                  </a>
                </p>
              )}
            </div>
          )}

          {/* Owner actions */}
          {isOwner ? (
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => navigate(`/edit-item/${id}`)}
                className="btn-secondary flex-1"
              >
                Edit Item
              </button>
              <button onClick={handleDelete} className="btn-danger flex-1">
                Delete
              </button>
            </div>
          ) : (
            item.status === 'Available' && !acceptedRequest && (
              <div className="flex flex-col gap-3 mt-2">
                {requestSuccess ? (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    ✅ Request sent! The owner will review it and respond. You'll see their contact details here once accepted.
                  </div>
                ) : (
                  <>
                    <textarea
                      className="input-field resize-none"
                      rows={3}
                      placeholder="Add a message to the owner (optional)"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                    {requestError && (
                      <p className="text-red-500 text-sm">{requestError}</p>
                    )}
                    <button
                      onClick={handleRequest}
                      disabled={requesting}
                      className="btn-primary"
                    >
                      {requesting ? 'Sending...' : 'Request to Borrow'}
                    </button>
                  </>
                )}
              </div>
            )
          )}

          {!isOwner && item.status === 'Borrowed' && !acceptedRequest && (
            <p className="text-yellow-600 font-medium text-sm mt-2 bg-yellow-50 border border-yellow-200 px-3 py-2 rounded-lg">
              ⏳ This item is currently borrowed and not available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;
