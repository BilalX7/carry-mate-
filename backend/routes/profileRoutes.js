const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/profileController');
const { protect } = require('../middlewares/auth');
const { validateProfileUpdate } = require('../middlewares/validation');

router
  .route('/')
  .get(protect, getProfile)
  .put(protect, validateProfileUpdate, updateProfile);

module.exports = router;

