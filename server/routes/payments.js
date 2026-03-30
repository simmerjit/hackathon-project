const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @desc  Create a checkout session for a course
// @route POST /api/payments/create-checkout-session
router.post('/create-checkout-session', protect, async (req, res) => {
  try {
    const { courseId, courseTitle, coursePrice, courseThumbnail } = req.body;
    
    // In a real app, price should be verified from DB, not from client request
    // For this prototype, we'll use the client's provided price or a default
    const amountInCents = coursePrice ? Math.round(coursePrice * 100) : 4900; // default $49.00

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: courseTitle,
              images: courseThumbnail ? [courseThumbnail] : [],
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/courses/${courseId}?success=true`,
      cancel_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/courses/${courseId}?canceled=true`,
      metadata: {
        userId: req.user._id.toString(),
        courseId: courseId,
      },
    });

    res.json({ id: session.id, url: session.url });
  } catch (err) {
    console.error("Stripe Error:", err);
    res.status(500).json({ message: 'Error creating checkout session' });
  }
});

module.exports = router;
