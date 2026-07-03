import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// @desc  Create a Stripe PaymentIntent for the given amount
// @route POST /api/payment/create-payment-intent
export const createPaymentIntent = async (req, res) => {
  try {
    const { amount } = req.body; // amount in the base currency unit (e.g. rupees/dollars)

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe expects smallest currency unit
      currency: "usd", // change to "inr" if using Razorpay-style INR pricing
      automatic_payment_methods: { enabled: true },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
