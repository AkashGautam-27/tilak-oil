import { Router } from "express";
import { getDBStatus } from "../config/db.js";
import { sendSuccess } from "../utils/apiResponse.js";

const router = Router();

router.get("/", (_req, res) => {
  return sendSuccess(res, {
    message: "Tilak Oil API is running",
    data: {
      service: "tilak-oil-backend",
      database: getDBStatus(),
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
