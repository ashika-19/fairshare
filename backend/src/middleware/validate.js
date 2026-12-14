const ApiError = require("../utils/ApiError");

/** Validates req.body with a zod schema and replaces it with the cleaned data. */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return next(new ApiError(400, details[0].message, details));
  }

  req.body = result.data;
  return next();
};

const parseId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new ApiError(400, "Invalid id");
  return id;
};

module.exports = { validate, parseId };
