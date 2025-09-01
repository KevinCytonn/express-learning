const jwt = require('jsonwebtoken');
const SECRET = 'supersecretkey';

function authMiddleware(req, res, next) {
  const token = req.cookies?.token || req.headers['authorization'] || req.query.token;
  if (!token) return res.redirect('/login');

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.redirect('/login');
  }
}

module.exports = authMiddleware;
