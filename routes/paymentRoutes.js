const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const verifyToken = require('../middleware/authMiddleware');

//  Either define getPaymentPage or remove this line
router.get('/', verifyToken, paymentController.getPaymentPage);

router.post('/pay', verifyToken, paymentController.processPayment);
router.get('/payment-status/:orderId', verifyToken, paymentController.getPaymentStatus);

module.exports = router;
