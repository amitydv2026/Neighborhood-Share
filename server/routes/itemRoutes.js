const express = require('express');
const router = express.Router();
const {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getMyItems,
} = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createItemValidator, updateItemValidator } = require('../middleware/validators');

// /my must come before /:id to avoid being caught as an ObjectId
router.get('/my', protect, getMyItems);
router.get('/', protect, getItems);
router.get('/:id', protect, getItemById);
router.post('/', protect, createItemValidator, validate, createItem);
router.put('/:id', protect, updateItemValidator, validate, updateItem);
router.delete('/:id', protect, deleteItem);

module.exports = router;
