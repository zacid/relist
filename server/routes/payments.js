const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const prisma = new PrismaClient();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// POST create checkout session
router.post('/checkout', auth, async (req, res, next) => {
  try {
    const { listingId, offerId } = req.body;
    const listing = await prisma.listing.findUnique({ where: { id: listingId }, include: { seller: true } });
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (!['active', 'reserved'].includes(listing.status)) return res.status(400).json({ error: 'Listing not available' });

    let amount = listing.price;
    if (offerId) {
      const offer = await prisma.offer.findUnique({ where: { id: offerId } });
      if (offer && offer.status === 'accepted') amount = offer.amount;
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'zar',
          product_data: { name: listing.title, images: listing.images.slice(0, 1) },
          unit_amount: amount * 100,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/listing/${listingId}`,
      metadata: { listingId, offerId: offerId || '', buyerId: req.user.id },
    });

    await prisma.transaction.create({
      data: {
        listingId, offerId: offerId || null, buyerId: req.user.id,
        stripePaymentIntentId: session.payment_intent,
        amount, status: 'pending',
      },
    }).catch(() => {}); // may already exist

    res.json({ url: session.url });
  } catch (err) { next(err); }
});

// POST Stripe webhook
router.post("/webhook", async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook error: ${err.message}`);
  }
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { listingId, buyerId } = session.metadata;
    await prisma.listing.update({ where: { id: listingId }, data: { status: 'sold' } }).catch(() => {});
    await prisma.transaction.updateMany({
      where: { listingId, buyerId },
      data: { status: 'completed' },
    }).catch(() => {});
  }
  res.json({ received: true });
});

module.exports = router;
