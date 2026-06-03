const jwt = require('jsonwebtoken');

// Following REQ-001 and REQ-002
const SECRET = process.env.JWT_SECRET || require('crypto').randomBytes(64).toString('hex');
const TOKEN_EXPIRY = '15m'; // REQ-003: 15 minute expiry

function generateToken(userId, role = 'user') {
  return jwt.sign({ userId, role }, SECRET, { algorithm: 'HS256', expiresIn: TOKEN_EXPIRY });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET, { algorithms: ['HS256'] });
  } catch (error) {
    return null;
  }
}

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ error: 'Invalid token' });
  
  req.user = decoded;
  next();
}

module.exports = { generateToken, verifyToken, authMiddleware };
