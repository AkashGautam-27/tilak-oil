import { OAuth2Client } from "google-auth-library";
import { User, USER_ROLES } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { signToken } from "../utils/jwt.js";
import { env } from "../config/env.js";

const googleClient = new OAuth2Client(env.googleClientId || undefined);

function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function registerCustomer({ name, email, phone, password }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists", "EMAIL_EXISTS");
  }

  // Strictly enforce customer role for all public registrations
  const user = await User.create({
    name: String(name || "").trim(),
    email: normalizedEmail,
    phone: String(phone || "").trim(),
    password,
    role: USER_ROLES.CUSTOMER,
    isActive: true,
  });

  const token = signToken({ userId: user._id.toString(), role: user.role });

  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = String(email || "").trim().toLowerCase();

  if (!normalizedEmail || !password) {
    throw new ApiError(400, "Email and password are required", "VALIDATION_ERROR");
  }

  const user = await User.findOne({ email: normalizedEmail }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been deactivated. Contact the shop owner.", "ACCOUNT_DEACTIVATED");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const token = signToken({ userId: user._id.toString(), role: user.role });

  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found", "USER_NOT_FOUND");
  }
  if (!user.isActive) {
    throw new ApiError(403, "Account is deactivated", "ACCOUNT_DEACTIVATED");
  }
  return sanitizeUser(user);
}

export async function verifyGoogleIdToken(idToken) {
  if (!env.googleClientId) {
    throw new ApiError(500, "Google OAuth is not configured on the server", "GOOGLE_NOT_CONFIGURED");
  }
  if (!idToken) {
    throw new ApiError(400, "Google ID token is required", "VALIDATION_ERROR");
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
  } catch {
    throw new ApiError(401, "Invalid Google authentication token", "INVALID_GOOGLE_TOKEN");
  }

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    throw new ApiError(401, "Invalid Google token payload", "INVALID_GOOGLE_TOKEN");
  }
  if (!payload.email_verified) {
    throw new ApiError(403, "Google email address is not verified", "EMAIL_NOT_VERIFIED");
  }

  return {
    googleId: payload.sub,
    email: String(payload.email).trim().toLowerCase(),
    name: String(payload.name || payload.email.split("@")[0]).trim(),
  };
}

export async function authenticateWithGooglePayload({ googleId, email, name }) {
  let user = await User.findOne({ $or: [{ googleId }, { email }] });

  if (user) {
    if (!user.isActive) {
      throw new ApiError(403, "Your account has been deactivated. Contact the shop owner.", "ACCOUNT_DEACTIVATED");
    }

    // Link googleId to existing account without modifying its role
    if (!user.googleId) {
      user.googleId = googleId;
      await user.save();
    }
  } else {
    // New Google users can only ever be created as customers
    user = await User.create({
      name,
      email,
      authProvider: "google",
      googleId,
      role: USER_ROLES.CUSTOMER,
      isActive: true,
    });
  }

  const token = signToken({ userId: user._id.toString(), role: user.role });

  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function loginWithGoogle(idToken) {
  const payload = await verifyGoogleIdToken(idToken);
  return authenticateWithGooglePayload(payload);
}
