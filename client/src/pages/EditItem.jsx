import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getItemById, updateItem } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Tools', 'Books', 'Electronics', 'Kitchen', 'Sports', 'Clothing', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

const EditItem = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    condition: '',
    location: '',
    imageUrl: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const { data } = await getItemById(id);
        const ownerId = data.owner?._id?.toString() ?? data.owner?.toString();
        if (ownerId !== user?._id?.toString()) {
          navigate('/dashboard', { replace: true });
          return;
        }
        setForm({
          title: data.title,
          description: data.description,
          category: data.category,
          condition: data.condition,
          location: data.location || '',
          imageUrl: data.imageUrl || '',
        });
      } catch (err) {
        setFetchError(err.response?.data?.message || 'Failed to load item');
      } finally {
        setFetching(false);
      }
    };
    fetchItem();
  }, [id, user, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.title.trim() || form.title.trim().length < 3)
      return 'Title must be at least 3 characters';
    if (!form.description.trim() || form.description.trim().length < 10)
      return 'Description must be at least 10 characters';
    if (!form.location.trim() || form.location.trim().length < 3)
      return 'Location must be at least 3 characters';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) return setError(validationError);

    setError('');
    setLoading(true);
    try {
      await updateItem(id, form);
      navigate(`/items/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update item');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-green-600"></div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-red-500 mb-3">{fetchError}</p>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Edit Item</h1>

      <div className="card">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title * <span className="text-gray-400 font-normal">(3–100 characters)</span>
            </label>
            <input
              type="text"
              name="title"
              className="input-field"
              value={form.title}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description * <span className="text-gray-400 font-normal">(10–1000 characters)</span>
            </label>
            <textarea
              name="description"
              className="input-field resize-none"
              rows={4}
              value={form.description}
              onChange={handleChange}
              maxLength={1000}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select
                name="category"
                className="input-field"
                value={form.category}
                onChange={handleChange}
                required
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Condition *</label>
              <select
                name="condition"
                className="input-field"
                value={form.condition}
                onChange={handleChange}
                required
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              📍 Location *
            </label>
            <input
              type="text"
              name="location"
              className="input-field"
              placeholder="e.g. Koramangala, Bangalore"
              value={form.location}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image URL <span className="text-gray-400">(optional)</span>
            </label>
            <input
              type="url"
              name="imageUrl"
              className="input-field"
              placeholder="https://example.com/image.jpg"
              value={form.imageUrl}
              onChange={handleChange}
            />
          </div>

          <div className="flex gap-3 mt-2">
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="btn-secondary flex-1"
              onClick={() => navigate(`/items/${id}`)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditItem;
