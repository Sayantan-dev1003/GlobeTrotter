// src/modules/auth/auth.service.js

const crypto = require("crypto");
const prisma = require("../../config/prisma");
const { hashPassword, comparePassword } = require("../../utils/hash");
const { signToken } = require("../../utils/token");
const AppError = require("../../utils/AppError");
const env = require("../../config/env");
const nodemailer = require("nodemailer");

// ─── Signup ───────────────────────────────────────────────────────────────────

const signup = async (data) => {
  const { first_name, last_name, email, password, phone_number, city, country, profile_photo_url } = data;

  // Check email uniqueness
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError("An account with this email already exists.", 409, "EMAIL_ALREADY_EXISTS");
  }

  const password_hash = await hashPassword(password);

  // Create user + preferences in a transaction
  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        first_name,
        last_name,
        email,
        password_hash,
        phone_number,
        city,
        country,
        profile_photo_url,
      },
    });

    await tx.userPreference.create({
      data: { user_id: newUser.id },
    });

    return newUser;
  });

  const token = signToken({ userId: user.id });

  return {
    user: {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone_number: user.phone_number,
      city: user.city,
      country: user.country,
      profile_photo_url: user.profile_photo_url,
      role: user.role,
    },
    token,
  };
};

// ─── Login ────────────────────────────────────────────────────────────────────

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.password_hash) {
    throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  if (!user.is_active) {
    throw new AppError("Account is deactivated. Contact support.", 401, "ACCOUNT_INACTIVE");
  }

  const passwordMatch = await comparePassword(password, user.password_hash);
  if (!passwordMatch) {
    throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
  }

  const token = signToken({ userId: user.id });

  return {
    user: {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

// ─── Forgot Password ──────────────────────────────────────────────────────────

const forgotPassword = async ({ email }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return generic response to prevent email enumeration
  if (!user) return;

  // Generate a secure random token
  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenHash = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  await prisma.user.update({
    where: { id: user.id },
    data: {
      reset_token: resetTokenHash,
      reset_token_expires: expires,
    },
  });

  // Send email
  if (env.SMTP_HOST && env.SMTP_USER) {
    try {
      const transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      });

      const resetUrl = `${env.FRONTEND_URL}/auth/reset-password?token=${resetToken}`;

      await transporter.sendMail({
        from: env.SMTP_FROM,
        to: email,
        subject: "GlobeTrotter — Password Reset",
        html: `
          <h2>Password Reset Request</h2>
          <p>Click the link below to reset your password. This link expires in 15 minutes.</p>
          <a href="${resetUrl}">${resetUrl}</a>
          <p>If you did not request this, please ignore this email.</p>
        `,
      });
    } catch (emailErr) {
      console.error("Email send error:", emailErr.message);
      // Don't fail the request if email fails — still return generic response
    }
  }
};

// ─── Reset Password ───────────────────────────────────────────────────────────

const resetPassword = async ({ token, newPassword }) => {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const user = await prisma.user.findFirst({
    where: {
      reset_token: tokenHash,
      reset_token_expires: { gt: new Date() },
    },
  });

  if (!user) {
    throw new AppError(
      "Password reset token is invalid or has expired.",
      400,
      "INVALID_RESET_TOKEN"
    );
  }

  const password_hash = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password_hash,
      reset_token: null,
      reset_token_expires: null,
    },
  });
};

module.exports = { signup, login, forgotPassword, resetPassword };
