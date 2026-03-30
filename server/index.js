require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Setup Stripe Webhook BEFORE express.json() to get raw body
let stripeHost;
if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('bogus')) {
  stripeHost = require('stripe')(process.env.STRIPE_SECRET_KEY);
} else {
  console.log('⚠️ Running Stripe in MOCK MODE');
  stripeHost = {
    webhooks: { constructEvent: (body) => ({ type: 'mock', data: { object: JSON.parse(body) } }) },
    checkout: { sessions: { create: async () => ({ id: 'mock_session', url: '#' }) } }
  };
}
const stripe = stripeHost;
const User = require('./models/User');

app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { userId, courseId } = session.metadata;

    try {
      // Fulfill the purchase by adding to user's purchasedCourses
      await User.findByIdAndUpdate(userId, {
        $addToSet: { purchasedCourses: courseId }
      });
      console.log(`Course ${courseId} unlocked for user ${userId}.`);
    } catch (err) {
      console.error('Error fulfilling order', err);
    }
  }
  res.status(200).end();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/payments', require('./routes/payments'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Personalized Learning System API running 🚀' }));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
