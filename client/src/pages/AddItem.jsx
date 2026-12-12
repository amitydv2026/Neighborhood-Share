import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createItem } from '../services/api';

const CATEGORIES = ['Tools', 'Books', 'Electronics', 'Kitchen', 'Sports', 'Clothing', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

const AddItem = () => {
  const navigate = useNavigate();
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

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.title.trim() || form.title.trim().length < 3)
      return 'Title must be at least 3 characters';
    if (!form.description.trim() || form.description.trim().length < 10)
      return 'Description must be at least 10 characters';
    if (!form.category) return 'Please select a category';
    if (!form.condition) return 'Please select a condition';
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
      const { data } = await createItem(form);
      navigate(`/items/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create item. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Share an Item</h1>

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
              placeholder="e.g. Power Drill"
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
              placeholder="Describe the item, any notes for the borrower..."
              value={form.description}
              onChange={handleChange}
              maxLength={1000}
              required
            />
            <p className="text-xs text-gray-400 mt-1 text-right">
              {form.description.length}/1000
            </p>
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
                <option value="">Select category</option>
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
                <option value="">Select condition</option>
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              📍 Location * <span className="text-gray-400 font-normal">(area, city)</span>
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
              {loading ? 'Saving...' : 'List Item'}
            </button>
            <button
              type="button"
              className="btn-secondary flex-1"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItem;
