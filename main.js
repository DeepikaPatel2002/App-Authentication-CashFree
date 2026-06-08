require('dotenv').config();  



const express = require('express');
const cookieParser = require('cookie-parser');
const sequelize = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.set('view engine', 'ejs');

// Routes
app.use('/', authRoutes);
app.use('/payment', paymentRoutes);

//  Debug: check if Cashfree keys are loaded
console.log("Cashfree App ID:", process.env.CASHFREE_APP_ID);
console.log("Cashfree Secret Key:", process.env.CASHFREE_SECRET_KEY ? "Loaded" : "Missing");

// First check DB connection
sequelize.authenticate()
  .then(() => {
    console.log(' Database connected successfully');
    // Then sync models
    return sequelize.sync();
  })
  .then(() => {
    console.log(' Tables synced successfully');
    app.listen(4000, () => console.log(' Server running on http://localhost:4000'));
  })
  .catch(err => {
    console.error('Database error:', err);
  });

