const expenseService = require("../services/expense.service");
const asyncHandler = require("../utils/asyncHandler");
const { parseId } = require("../middleware/validate");

const list = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  res.json(await expenseService.listExpenses(groupId, req.user.id));
});

const create = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  res
    .status(201)
    .json(await expenseService.createExpense(groupId, req.user, req.body));
});

const update = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  const expenseId = parseId(req.params.expenseId);
  res.json(
    await expenseService.updateExpense(groupId, expenseId, req.user, req.body),
  );
});

const remove = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  const expenseId = parseId(req.params.expenseId);
  await expenseService.deleteExpense(groupId, expenseId, req.user);
  res.status(204).end();
});

module.exports = { list, create, update, remove };
