// src/modules/users/users.controller.js

const usersService = require("./users.service");
const { sendSuccess } = require("../../utils/response");
const { clearTokenCookie } = require("../../utils/token");

const getMe = async (req, res, next) => {
  try {
    const user = await usersService.getMe(req.user.id);
    return sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const user = await usersService.updateMe(req.user.id, req.validatedBody);
    return sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
};

const updatePreferences = async (req, res, next) => {
  try {
    const prefs = await usersService.updatePreferences(req.user.id, req.validatedBody);
    return sendSuccess(res, prefs);
  } catch (err) {
    next(err);
  }
};

const deleteMe = async (req, res, next) => {
  try {
    await usersService.deleteMe(req.user.id);
    clearTokenCookie(res);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, updateMe, updatePreferences, deleteMe };
