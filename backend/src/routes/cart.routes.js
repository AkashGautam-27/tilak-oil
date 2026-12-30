import { Router } from "express";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { Inventory } from "../models/inventory.model.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

const router = Router();
router.use(authenticate, authorize("customer"));

async function buildCartResponse(customerId) {
  const cart = await Cart.findOne({ customerId }).lean();
  if (!cart || !cart.items.length) {
    return { items: [], itemCount: 0, subtotal: 0 };
  }

  const productIds = [...new Set(cart.items.map((i) => i.productId.toString()))];
  const skus = cart.items.map((i) => i.variantSku);

  const [products, invRecords] = await Promise.all([
    Product.find({ _id: { $in: productIds }, isActive: true }).lean(),
    Inventory.find({ variantSku: { $in: skus } }).lean(),
  ]);

  const productMap = Object.fromEntries(products.map((p) => [p._id.toString(), p]));
  const stockMap = Object.fromEntries(invRecords.map((r) => [r.variantSku, r.availableQty]));

  let subtotal = 0;
  let itemCount = 0;
  const enrichedItems = [];

  for (const item of cart.items) {
    const product = productMap[item.productId.toString()];
    if (!product) continue;

    const variant = (product.variants || []).find(
      (v) => v.sku === item.variantSku && v.isActive !== false
    );
    const unitPrice = variant ? variant.sellingPrice : product.sellingPrice;
    const mrp = variant ? variant.mrp : product.mrp;
    const lineTotal = Math.round(unitPrice * item.qty * 100) / 100;
    const availableQty = stockMap[item.variantSku] ?? 0;

    subtotal += lineTotal;
    itemCount += item.qty;

    enrichedItems.push({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      variantName: variant ? variant.name : "Standard",
      variantSku: item.variantSku,
      image: product.images?.[0]?.url || "",
      qty: item.qty,
      mrp,
      unitPrice,
      lineTotal,
      availableQty,
      inStock: availableQty >= item.qty,
    });
  }

  return {
    items: enrichedItems,
    itemCount,
    subtotal: Math.round(subtotal * 100) / 100,
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const data = await buildCartResponse(req.user.id);
    return sendSuccess(res, { message: "Cart fetched", data });
  })
);

router.post(
  "/items",
  asyncHandler(async (req, res) => {
    const { productId, variantSku, qty = 1 } = req.body || {};
    const quantity = Number(qty);
    if (!productId || Number.isNaN(quantity) || quantity < 1) {
      throw new ApiError(422, "Valid productId and qty (>= 1) are required", "VALIDATION_ERROR");
    }

    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) throw new ApiError(404, "Product not found or inactive", "PRODUCT_NOT_FOUND");

    const sku = String(variantSku || product.sku).trim().toUpperCase();
    const inv = await Inventory.findOne({ variantSku: sku });
    const available = inv?.availableQty ?? 0;

    let cart = await Cart.findOne({ customerId: req.user.id });
    if (!cart) cart = new Cart({ customerId: req.user.id, items: [] });

    const existing = cart.items.find((i) => i.variantSku === sku);
    const nextQty = (existing ? existing.qty : 0) + quantity;

    if (available > 0 && nextQty > available) {
      throw new ApiError(409, `Only ${available} unit(s) available in stock`, "INSUFFICIENT_STOCK");
    }
    if (available === 0) {
      throw new ApiError(409, "This item is currently out of stock", "OUT_OF_STOCK");
    }

    if (existing) {
      existing.qty = nextQty;
    } else {
      cart.items.push({ productId: product._id, variantSku: sku, qty: quantity });
    }

    await cart.save();
    const data = await buildCartResponse(req.user.id);
    return sendSuccess(res, { statusCode: 201, message: "Item added to cart", data });
  })
);

router.put(
  "/items/:variantSku",
  asyncHandler(async (req, res) => {
    const sku = String(req.params.variantSku).trim().toUpperCase();
    const quantity = Number(req.body?.qty);
    if (Number.isNaN(quantity) || quantity < 1) {
      throw new ApiError(422, "Quantity must be at least 1", "VALIDATION_ERROR");
    }

    const inv = await Inventory.findOne({ variantSku: sku });
    const available = inv?.availableQty ?? 0;
    if (quantity > available) {
      throw new ApiError(409, `Only ${available} unit(s) available in stock`, "INSUFFICIENT_STOCK");
    }

    const cart = await Cart.findOne({ customerId: req.user.id });
    if (!cart) throw new ApiError(404, "Cart not found", "CART_NOT_FOUND");
    const item = cart.items.find((i) => i.variantSku === sku);
    if (!item) throw new ApiError(404, "Item not in cart", "ITEM_NOT_FOUND");

    item.qty = quantity;
    await cart.save();
    const data = await buildCartResponse(req.user.id);
    return sendSuccess(res, { message: "Cart updated", data });
  })
);

router.delete(
  "/items/:variantSku",
  asyncHandler(async (req, res) => {
    const sku = String(req.params.variantSku).trim().toUpperCase();
    const cart = await Cart.findOne({ customerId: req.user.id });
    if (cart) {
      cart.items = cart.items.filter((i) => i.variantSku !== sku);
      await cart.save();
    }
    const data = await buildCartResponse(req.user.id);
    return sendSuccess(res, { message: "Item removed from cart", data });
  })
);

router.delete(
  "/",
  asyncHandler(async (req, res) => {
    await Cart.findOneAndUpdate({ customerId: req.user.id }, { $set: { items: [] } });
    return sendSuccess(res, { message: "Cart cleared", data: { items: [], itemCount: 0, subtotal: 0 } });
  })
);

export default router;
