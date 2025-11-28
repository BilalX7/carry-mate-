const Match = require('../models/Match');
const Traveler = require('../models/Traveler');
const PackageRequest = require('../models/PackageRequest');
const {
  findMatchesForRequest,
  findMatchesForTraveler,
  getCompatibilityReasons,
} = require('../utils/matchingAlgorithm');

// @desc    Get suggested matches for current user
// @route   GET /api/matches/suggestions
// @access  Private
exports.getSuggestions = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Find matches where user is either traveler or requester
    const matches = await Match.find({
      $or: [
        { requesterId: userId },
        { travelerId: { $in: await Traveler.find({ userId }).distinct('_id') } },
      ],
      status: 'suggested',
    })
      .populate({
        path: 'travelerId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      })
      .populate({
        path: 'packageRequestId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      })
      .populate('requesterId', 'firstName lastName email')
      .sort({ matchScore: -1 });

    // Format response with compatibility reasons
    const formattedMatches = matches.map((match) => {
      const traveler = match.travelerId;
      const packageRequest = match.packageRequestId;

      return {
        _id: match._id,
        traveler: traveler,
        packageRequest: packageRequest,
        matchScore: match.matchScore,
        compatibilityReasons: getCompatibilityReasons(traveler, packageRequest),
        status: match.status,
        createdAt: match.createdAt,
      };
    });

    res.json({
      success: true,
      count: formattedMatches.length,
      matches: formattedMatches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept a match suggestion
// @route   POST /api/matches/:id/accept
// @access  Private
exports.acceptMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('travelerId')
      .populate('packageRequestId');

    if (!match) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Match not found',
          code: 'NOT_FOUND',
        },
      });
    }

    // Check if user is authorized (must be requester or traveler)
    const isRequester = match.requesterId.toString() === req.user._id.toString();
    const isTraveler =
      match.travelerId.userId.toString() === req.user._id.toString();

    if (!isRequester && !isTraveler) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to accept this match',
          code: 'FORBIDDEN',
        },
      });
    }

    // Check if match is in suggested status
    if (match.status !== 'suggested') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Match is not in suggested status',
          code: 'INVALID_STATUS',
        },
      });
    }

    // Update match status
    match.status = 'accepted';
    if (req.body.negotiatedPrice) {
      match.negotiatedPrice = req.body.negotiatedPrice;
    }
    await match.save();

    // Update package request status
    const packageRequest = match.packageRequestId;
    packageRequest.status = 'matched';
    await packageRequest.save();

    // Reject other suggested matches for the same package request
    await Match.updateMany(
      {
        packageRequestId: packageRequest._id,
        _id: { $ne: match._id },
        status: 'suggested',
      },
      { status: 'rejected' }
    );

    // Populate before sending response
    await match.populate([
      {
        path: 'travelerId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      },
      {
        path: 'packageRequestId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      },
    ]);

    res.json({
      success: true,
      match,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a match suggestion
// @route   POST /api/matches/:id/reject
// @access  Private
exports.rejectMatch = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id).populate('travelerId');

    if (!match) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Match not found',
          code: 'NOT_FOUND',
        },
      });
    }

    // Check if user is authorized (must be requester or traveler)
    const isRequester = match.requesterId.toString() === req.user._id.toString();
    const isTraveler =
      match.travelerId.userId.toString() === req.user._id.toString();

    if (!isRequester && !isTraveler) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to reject this match',
          code: 'FORBIDDEN',
        },
      });
    }

    // Check if match is in suggested status
    if (match.status !== 'suggested') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Match is not in suggested status',
          code: 'INVALID_STATUS',
        },
      });
    }

    // Update match status
    match.status = 'rejected';
    await match.save();

    res.json({
      success: true,
      message: 'Match rejected successfully',
      match,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's accepted matches
// @route   GET /api/matches/my-matches
// @access  Private
exports.getMyMatches = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get traveler IDs for this user
    const travelerIds = await Traveler.find({ userId }).distinct('_id');

    // Find matches where user is involved
    const matches = await Match.find({
      $or: [
        { requesterId: userId },
        { travelerId: { $in: travelerIds } },
      ],
      status: { $in: ['accepted', 'completed'] },
    })
      .populate({
        path: 'travelerId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      })
      .populate({
        path: 'packageRequestId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      })
      .populate('requesterId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message in a match
// @route   POST /api/matches/:id/message
// @access  Private
exports.sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    const match = await Match.findById(req.params.id).populate('travelerId');

    if (!match) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Match not found',
          code: 'NOT_FOUND',
        },
      });
    }

    // Check if user is authorized (must be requester or traveler)
    const isRequester = match.requesterId.toString() === req.user._id.toString();
    const isTraveler =
      match.travelerId.userId.toString() === req.user._id.toString();

    if (!isRequester && !isTraveler) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to send messages in this match',
          code: 'FORBIDDEN',
        },
      });
    }

    // Add message to match
    match.messages.push({
      senderId: req.user._id,
      message,
      timestamp: new Date(),
    });

    await match.save();

    // Populate before sending response
    await match.populate([
      {
        path: 'travelerId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      },
      {
        path: 'packageRequestId',
        populate: { path: 'userId', select: 'firstName lastName email' },
      },
      {
        path: 'messages.senderId',
        select: 'firstName lastName email',
      },
    ]);

    res.json({
      success: true,
      match,
    });
  } catch (error) {
    next(error);
  }
};

