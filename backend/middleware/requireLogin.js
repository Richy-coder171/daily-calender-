// Protect routes that should only be used by a signed-in user.
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Please log in first.' });
  }

  next();
}

module.exports = requireLogin;
