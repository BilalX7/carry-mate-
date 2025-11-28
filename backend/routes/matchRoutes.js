const express = require('express');
const router = express.Router();
const {
  getSuggestions,
  acceptMatch,
  rejectMatch,
  getMyMatches,
  sendMessage,
} = require('../controllers/matchController');
const { protect } = require('../middlewares/auth');
const { validateMessage } = require('../middlewares/validation');

router.get('/suggestions', protect, getSuggestions);
router.get('/my-matches', protect, getMyMatches);
router.post('/:id/accept', protect, acceptMatch);
router.post('/:id/reject', protect, rejectMatch);
router.post('/:id/message', protect, validateMessage, sendMessage);

module.exports = router;

