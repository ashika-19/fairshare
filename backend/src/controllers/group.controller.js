const groupService = require("../services/group.service");
const activityService = require("../services/activity.service");
const asyncHandler = require("../utils/asyncHandler");
const { parseId } = require("../middleware/validate");

const list = asyncHandler(async (req, res) => {
  res.json(await groupService.listGroups(req.user.id));
});

const getOne = asyncHandler(async (req, res) => {
  res.json(
    await groupService.getGroup(parseId(req.params.groupId), req.user.id),
  );
});

const create = asyncHandler(async (req, res) => {
  res.status(201).json(await groupService.createGroup(req.user, req.body));
});

const join = asyncHandler(async (req, res) => {
  res.json(await groupService.joinGroup(req.user, req.body.joinCode));
});

const activity = asyncHandler(async (req, res) => {
  const groupId = parseId(req.params.groupId);
  await groupService.assertMember(groupId, req.user.id);
  res.json(await activityService.listActivity(groupId));
});

module.exports = { list, getOne, create, join, activity };
