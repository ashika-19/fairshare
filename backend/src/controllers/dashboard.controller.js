const dashboardService = require("../services/dashboard.service");
const asyncHandler = require("../utils/asyncHandler");

const summary = asyncHandler(async (req, res) => {
  res.json(await dashboardService.getDashboard(req.user.id));
});

module.exports = { summary };
