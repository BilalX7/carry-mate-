const PackageRequest = require('../models/PackageRequest');
const { findMatchesForRequest } = require('../utils/matchingAlgorithm');

// @desc    Create a package delivery request
// @route   POST /api/requests
// @access  Private
exports.createRequest = async (req, res, next) => {
  try {
    const {
      itemDescription,
      originCountry,
      destinationCountry,
      packageSize,
      packageWeight,
      budget,
    } = req.body;

    const packageRequest = await PackageRequest.create({
      userId: req.user._id,
      itemDescription,
      originCountry,
      destinationCountry,
      packageSize,
      packageWeight,
      budget,
    });

    // Trigger matching algorithm asynchronously (don't wait for it)
    findMatchesForRequest(packageRequest._id).catch((err) => {
      console.error('Error finding matches for request:', err);
    });

    res.status(201).json({
      success: true,
      packageRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all package requests (with filters)
// @route   GET /api/requests
// @access  Public
exports.getRequests = async (req, res, next) => {
  try {
    const { originCountry, destinationCountry, status } = req.query;

    // Build query
    const query = {};

    if (originCountry) {
      query.originCountry = new RegExp(originCountry, 'i');
    }

    if (destinationCountry) {
      query.destinationCountry = new RegExp(destinationCountry, 'i');
    }

    if (status) {
      query.status = status;
    }

    const requests = await PackageRequest.find(query)
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's package requests
// @route   GET /api/requests/my-requests
// @access  Private
exports.getMyRequests = async (req, res, next) => {
  try {
    const requests = await PackageRequest.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update package request
// @route   PUT /api/requests/:id
// @access  Private
exports.updateRequest = async (req, res, next) => {
  try {
    let packageRequest = await PackageRequest.findById(req.params.id);

    if (!packageRequest) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Package request not found',
          code: 'NOT_FOUND',
        },
      });
    }

    // Check ownership
    if (packageRequest.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to update this package request',
          code: 'FORBIDDEN',
        },
      });
    }

    // Don't allow updating if already matched or in transit
    if (['matched', 'in_transit', 'delivered'].includes(packageRequest.status)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot update request that is already matched or in transit',
          code: 'INVALID_STATUS',
        },
      });
    }

    packageRequest = await PackageRequest.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      packageRequest,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel package request
// @route   DELETE /api/requests/:id
// @access  Private
exports.deleteRequest = async (req, res, next) => {
  try {
    const packageRequest = await PackageRequest.findById(req.params.id);

    if (!packageRequest) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Package request not found',
          code: 'NOT_FOUND',
        },
      });
    }

    // Check ownership
    if (packageRequest.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to delete this package request',
          code: 'FORBIDDEN',
        },
      });
    }

    // Update status to cancelled instead of deleting
    packageRequest.status = 'cancelled';
    await packageRequest.save();

    res.json({
      success: true,
      message: 'Package request cancelled successfully',
      packageRequest,
    });
  } catch (error) {
    next(error);
  }
};

