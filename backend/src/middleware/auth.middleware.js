import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AUTH_COOKIE_NAME, verifyToken } from "../utils/jwt.js";

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    throw new ApiError(401, "Authentication required", "UNAUTHORIZED");
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired session token", "INVALID_TOKEN");
  }

  const user = await User.findById(decoded.userId).select("_id name email phone role isActive");
  if (!user) {
    throw new ApiError(401, "User account no longer exists", "UNAUTHORIZED");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Account is deactivated", "ACCOUNT_DEACTIVATED");
  }

  req.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
  };

  next();
});

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required", "UNAUTHORIZED"));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to access this resource", "FORBIDDEN"));
    }
    return next();
  };
}
