const express = require('express');
const router = express.Router();
const {
  createTraveler,
  getTravelers,
  getMyTrips,
  updateTraveler,
  deleteTraveler,
} = require('../controllers/travelerController');
const { protect } = require('../middlewares/auth');
const { validateTraveler } = require('../middlewares/validation');
const { uploadPhoto, handleUploadError } = require('../middlewares/upload');

router
  .route('/')
  .post(protect, uploadPhoto, handleUploadError, validateTraveler, createTraveler)
  .get(getTravelers);

router.get('/my-trips', protect, getMyTrips);

router
  .route('/:id')
  .put(protect, uploadPhoto, handleUploadError, validateTraveler, updateTraveler)
  .delete(protect, deleteTraveler);

module.exports = router;

