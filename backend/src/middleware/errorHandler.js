const ApiError = require("../utils/ApiError");

const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const PRISMA_ERRORS = {
  P2002: [409, "That record already exists"],
  P2003: [400, "This refers to something that does not exist"],
  P2025: [404, "Record not found"],
};

// Express recognises an error handler by its four arguments
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = err.statusCode || err.status || 500;
  let message = err.message;

  if (PRISMA_ERRORS[err.code]) {
    [status, message] = PRISMA_ERRORS[err.code];
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Request body is not valid JSON";
  }

  if (status >= 500) {
    console.error(err);
    message = "Something went wrong on the server";
  }

  return res.status(status).json({ message, details: err.details });
};

module.exports = { notFound, errorHandler };
