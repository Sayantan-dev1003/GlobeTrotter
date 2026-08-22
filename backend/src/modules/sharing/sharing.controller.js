// src/modules/sharing/sharing.controller.js

const sharingService = require("./sharing.service");
const { sendSuccess } = require("../../utils/response");

const createShare = async (req, res, next) => {
  try {
    const share = await sharingService.createShare(
      req.params.tripId,
      req.user.id,
      req.body || {}
    );
    return sendSuccess(res, share, 201);
  } catch (err) {
    next(err);
  }
};

const listShares = async (req, res, next) => {
  try {
    const shares = await sharingService.listShares(req.params.tripId, req.user.id);
    return sendSuccess(res, shares);
  } catch (err) {
    next(err);
  }
};

const revokeShare = async (req, res, next) => {
  try {
    await sharingService.revokeShare(req.params.tripId, req.params.shareId, req.user.id);
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { createShare, listShares, revokeShare };
