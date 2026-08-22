// src/utils/token.js
// JWT sign and verify helpers — token stored in HTTP-only cookie

const jwt = require("jsonwebtoken");
const env = require("../config/env");

/**
 * Sign a JWT token
 * @param {object} payload - Data to encode
 * @returns {string} signed JWT
 */
const signToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

/**
 * Verify a JWT token
 * @param {string} token
 * @returns {object} decoded payload
 */
const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};

/**
 * Set the JWT as an HTTP-only cookie on the response
 * @param {import('express').Response} res
 * @param {string} token
 */
const setTokenCookie = (res, token) => {
  const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

  res.cookie("access_token", token, {
    httpOnly: true,                       // Cannot be read by JS — prevents XSS
    secure: env.COOKIE_SECURE,           // true in production (HTTPS only)
    sameSite: env.COOKIE_SAME_SITE,      // CSRF protection
    maxAge,
    path: "/",
  });
};

/**
 * Clear the auth cookie (logout)
 * @param {import('express').Response} res
 */
const clearTokenCookie = (res) => {
  res.clearCookie("access_token", {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: "/",
  });
};

module.exports = { signToken, verifyToken, setTokenCookie, clearTokenCookie };
