const Traveler = require('../models/Traveler');
const PackageRequest = require('../models/PackageRequest');
const Match = require('../models/Match');

// Size hierarchy for comparison
const sizeHierarchy = {
  small: 1,
  medium: 2,
  large: 3,
};

// Check if package size fits traveler capacity
const checkSizeCompatibility = (packageSize, maxSize) => {
  return sizeHierarchy[packageSize] <= sizeHierarchy[maxSize];
};

// Check if package weight fits traveler capacity
const checkWeightCompatibility = (packageWeight, maxWeight) => {
  return packageWeight <= maxWeight;
};

// Calculate date compatibility score (0-100)
const calculateDateCompatibility = (requestDate, travelDateFrom, travelDateTo) => {
  // For now, we'll assume the request date should be between travel dates
  // In a real scenario, you might want to check if the request needs to be delivered
  // before or after certain dates
  const request = new Date(requestDate);
  const from = new Date(travelDateFrom);
  const to = new Date(travelDateTo);

  if (request >= from && request <= to) {
    return 100; // Perfect match
  }

  // Calculate days difference
  const daysBefore = (from - request) / (1000 * 60 * 60 * 24);
  const daysAfter = (request - to) / (1000 * 60 * 60 * 24);

  if (daysBefore > 0 && daysBefore <= 7) {
    return 80 - daysBefore * 5; // Close match, decreasing score
  }

  if (daysAfter > 0 && daysAfter <= 7) {
    return 80 - daysAfter * 5; // Close match, decreasing score
  }

  return 0; // No match
};

// Calculate budget compatibility score (0-100)
const calculateBudgetCompatibility = (budget, compensation) => {
  if (budget >= compensation) {
    const difference = budget - compensation;
    const percentage = (difference / compensation) * 100;

    // Higher score if budget is significantly higher than compensation
    if (percentage >= 50) return 100;
    if (percentage >= 25) return 90;
    if (percentage >= 10) return 80;
    return 70; // Budget just meets compensation
  }

  // Budget is less than compensation
  const shortfall = ((compensation - budget) / compensation) * 100;
  if (shortfall <= 10) return 50; // Close but not quite
  if (shortfall <= 25) return 30; // Somewhat short
  return 0; // Too far off
};

// Calculate capacity compatibility score (0-100)
const calculateCapacityCompatibility = (packageSize, packageWeight, maxSize, maxWeight) => {
  const sizeFits = checkSizeCompatibility(packageSize, maxSize);
  const weightFits = checkWeightCompatibility(packageWeight, maxWeight);

  if (!sizeFits || !weightFits) {
    return 0; // Doesn't fit at all
  }

  // Calculate how well it fits
  const sizeScore = (sizeHierarchy[packageSize] / sizeHierarchy[maxSize]) * 50;
  const weightScore = (packageWeight / maxWeight) * 50;

  // Lower score if it's using most of the capacity (less room for other packages)
  // Higher score if there's room to spare
  return 100 - (sizeScore + weightScore) / 2;
};

// Calculate match score
const calculateMatchScore = (traveler, packageRequest) => {
  // Route compatibility (40 points)
  const routeMatch =
    traveler.destinationCountry.toLowerCase() ===
    packageRequest.destinationCountry.toLowerCase() &&
    traveler.currentCountry.toLowerCase() ===
    packageRequest.originCountry.toLowerCase()
      ? 40
      : 0;

  // Date compatibility (30 points)
  // Using travelDateFrom as reference date for now
  const dateCompatibility =
    (calculateDateCompatibility(
      packageRequest.createdAt,
      traveler.travelDateFrom,
      traveler.travelDateTo
    ) *
      30) /
    100;

  // Budget compatibility (20 points)
  const budgetMatch =
    (calculateBudgetCompatibility(packageRequest.budget, traveler.compensation) * 20) / 100;

  // Capacity compatibility (10 points)
  const capacityMatch =
    (calculateCapacityCompatibility(
      packageRequest.packageSize,
      packageRequest.packageWeight,
      traveler.maxSize,
      traveler.maxWeight
    ) *
      10) /
    100;

  const totalScore = routeMatch + dateCompatibility + budgetMatch + capacityMatch;

  return Math.round(totalScore);
};

