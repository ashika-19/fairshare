const balanceService = require("../services/balance.service");
const asyncHandler = require("../utils/asyncHandler");
const { parseId } = require("../middleware/validate");

const balances = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  res.json(await balanceService.getBalances(groupId, req.user.id));
});

const settlements = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  res.json(await balanceService.listSettlements(groupId, req.user.id));
});

const settle = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  res
    .status(201)
    .json(await balanceService.createSettlement(groupId, req.user, req.body));
});

const exportCsv = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  const csv = await balanceService.exportGroupCsv(groupId, req.user.id);
  res.attachment(`FairShare-group-${groupId}.csv`);
  res.type("text/csv").send(csv);
});

module.exports = { balances, settlements, settle, exportCsv };
