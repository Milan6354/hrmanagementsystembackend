function authorizeRole(...allowed) {
  return (req, res, next) => {
    if (!req.user || !allowed.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
}

module.exports = authorizeRole;

function selfOrAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const isAdmin = req.user.role === 'admin';
  const isSelf = String(req.user.id) === String(req.params.id);
  if (!isAdmin && !isSelf) return res.status(403).json({ error: 'Forbidden' });
  return next();
}

module.exports.selfOrAdmin = selfOrAdmin;


