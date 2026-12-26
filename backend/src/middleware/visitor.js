const { HttpError } = require('../utils/httpError');

const VISITOR_ID_PATTERN = /^[a-f0-9]{32}$/;

// Each browser sends its own random ID, which scopes every read and write.
// The ID works like a password for that chat, so never log or return it.
const requireVisitor = (req, res, next) => {
  const visitorId = req.get('X-Visitor-Id') || '';

  if (!VISITOR_ID_PATTERN.test(visitorId)) {
    return next(new HttpError(400, 'A valid X-Visitor-Id header is required.'));
  }

  req.visitorId = visitorId;
  return next();
};

module.exports = { requireVisitor };
