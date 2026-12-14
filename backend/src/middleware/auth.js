const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/env");
const ApiError = require("../utils/ApiError");

const requireAuth = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new ApiError(401, "Please log in to continue"));
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: Number(payload.sub), name: payload.name };
    return next();
  } catch {
    return next(
      new ApiError(401, "Your session has expired. Please log in again"),
    );
  }
};

module.exports = requireAuth;
