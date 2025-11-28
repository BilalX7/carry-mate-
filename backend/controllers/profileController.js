const User = require('../models/User');
const Traveler = require('../models/Traveler');
const PackageRequest = require('../models/PackageRequest');
const Match = require('../models/Match');

// @desc    Get user profile with stats
// @route   GET /api/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    // Get traveler IDs for this user
    const travelerIds = await Traveler.find({ userId: req.user._id }).distinct('_id');

    // Calculate stats
    const totalTrips = await Traveler.countDocuments({ userId: req.user._id });
    const totalRequests = await PackageRequest.countDocuments({ userId: req.user._id });
    const completedDeliveries = await Match.countDocuments({
      $or: [
        { requesterId: req.user._id },
        { travelerId: { $in: travelerIds } },
      ],
      status: 'completed',
    });

    // Calculate rating (placeholder - would need a rating system)
    const rating = 0; // Future feature

    res.json({
      user: {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
      },
      stats: {
        totalTrips,
        totalRequests,
        completedDeliveries,
        rating,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, phoneNumber } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        firstName,
        lastName,
        phoneNumber,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      user: {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
      },
    });
  } catch (error) {
    next(error);
  }
};

