import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    shopName: { type: String, default: "Tilak Oil", trim: true },
    address: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    gstin: { type: String, default: "", trim: true, uppercase: true },
    invoicePrefix: { type: String, default: "INV", trim: true, uppercase: true },
    defaultTaxRate: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

export const Settings = mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
