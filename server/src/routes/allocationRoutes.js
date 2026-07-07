import express from 'express';
import Allocation from '../models/Allocation.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

function populateAllocation(query) {
  return query.populate('owner', 'name email').populate('currentHolder', 'name email').populate('match', 'title matchDate stadium city source');
}

router.patch('/:id/release', protect, asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);

  if (!allocation) {
    res.status(404);
    throw new Error('Resource allocation not found.');
  }

  const userId = String(req.user._id);
  const isOwner = String(allocation.owner) === userId;
  const isCurrentHolder = allocation.currentHolder && String(allocation.currentHolder) === userId;

  if (!isOwner && !isCurrentHolder) {
    res.status(403);
    throw new Error('You can only release a seat or parking spot you own or currently hold.');
  }

  if (allocation.status === 'released') {
    res.status(400);
    throw new Error('This resource is already available.');
  }

  allocation.status = 'released';
  allocation.currentHolder = null;
  allocation.releaseNote = req.body.releaseNote || '';
  allocation.claimedNote = '';
  allocation.releasedAt = new Date();
  allocation.claimedAt = null;

  await allocation.save();
  const updated = await populateAllocation(Allocation.findById(allocation._id));
  res.json({ allocation: updated });
}));

router.patch('/:id/claim', protect, asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);

  if (!allocation) {
    res.status(404);
    throw new Error('Resource allocation not found.');
  }

  if (allocation.status !== 'released') {
    res.status(400);
    throw new Error('This resource is not available to claim.');
  }

  if (String(allocation.owner) === String(req.user._id)) {
    res.status(400);
    throw new Error('This is already your original resource. Use cancel release instead.');
  }

  allocation.status = 'claimed';
  allocation.currentHolder = req.user._id;
  allocation.claimedNote = req.body.claimedNote || '';
  allocation.claimedAt = new Date();

  await allocation.save();
  const updated = await populateAllocation(Allocation.findById(allocation._id));
  res.json({ allocation: updated });
}));

router.patch('/:id/cancel-release', protect, asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);

  if (!allocation) {
    res.status(404);
    throw new Error('Resource allocation not found.');
  }

  if (String(allocation.owner) !== String(req.user._id)) {
    res.status(403);
    throw new Error('Only the original owner can cancel the release.');
  }

  if (allocation.status === 'claimed') {
    res.status(400);
    throw new Error('This resource was already claimed. Ask the current holder to return it.');
  }

  allocation.status = 'owned';
  allocation.currentHolder = req.user._id;
  allocation.releaseNote = '';
  allocation.claimedNote = '';
  allocation.releasedAt = null;
  allocation.claimedAt = null;

  await allocation.save();
  const updated = await populateAllocation(Allocation.findById(allocation._id));
  res.json({ allocation: updated });
}));

router.patch('/:id/return', protect, asyncHandler(async (req, res) => {
  const allocation = await Allocation.findById(req.params.id);

  if (!allocation) {
    res.status(404);
    throw new Error('Resource allocation not found.');
  }

  if (allocation.status !== 'claimed') {
    res.status(400);
    throw new Error('Only claimed resources can be returned.');
  }

  if (!allocation.currentHolder || String(allocation.currentHolder) !== String(req.user._id)) {
    res.status(403);
    throw new Error('Only the partner who claimed this resource can return it.');
  }

  allocation.status = 'released';
  allocation.currentHolder = null;
  allocation.claimedNote = '';
  allocation.claimedAt = null;

  await allocation.save();
  const updated = await populateAllocation(Allocation.findById(allocation._id));
  res.json({ allocation: updated });
}));

export default router;
