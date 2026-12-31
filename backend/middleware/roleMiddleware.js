/**
 * Restrict route access to users with specified roles
 * @param  {...string} allowedRoles
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error('Not authorized, please log in'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(
          `Access denied. Role '${req.user.role}' is not authorized to perform this action`
        )
      );
    }

    next();
  };
};

module.exports = { authorizeRoles };
