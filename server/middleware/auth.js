import jwt from 'jsonwebtoken';

function getSecret() {
  return process.env.JWT_SECRET || 'dtii-dev-secret-change-in-production';
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
      facultyId: user.facultyId ? user.facultyId.toString() : null,
    },
    getSecret(),
    { expiresIn: '7d' }
  );
}

export function authenticate(req, res, next) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Sign in required' });
  }
  try {
    req.user = jwt.verify(h.slice(7), getSecret());
    next();
  } catch {
    return res.status(401).json({ message: 'Session expired or invalid' });
  }
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Not allowed for your role' });
    }
    next();
  };
}
