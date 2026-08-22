// src/utils/response.js
// Standard API response helpers

/**
 * Send a successful JSON response
 * @param {import('express').Response} res
 * @param {*} data
 * @param {number} statusCode
 * @param {object} [meta] - optional pagination/summary meta
 */
const sendSuccess = (res, data, statusCode = 200, meta = undefined) => {
  const body = { success: true, data };
  if (meta !== undefined) body.meta = meta;
  return res.status(statusCode).json(body);
};

/**
 * Send an error JSON response
 * @param {import('express').Response} res
 * @param {string} code - machine-readable error code
 * @param {string} message - human-readable message
 * @param {number} statusCode
 * @param {Array} [details] - optional validation details
 */
const sendError = (res, code, message, statusCode = 400, details = undefined) => {
  const body = { success: false, error: { code, message } };
  if (details !== undefined) body.error.details = details;
  return res.status(statusCode).json(body);
};

module.exports = { sendSuccess, sendError };
