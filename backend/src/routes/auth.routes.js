import { Router } from "express";
import { OAuth2Client } from "google-auth-library";
import { register, login, logout, me, googleAuth } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { env } from "../config/env.js";
import { setAuthCookie } from "../utils/jwt.js";
import { verifyGoogleIdToken, authenticateWithGooglePayload } from "../services/auth.service.js";

const router = Router();

function getRedirectUri() {
  return process.env.GOOGLE_CALLBACK_URL || `http://localhost:${env.port}/api/v1/auth/google/callback`;
}

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleAuth);

router.get("/google", (_req, res) => {
  if (!env.googleClientId || !env.googleClientSecret) {
    return res.redirect(`${env.frontendUrl}/login?error=google_not_configured`);
  }
  const client = new OAuth2Client(env.googleClientId, env.googleClientSecret, getRedirectUri());
  const url = client.generateAuthUrl({
    access_type: "online",
    scope: ["openid", "email", "profile"],
    prompt: "select_account",
  });
  return res.redirect(url);
});

router.get("/google/callback", async (req, res) => {
  const { code } = req.query;
  if (!code) {
    return res.redirect(`${env.frontendUrl}/login?error=missing_google_code`);
  }
  try {
    const client = new OAuth2Client(env.googleClientId, env.googleClientSecret, getRedirectUri());
    const { tokens } = await client.getToken(String(code));
    const payload = await verifyGoogleIdToken(tokens.id_token);
    const { user, token } = await authenticateWithGooglePayload(payload);
    setAuthCookie(res, token);

    const dest =
      user.role === "owner" ? "/owner" : user.role === "delivery_boy" ? "/delivery/dashboard" : "/";
    return res.redirect(`${env.frontendUrl}${dest}`);
  } catch (err) {
    console.error("[google-oauth] Callback error:", err.message);
    return res.redirect(`${env.frontendUrl}/login?error=google_auth_failed`);
  }
});

router.post("/logout", logout);
router.get("/me", authenticate, me);

export default router;
