const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  returnRequest,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createRequestValidator } = require('../middleware/validators');

router.post('/', protect, createRequestValidator, validate, createRequest);
router.get('/my', protect, getMyRequests);
router.get('/received', protect, getReceivedRequests);
router.put('/:id/accept', protect, acceptRequest);
router.put('/:id/reject', protect, rejectRequest);
router.put('/:id/return', protect, returnRequest);

module.exports = router;
