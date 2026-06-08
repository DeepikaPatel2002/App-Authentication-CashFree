
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ username, email, password: hashed });
    res.redirect('/login');
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).send('Error during signup: ' + err.message);
  }
};


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

  const user = await User.findOne({ where: { email } });

    if (!user) return res.status(404).send('User not found');

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).send('Invalid credentials');

  const token = jwt.sign({ id: user.id }, 'secretkey');

  res.cookie('token', token);
  res.redirect('/payment');
} 
catch (err) {
  console.error('Login error:', err);
  res.status(500).send('Error during login: ' + err.message);
}
};