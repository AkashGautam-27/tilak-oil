import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import { setAuthCookie, clearAuthCookie } from "../utils/jwt.js";
import {
  registerCustomer,
  loginUser,
  getCurrentUser,
  loginWithGoogle,
} from "../services/auth.service.js";

function validateRegisterInput(body) {
  const errors = [];
  const { name, email, phone, password } = body || {};

  if (!name || String(name).trim().length < 2) {
    errors.push({ field: "name", message: "Name must be at least 2 characters" });
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
    errors.push({ field: "email", message: "Valid email is required" });
  }
  if (!phone || !/^[0-9]{10,15}$/.test(String(phone).trim())) {
    errors.push({ field: "phone", message: "Valid phone number (10-15 digits) is required" });
  }
  if (!password || String(password).length < 8) {
    errors.push({ field: "password", message: "Password must be at least 8 characters" });
  }

  if (errors.length > 0) {
    throw new ApiError(422, "Validation failed", "VALIDATION_ERROR", errors);
  }
}

export const register = asyncHandler(async (req, res) => {
  validateRegisterInput(req.body);
  const { user, token } = await registerCustomer(req.body);
  setAuthCookie(res, token);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Registration successful",
    data: { user },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body || {});
  setAuthCookie(res, token);

  return sendSuccess(res, {
    message: "Login successful",
    data: { user },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return sendSuccess(res, {
    message: "Logout successful",
    data: null,
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);
  return sendSuccess(res, {
    message: "Authenticated user fetched",
    data: { user },
  });
});

export const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body || {};
  const { user, token } = await loginWithGoogle(credential);
  setAuthCookie(res, token);

  return sendSuccess(res, {
    message: "Google authentication successful",
    data: { user },
  });
});
