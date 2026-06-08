const { Cashfree, CFEnvironment } = require('cashfree-pg');
const Order = require('../models/Order');
const User = require('../models/User');

const cashfree = new Cashfree(
  CFEnvironment.SANDBOX, // use CFEnvironment.PRODUCTION when going live
  process.env.CASHFREE_APP_ID,
  process.env.CASHFREE_SECRET_KEY
);

//  Create order and return paymentSessionId
exports.processPayment = async (req, res) => {
  const orderId = `order_${Date.now()}`;

  try {
    await Order.create({ orderId, userId: req.user.id, status: 'PENDING' });

    const request = {
      order_amount: 1.00,
      order_currency: 'INR',
      order_id: orderId,
      customer_details: {
        customer_id: String(req.user.id),
        customer_email: req.user.email,
        customer_phone: '9876543210'
      },
      order_meta: {
        return_url: `http://localhost:4000/payment/payment-status/${orderId}`
      }
    };

    const response = await cashfree.PGCreateOrder(request);

    res.json({ paymentSessionId: response.data.payment_session_id });
  } catch (err) {
    console.error("Payment error:", err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data || err.message });
  }
};

// Fetch payment status by orderId
exports.getPaymentStatus = async (req, res) => {
  const { orderId } = req.params;

  try {
    const payment = await cashfree.PGOrderFetchPayments(orderId);

    if (!payment.data || payment.data.length === 0) {
      return res.send("No payment found for this order.");
    }

    const status = payment.data[0].payment_status;

    if (status === 'SUCCESS') {
      await Order.update({ status: 'SUCCESSFUL' }, { where: { orderId } });

      await User.update({ isPremium: true }, { where: { id: req.user.id } });
      res.send('Transaction successful! You are now premium.');
    }
     else if (status === 'FAILED') {
      await Order.update({ status: 'FAILED' }, { where: { orderId } });
      res.send('Transaction failed. Please try again.');
    }
     else {
      await Order.update({ status }, { where: { orderId } });
      res.send(`Transaction status: ${status}`);
    }

  }
   catch (err) {
    console.error("Status check error:", err.message);
    res.status(500).json({ error: err.message });
  }
};

//  Optional: render payment page
exports.getPaymentPage = (req, res) => {
  res.render('payment'); 
};

