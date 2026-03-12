const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const prisma = new PrismaClient();

// POST make offer
router.post('/', auth, async (req, res, next) => {
  try {
    const { listingId, amount, message } = req.body;
    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.status !== 'active') return res.status(400).json({ error: 'Listing is not active' });
    if (listing.sellerId === req.user.id) return res.status(400).json({ error: 'Cannot offer on your own listing' });
    const offer = await prisma.offer.create({
      data: { listingId, amount: parseInt(amount), message, buyerId: req.user.id },
      include: { buyer: { select: { id: true, name: true } }, listing: { select: { id: true, title: true, price: true } } },
    });
    res.status(201).json(offer);
  } catch (err) { next(err); }
});

// GET offers for a listing (seller only)
router.get('/listing/:listingId', auth, async (req, res, next) => {
  try {
    const listing = await prisma.listing.findUnique({ where: { id: req.params.listingId } });
    if (!listing) return res.status(404).json({ error: 'Not found' });
    if (listing.sellerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    const offers = await prisma.offer.findMany({
      where: { listingId: req.params.listingId },
      include: { buyer: { select: { id: true, name: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(offers);
  } catch (err) { next(err); }
});

// GET my offers as buyer
router.get('/mine', auth, async (req, res, next) => {
  try {
    const offers = await prisma.offer.findMany({
      where: { buyerId: req.user.id },
      include: { listing: { include: { seller: { select: { id: true, name: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(offers);
  } catch (err) { next(err); }
});

// PATCH accept / decline / counter offer (seller)
router.patch('/:id', auth, async (req, res, next) => {
  try {
    const offer = await prisma.offer.findUnique({
      where: { id: req.params.id },
      include: { listing: true },
    });
    if (!offer) return res.status(404).json({ error: 'Not found' });
    if (offer.listing.sellerId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    const { status, counterAmount } = req.body;
    if (!['accepted', 'declined', 'countered'].includes(status)) return res.status(400).json({ error: 'Invalid status' });

    const updated = await prisma.offer.update({
      where: { id: req.params.id },
      data: { status, ...(counterAmount && { amount: parseInt(counterAmount) }) },
    });

    if (status === 'accepted') {
      await prisma.listing.update({ where: { id: offer.listingId }, data: { status: 'reserved' } });
    }
    res.json(updated);
  } catch (err) { next(err); }
});

module.exports = router;