// Get compatibility reasons
const getCompatibilityReasons = (traveler, packageRequest) => {
  const reasons = [];

  // Route match
  if (
    traveler.destinationCountry.toLowerCase() ===
      packageRequest.destinationCountry.toLowerCase() &&
    traveler.currentCountry.toLowerCase() === packageRequest.originCountry.toLowerCase()
  ) {
    reasons.push('Same route');
  }

  // Date compatibility
  const requestDate = new Date(packageRequest.createdAt);
  const travelFrom = new Date(traveler.travelDateFrom);
  const travelTo = new Date(traveler.travelDateTo);

  if (requestDate >= travelFrom && requestDate <= travelTo) {
    reasons.push('Travel dates align');
  }

  // Capacity
  if (
    checkSizeCompatibility(packageRequest.packageSize, traveler.maxSize) &&
    checkWeightCompatibility(packageRequest.packageWeight, traveler.maxWeight)
  ) {
    reasons.push('Package fits capacity');
  }

  // Budget
  if (packageRequest.budget >= traveler.compensation) {
    reasons.push('Budget meets compensation');
  }

  return reasons;
};

// Find matches for a package request
exports.findMatchesForRequest = async (packageRequestId) => {
  const packageRequest = await PackageRequest.findById(packageRequestId);
  if (!packageRequest || packageRequest.status !== 'pending') {
    return [];
  }

  // Find active travelers with matching route
  const travelers = await Traveler.find({
    status: 'active',
    destinationCountry: new RegExp(packageRequest.destinationCountry, 'i'),
    currentCountry: new RegExp(packageRequest.originCountry, 'i'),
  });

  const matches = [];

  for (const traveler of travelers) {
    // Check if match already exists
    const existingMatch = await Match.findOne({
      travelerId: traveler._id,
      packageRequestId: packageRequest._id,
    });

    if (existingMatch) {
      continue; // Skip if match already exists
    }

    // Check basic compatibility
    const sizeFits = checkSizeCompatibility(
      packageRequest.packageSize,
      traveler.maxSize
    );
    const weightFits = checkWeightCompatibility(
      packageRequest.packageWeight,
      traveler.maxWeight
    );

    if (!sizeFits || !weightFits) {
      continue; // Skip if doesn't fit
    }

    // Calculate match score
    const matchScore = calculateMatchScore(traveler, packageRequest);

    // Only create matches with score >= 50
    if (matchScore >= 50) {
      const match = await Match.create({
        travelerId: traveler._id,
        requesterId: packageRequest.userId,
        packageRequestId: packageRequest._id,
        matchScore,
        status: 'suggested',
      });

      matches.push(match);
    }
  }

  return matches;
};

// Find matches for a traveler
exports.findMatchesForTraveler = async (travelerId) => {
  const traveler = await Traveler.findById(travelerId);
  if (!traveler || traveler.status !== 'active') {
    return [];
  }

  // Find pending package requests with matching route
  const packageRequests = await PackageRequest.find({
    status: 'pending',
    destinationCountry: new RegExp(traveler.destinationCountry, 'i'),
    originCountry: new RegExp(traveler.currentCountry, 'i'),
  });

  const matches = [];

  for (const packageRequest of packageRequests) {
    // Check if match already exists
    const existingMatch = await Match.findOne({
      travelerId: traveler._id,
      packageRequestId: packageRequest._id,
    });

    if (existingMatch) {
      continue; // Skip if match already exists
    }

    // Check basic compatibility
    const sizeFits = checkSizeCompatibility(
      packageRequest.packageSize,
      traveler.maxSize
    );
    const weightFits = checkWeightCompatibility(
      packageRequest.packageWeight,
      traveler.maxWeight
    );

    if (!sizeFits || !weightFits) {
      continue; // Skip if doesn't fit
    }

    // Calculate match score
    const matchScore = calculateMatchScore(traveler, packageRequest);

    // Only create matches with score >= 50
    if (matchScore >= 50) {
      const match = await Match.create({
        travelerId: traveler._id,
        requesterId: packageRequest.userId,
        packageRequestId: packageRequest._id,
        matchScore,
        status: 'suggested',
      });

      matches.push(match);
    }
  }

  return matches;
};

// Get compatibility reasons (exported for use in controllers)
exports.getCompatibilityReasons = getCompatibilityReasons;

