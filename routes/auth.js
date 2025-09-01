const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const router = express.Router();
const SECRET = 'supersecretkey';

// Register page
router.get('/register', (req, res) => res.render('register'));

// Login page
router.get('/login', (req, res) => res.render('login'));

// Register API
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  try {
    await db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashed]);
    res.redirect('/login');
  } catch {
    res.send('User already exists');
  }
});

// Login API
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const [rows] = await db.query('SELECT * FROM users WHERE username=?', [username]);
  if (!rows.length) return res.send('User not found');

  const valid = await bcrypt.compare(password, rows[0].password);
  if (!valid) return res.send('Invalid password');

  const token = jwt.sign({ id: rows[0].id, username: rows[0].username }, SECRET);
  res.cookie('token', token);
  res.redirect('/chat');
});

module.exports = router;
