const Traveler = require('../models/Traveler');
const { findMatchesForTraveler } = require('../utils/matchingAlgorithm');

// @desc    Register as a traveler
// @route   POST /api/travelers
// @access  Private
exports.createTraveler = async (req, res, next) => {
  try {
    const {
      currentCountry,
      destinationCountry,
      travelDateFrom,
      travelDateTo,
      maxSize,
      maxWeight,
      compensation,
    } = req.body;

    // Get space photo URL from uploaded file
    // If using Cloudinary, file.path will be the URL
    // If using memory storage, we'd need to upload to Cloudinary manually
    // For now, accept URL from body if file upload is not configured
    const spacePhoto = req.file
      ? req.file.path || req.body.spacePhoto
      : req.body.spacePhoto || null;

    const traveler = await Traveler.create({
      userId: req.user._id,
      currentCountry,
      destinationCountry,
      travelDateFrom,
      travelDateTo,
      maxSize,
      maxWeight,
      compensation,
      spacePhoto,
    });

    // Trigger matching algorithm asynchronously (don't wait for it)
    findMatchesForTraveler(traveler._id).catch((err) => {
      console.error('Error finding matches for traveler:', err);
    });

    res.status(201).json({
      success: true,
      traveler,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all active travelers (with filters)
// @route   GET /api/travelers
// @access  Public
exports.getTravelers = async (req, res, next) => {
  try {
    const { destinationCountry, travelDateFrom, travelDateTo } = req.query;

    // Build query
    const query = { status: 'active' };

    if (destinationCountry) {
      query.destinationCountry = new RegExp(destinationCountry, 'i');
    }

    if (travelDateFrom || travelDateTo) {
      query.$or = [];
      if (travelDateFrom) {
        query.$or.push({
          travelDateTo: { $gte: new Date(travelDateFrom) },
        });
      }
      if (travelDateTo) {
        query.$or.push({
          travelDateFrom: { $lte: new Date(travelDateTo) },
        });
      }
    }

    const travelers = await Traveler.find(query)
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: travelers.length,
      travelers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's traveler registrations
// @route   GET /api/travelers/my-trips
// @access  Private
exports.getMyTrips = async (req, res, next) => {
  try {
    const travelers = await Traveler.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      count: travelers.length,
      travelers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update traveler registration
// @route   PUT /api/travelers/:id
// @access  Private
exports.updateTraveler = async (req, res, next) => {
  try {
    let traveler = await Traveler.findById(req.params.id);

    if (!traveler) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Traveler registration not found',
          code: 'NOT_FOUND',
        },
      });
    }

    // Check ownership
    if (traveler.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to update this traveler registration',
          code: 'FORBIDDEN',
        },
      });
    }

    // Get space photo URL from uploaded file if provided
    if (req.file) {
      req.body.spacePhoto = req.file.path;
    }

    traveler = await Traveler.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      traveler,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete traveler registration
// @route   DELETE /api/travelers/:id
// @access  Private
exports.deleteTraveler = async (req, res, next) => {
  try {
    const traveler = await Traveler.findById(req.params.id);

    if (!traveler) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Traveler registration not found',
          code: 'NOT_FOUND',
        },
      });
    }

    // Check ownership
    if (traveler.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to delete this traveler registration',
          code: 'FORBIDDEN',
        },
      });
    }

    await traveler.deleteOne();

    res.json({
      success: true,
      message: 'Traveler registration deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

