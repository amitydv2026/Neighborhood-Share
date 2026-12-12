const mongoose = require('mongoose');
const Request = require('../models/Request');
const Item = require('../models/Item');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Populate a request document with item and user details.
 * Phone numbers are included ONLY when the request status is 'Accepted'
 * — this is the privacy gate that reveals contact info to both parties
 * only after a borrow is confirmed.
 */
const populateRequest = async (request) => {
  const includePhone = request.status === 'Accepted';
  const userFields = includePhone ? 'name email phone' : 'name email';
  await request.populate([
    { path: 'item', select: 'title category condition imageUrl status location' },
    { path: 'requester', select: userFields },
    { path: 'owner', select: userFields },
  ]);
  return request;
};

// @desc    Create a borrow request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res) => {
  const { itemId, message } = req.body;

  if (!itemId) {
    return res.status(400).json({ message: 'Item ID is required' });
  }

  if (!isValidId(itemId)) {
    return res.status(400).json({ message: 'Invalid item ID' });
  }

  try {
    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot request your own item' });
    }

    if (item.status !== 'Available') {
      return res.status(400).json({ message: 'Item is not available for borrowing' });
    }

    // Prevent duplicate pending requests from the same user
    const existingRequest = await Request.findOne({
      item: itemId,
      requester: req.user._id,
      status: 'Pending',
    });
    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending request for this item' });
    }

    const request = await Request.create({
      item: itemId,
      requester: req.user._id,
      owner: item.owner,
      message: message ? message.trim() : '',
    });

    await populateRequest(request);
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get requests made by the logged-in user
// @route   GET /api/requests/my
// @access  Private
const getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ requester: req.user._id })
      .populate('item', 'title category condition imageUrl status location')
      .sort({ createdAt: -1 })
      .lean();

    // Attach owner info — include phone only on Accepted requests
    const populated = await Promise.all(
      requests.map(async (req) => {
        const owner = await mongoose.model('User')
          .findById(req.owner)
          .select(req.status === 'Accepted' ? 'name email phone' : 'name email')
          .lean();
        return { ...req, owner };
      })
    );

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get requests received by the logged-in user (as item owner)
// @route   GET /api/requests/received
// @access  Private
const getReceivedRequests = async (req, res) => {
  try {
    const requests = await Request.find({ owner: req.user._id })
      .populate('item', 'title category condition imageUrl status location')
      .sort({ createdAt: -1 })
      .lean();

    // Attach requester info — include phone only on Accepted requests
    const populated = await Promise.all(
      requests.map(async (req) => {
        const requester = await mongoose.model('User')
          .findById(req.requester)
          .select(req.status === 'Accepted' ? 'name email phone' : 'name email')
          .lean();
        return { ...req, requester };
      })
    );

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Accept a request (item owner only)
// @route   PUT /api/requests/:id/accept
// @access  Private
const acceptRequest = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid request ID' });
  }

  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized — only the item owner can accept requests' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ message: `Cannot accept a request in '${request.status}' state` });
    }

    request.status = 'Accepted';
    await request.save();

    // Mark item as Borrowed
    await Item.findByIdAndUpdate(request.item, { status: 'Borrowed' });

    // Auto-reject all other pending requests for the same item
    await Request.updateMany(
      { item: request.item, status: 'Pending', _id: { $ne: request._id } },
      { status: 'Rejected' }
    );

    // Now status is Accepted — populateRequest will include phone numbers
    await populateRequest(request);
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reject a request (item owner only)
// @route   PUT /api/requests/:id/reject
// @access  Private
const rejectRequest = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid request ID' });
  }

  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized — only the item owner can reject requests' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ message: `Cannot reject a request in '${request.status}' state` });
    }

    request.status = 'Rejected';
    await request.save();
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark item as returned — owner OR borrower can trigger this
// @route   PUT /api/requests/:id/return
// @access  Private
const returnRequest = async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid request ID' });
  }

  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const userId = req.user._id.toString();
    const isOwner = request.owner.toString() === userId;
    const isRequester = request.requester.toString() === userId;

    if (!isOwner && !isRequester) {
      return res.status(403).json({ message: 'Not authorized — only the owner or borrower can mark an item as returned' });
    }

    if (request.status !== 'Accepted') {
      return res.status(400).json({ message: `Cannot mark return for a request in '${request.status}' state` });
    }

    request.status = 'Returned';
    await request.save();

    // Mark item as Available again
    await Item.findByIdAndUpdate(request.item, { status: 'Available' });

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  returnRequest,
};
