const mongoose = require('mongoose');
const Item = require('../models/Item');
const Request = require('../models/Request');

// Helper — returns a user-friendly message from Mongoose ValidationError
const formatValidationError = (error) => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message);
    return messages.join(', ');
  }
  return error.message;
};

// Helper — guard against invalid ObjectId before querying DB
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Get all items (with optional search & category filter)
// @route   GET /api/items
// @access  Private
const getItems = async (req, res) => {
  try {
    const { search, category } = req.query;

    const filter = {};

    if (category) {
      const validCategories = ['Tools', 'Books', 'Electronics', 'Kitchen', 'Sports', 'Clothing', 'Other'];
      if (!validCategories.includes(category)) {
        return res.status(400).json({ message: 'Invalid category value' });
      }
      filter.category = category;
    }

    if (search && search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const items = await Item.find(filter)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single item by ID
// @route   GET /api/items/:id
// @access  Private
const getItemById = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid item ID' });
  }

  try {
    const item = await Item.findById(req.params.id).populate('owner', 'name email');
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new item
// @route   POST /api/items
// @access  Private
const createItem = async (req, res) => {
  const { title, description, category, condition, imageUrl, location } = req.body;

  if (!title || !description || !category || !condition || !location) {
    return res.status(400).json({ message: 'Please provide title, description, category, condition, and location' });
  }

  try {
    const item = await Item.create({
      owner: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category,
      condition,
      imageUrl: imageUrl ? imageUrl.trim() : '',
      location: location.trim(),
    });

    res.status(201).json(item);
  } catch (error) {
    const status = error.name === 'ValidationError' ? 400 : 500;
    res.status(status).json({ message: formatValidationError(error) });
  }
};

// @desc    Update an item (owner only)
// @route   PUT /api/items/:id
// @access  Private
const updateItem = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid item ID' });
  }

  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    const { title, description, category, condition, imageUrl, location } = req.body;

    if (title !== undefined) item.title = title.trim();
    if (description !== undefined) item.description = description.trim();
    if (category !== undefined) item.category = category;
    if (condition !== undefined) item.condition = condition;
    if (imageUrl !== undefined) item.imageUrl = imageUrl.trim();
    if (location !== undefined) item.location = location.trim();

    const updated = await item.save();
    res.json(updated);
  } catch (error) {
    const status = error.name === 'ValidationError' ? 400 : 500;
    res.status(status).json({ message: formatValidationError(error) });
  }
};

// @desc    Delete an item and its associated requests (owner only)
// @route   DELETE /api/items/:id
// @access  Private
const deleteItem = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid item ID' });
  }

  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    // Cascade delete all requests associated with this item
    await Request.deleteMany({ item: req.params.id });

    await item.deleteOne();
    res.json({ message: 'Item and associated requests removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get items listed by the logged-in user
// @route   GET /api/items/my
// @access  Private
const getMyItems = async (req, res) => {
  try {
    const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getItems, getItemById, createItem, updateItem, deleteItem, getMyItems };
