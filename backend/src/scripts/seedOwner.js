import dotenv from "dotenv";
import mongoose from "mongoose";
import { User, USER_ROLES } from "../models/user.model.js";

dotenv.config();

async function seedOwner() {
  const mongoUri = process.env.MONGO_URI;
  const name = process.env.OWNER_NAME;
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const phone = process.env.OWNER_PHONE?.trim();
  const password = process.env.OWNER_PASSWORD;

  if (!mongoUri || !name || !email || !phone || !password) {
    console.error(
      "Missing required environment variables: MONGO_URI, OWNER_NAME, OWNER_EMAIL, OWNER_PHONE, OWNER_PASSWORD"
    );
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  const existingOwner = await User.findOne({ email });
  if (existingOwner) {
    console.log(`[seed] Owner account already exists for ${email}`);
    await mongoose.disconnect();
    return;
  }

  await User.create({
    name,
    email,
    phone,
    password,
    role: USER_ROLES.OWNER,
    isActive: true,
  });

  console.log(`[seed] Owner account created successfully for ${email}`);
  await mongoose.disconnect();
}

seedOwner().catch((err) => {
  console.error("[seed] Failed to seed owner account:", err.message);
  process.exit(1);
});
