const authService = require("../services/auth.service");
const asyncHandler = require("../utils/asyncHandler");

const register = asyncHandler(async (req, res) => {
  res.status(201).json(await authService.register(req.body));
});

const login = asyncHandler(async (req, res) => {
  res.json(await authService.login(req.body));
});

const me = asyncHandler(async (req, res) => {
  res.json(await authService.getMe(req.user.id));
});

const updateProfile = asyncHandler(async (req, res) => {
  res.json(await authService.updateProfile(req.user.id, req.body));
});

module.exports = { register, login, me, updateProfile };
