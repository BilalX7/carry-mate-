const express = require('express');
const router = express.Router();
const {
  createRequest,
  getRequests,
  getMyRequests,
  updateRequest,
  deleteRequest,
} = require('../controllers/requestController');
const { protect } = require('../middlewares/auth');
const { validatePackageRequest } = require('../middlewares/validation');

router
  .route('/')
  .post(protect, validatePackageRequest, createRequest)
  .get(getRequests);

router.get('/my-requests', protect, getMyRequests);

router
  .route('/:id')
  .put(protect, validatePackageRequest, updateRequest)
  .delete(protect, deleteRequest);

module.exports = router;

