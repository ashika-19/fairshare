const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");
const { JWT_SECRET, JWT_EXPIRES_IN } = require("../config/env");
const ApiError = require("../utils/ApiError");

const publicFields = { id: true, name: true, email: true, upiId: true };

const toPublicUser = ({ id, name, email, upiId }) => ({
  id,
  name,
  email,
  upiId,
});

const signToken = (user) =>
  jwt.sign({ name: user.name }, JWT_SECRET, {
    subject: String(user.id),
    expiresIn: JWT_EXPIRES_IN,
  });

const register = async ({ name, email, password, upiId }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing)
    throw new ApiError(409, "An account with this email already exists");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, upiId: upiId || null },
  });

  return { token: signToken(user), user: toPublicUser(user) };
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) throw new ApiError(401, "Incorrect email or password");

  return { token: signToken(user), user: toPublicUser(user) };
};

const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicFields,
  });
  if (!user) throw new ApiError(401, "Account not found. Please log in again");
  return user;
};

const updateProfile = (userId, { upiId }) =>
  prisma.user.update({
    where: { id: userId },
    data: { upiId: upiId || null },
    select: publicFields,
  });

module.exports = { register, login, getMe, updateProfile };
