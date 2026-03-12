const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const prisma = new PrismaClient();

const CATEGORIES = ['Electronics','Clothing & Accessories','Furniture & Home','Books & Media','Sports & Outdoors','Toys & Games','Vehicles & Parts','Garden & Tools','Art & Collectibles','Other'];
const CONDITIONS = ['Like new','Good','Fair'];

// GET all listings with search/filter
router.get('/', async (req, res, next) => {
  try {
    const { search, category, condition, minPrice, maxPrice, location, page = 1, limit = 20 } = req.query;
    const where = { status: 'active' };
    if (category) where.category = category;
    if (condition) where.condition = condition;
    if (location) where.location = { contains: location, mode: 'insensitive' };
    if (minPrice || maxPrice) where.price = {};
    if (minPrice) where.price.gte = parseInt(minPrice);
    if (maxPrice) where.price.lte = parseInt(maxPrice);
    if (search) where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where, skip: (page - 1) * limit, take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: { seller: { select: { id: true, name: true, avatarUrl: true } } },
      }),
      prisma.listing.count({ where }),
    ]);
    res.json({ listings, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// GET single listing
router.get('/:id', async (req, res, next) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: req.params.id },
      include: {
        seller: { select: { id: true, name: true, avatarUrl: true, createdAt: true } },
        _count: { select: { offers: true } },
      },
    });
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    res.json(listing);
  } catch (err) { next(err); }
});

// POST create listing
router.post('/', auth, upload.array('images', 8), async (req, res, next) => {
  try {
    const { title, description, price, category, condition, location } = req.body;
    if (!title || !price || !category || !condition || !location) return res.status(400).json({ error: 'Missing required fields' });
    if (!CATEGORIES.includes(category)) return res.status(400).json({ error: 'Invalid category' });
    if (!CONDITIONS.includes(condition)) return res.status(400).json({ error: 'Invalid condition' });
    const images = req.files ? req.files.map(f => f.path) : [];
    const listing = await prisma.listing.create({
      data: { title, description, price: parseInt(price), category, condition, location, images, sellerId: req.user.id },
      include: { seller: { select: { id: true, name: true } } },
    });
    res.status(201).json(listing);
  } catch (err) { next(err); }
});

// PATCH update listing
router.patch('/:id', auth, async (req, res, next) => {
  try {
    const listing = await prisma.listing.findUnique({ where: { id: req.params.id } });
    if (!listing) return res.status(404).json({ error: 'Not found' });
    if (listing.sellerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    const { title, description, price, category, condition, location, status } = req.body;
    const updated = await prisma.listing.update({
      where: { id: req.params.id },
      data: { ...(title && { title }), ...(description && { description }), ...(price && { price: parseInt(price) }), ...(category && { category }), ...(condition && { condition }), ...(location && { location }), ...(status && { status }) },
    });
    res.json(updated);
  } catch (err) { next(err); }
});

// DELETE listing
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const listing = await prisma.listing.findUnique({ where: { id: req.params.id } });
    if (!listing) return res.status(404).json({ error: 'Not found' });
    if (listing.sellerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    await prisma.listing.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
