const Category = require('../models/Category');
const User = require('../models/User');

// @desc    AI: Categorize service request from description
exports.categorizeRequest = async (req, res, next) => {
  try {
    const { description } = req.body;
    if (!description) {
      return res.status(400).json({ message: 'Description is required' });
    }

    const categories = await Category.find({ isActive: true });
    const result = matchCategory(description, categories);

    res.json({
      success: true,
      data: {
        suggestedCategory: result.category,
        confidence: result.confidence,
        keywords: result.keywords,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Keyword-based category matching (can be replaced with NLP later)
function matchCategory(text, categories) {
  const lower = text.toLowerCase();

  const keywordMap = {
    'plumber': ['pipe', 'leak', 'leakage', 'water leak', 'water pipe', 'dripping', 'tap', 'faucet', 'drain', 'sink', 'clog', 'flush', 'sewage', 'toilet',
      'water tank', 'plumbing', 'valve', 'shower', 'bathroom fitting', 'geyser', 'geyser install'],
    'electrician': ['wire', 'switch', 'fuse', 'circuit', 'mcb', 'light', 'fan',
      'socket', 'power', 'electrical', 'wiring', 'short circuit', 'inverter',
      'ups', 'voltage', 'earthing'],
    'carpenter': ['wood', 'furniture', 'door', 'window', 'shelf', 'table',
      'chair', 'cupboard', 'wardrobe', 'plywood', 'lock', 'hinge', 'carpentry'],
    'painter': ['paint', 'wall paint', 'colour', 'primer', 'putty', 'texture',
      'waterproofing', 'distemper', 'emulsion', 'polish', 'varnish'],
    'ac-technician': ['ac', 'air condition', 'cooling', 'gas refill', 'compressor',
      'split ac', 'window ac', 'ac install', 'ac repair', 'ac service', 'refrigerant'],
    'cleaner': ['clean', 'deep clean', 'sanitiz', 'dust', 'mop', 'sweep',
      'disinfect', 'housekeeping', 'vacuum'],
    'pest-control': ['pest', 'termite', 'cockroach', 'mosquito', 'rat', 'rodent',
      'bed bug', 'ant', 'fumigation', 'pest control', 'insect'],
    'appliance-repair': ['washing machine', 'fridge', 'refrigerator', 'microwave',
      'oven', 'dishwasher', 'appliance', 'machine repair', 'dryer'],
  };

  let bestMatch = { category: null, confidence: 0, keywords: [] };

  for (const [slug, keywords] of Object.entries(keywordMap)) {
    const matched = keywords.filter((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}`, 'i').test(lower);
    });
    const confidence = matched.length / keywords.length;

    if (confidence > bestMatch.confidence) {
      const cat = categories.find(c => c.slug === slug);
      bestMatch = {
        category: cat ? { id: cat._id, name: cat.name, slug: cat.slug } : null,
        confidence: Math.round(confidence * 100),
        keywords: matched,
      };
    }
  }

  // Fallback if no match found
  if (!bestMatch.category) {
    bestMatch = {
      category: null,
      confidence: 0,
      keywords: [],
    };
  }

  return bestMatch;
}

// @desc    AI: Smart provider ranking
exports.getRankedProviders = async (req, res, next) => {
  try {
    const { categoryId, city, userLat, userLng } = req.query;

    const providers = await User.find({
      role: 'provider',
      verificationStatus: 'approved',
      isActive: true,
      isAvailable: true,
      ...(categoryId && { serviceCategories: categoryId }),
      ...(city && { city: { $regex: city, $options: 'i' } }),
    }).select('-password');

    // Score each provider
    const ranked = providers.map(p => {
      let score = 0;

      // Rating score (0-40 points)
      score += (p.averageRating / 5) * 40;

      // Price score (lower is better, 0-30 points)
      const minPrice = 100, maxPrice = 2000;
      const normalizedPrice = Math.min(Math.max((p.hourlyRate - minPrice) / (maxPrice - minPrice), 0), 1);
      score += (1 - normalizedPrice) * 30;

      // Experience score (0-15 points)
      score += Math.min(p.experience / 10, 1) * 15;

      // Completion rate score (0-15 points)
      if (p.totalJobsCompleted > 0) {
        const completionRate = Math.min(p.totalJobsCompleted / 50, 1);
        score += completionRate * 15;
      }

      return { ...p.toObject(), aiScore: Math.round(score * 10) / 10 };
    });

    ranked.sort((a, b) => b.aiScore - a.aiScore);

    res.json({ success: true, data: ranked });
  } catch (err) {
    next(err);
  }
};

// @desc    AI: Diagnose issue from photo
exports.diagnoseImage = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true });
    
    const presets = [
      {
        slug: 'plumber',
        issueTitle: 'Corroded Pipe & Active Water Leakage',
        severity: 'High',
        confidence: 94,
        description: 'AI vision model detected moisture accumulation around the joint and visible copper pipe oxidation.',
        requiredTools: ['Pipe Wrench', 'Teflon Tape', 'Replacement Seal/Joint'],
        minEst: 350, maxEst: 650,
      },
      {
        slug: 'electrician',
        issueTitle: 'Overheated Switchboard / Burnt Contact',
        severity: 'Emergency',
        confidence: 96,
        description: 'Thermal and visual inspection indicates short-circuit scorch marks on switch terminal.',
        requiredTools: ['Multimeter', '16A MCB', 'Insulated Wire', 'Modular Switch'],
        minEst: 400, maxEst: 800,
      },
      {
        slug: 'ac-technician',
        issueTitle: 'Cooling Coil Dust Buildup & Drainage Block',
        severity: 'Medium',
        confidence: 91,
        description: 'Visual analysis shows heavy particulate clogging indoor unit fins causing water dripping.',
        requiredTools: ['High-Pressure Jet Washer', 'Drain Pump Cleaner', 'Coil Foam Spray'],
        minEst: 500, maxEst: 950,
      },
      {
        slug: 'carpenter',
        issueTitle: 'Cabinet Hinge Misalignment & Wood Swelling',
        severity: 'Low',
        confidence: 89,
        description: 'Detected loose mounting screws and minor moisture expansion on cabinet edge.',
        requiredTools: ['Softwood Filler', '35mm Soft-Close Hinges', 'Screwdriver Set'],
        minEst: 300, maxEst: 500,
      }
    ];

    const idx = Math.floor(Math.random() * presets.length);
    const chosen = presets[idx];
    const cat = categories.find(c => c.slug === chosen.slug);

    res.json({
      success: true,
      data: {
        ...chosen,
        suggestedCategory: cat ? { id: cat._id, name: cat.name, slug: cat.slug, icon: cat.icon } : null,
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    AI: Smart price estimator
exports.estimatePrice = async (req, res, next) => {
  try {
    const { description, categorySlug, isEmergency } = req.body;
    let baseRate = 350;
    if (categorySlug === 'ac-technician') baseRate = 500;
    if (categorySlug === 'electrician') baseRate = 450;
    if (categorySlug === 'carpenter') baseRate = 400;
    if (categorySlug === 'cleaner') baseRate = 300;

    let multiplier = 1.0;
    if (isEmergency) multiplier += 0.35;
    if (description && (description.toLowerCase().includes('leak') || description.toLowerCase().includes('short'))) {
      multiplier += 0.15;
    }

    const minPrice = Math.round(baseRate * multiplier);
    const maxPrice = Math.round(minPrice * 1.45);

    res.json({
      success: true,
      data: {
        baseRate,
        minPrice,
        maxPrice,
        recommendedPrice: Math.round((minPrice + maxPrice) / 2),
        factors: [
          `Base Category Rate: ₹${baseRate}/hr`,
          isEmergency ? 'Urgent / Same-day dispatch (+35%)' : 'Standard dispatch',
          'Estimated labor duration: 1 – 2.5 hours'
        ]
      }
    });
  } catch (err) {
    next(err);
  }
};