// routes/products.js - list, add, edit, sold, delete products

const express = require("express");
const multer = require("multer");
const path = require("path");
const store = require("../../database/store");
const requireLogin = require("./auth").requireLogin;
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

// ---------- Photo upload settings (multer) ----------
const storage = multer.diskStorage({
  destination: path.join(__dirname, "..", "uploads"),
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname).toLowerCase());   // example: 1732790000000.jpg
  }
});
const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 },                                    // max 2 MB
  fileFilter: function (req, file, cb) {
    cb(null, file.mimetype.startsWith("image/"));                           // only images
  }
});

// Check the form data. Returns an error text, or "" if everything is fine.
function checkProduct(b) {
  if (!b.name || !b.category || !b.sub || !b.quantity || !b.location) return "Please fill all the fields";
  if (isNaN(Number(b.price)) || Number(b.price) < 0) return "Price must be a number";
  if (!/^[0-9]{10}$/.test(b.contactPhone || "")) return "Phone number must be 10 digits";
  return "";
}

// ---------------- Routes that need NO login ----------------

// GET /api/products?category=Books&sub=Comic&q=old&place=chennai
router.get("/", asyncHandler(async function (req, res) {
  res.json(await store.getProducts(req.query));
}));

// ---------------- Routes for the logged-in seller ----------------
// (these are written BEFORE "/:id" so that "mine" is not treated as an id)

// GET /api/products/mine
router.get("/mine", requireLogin, asyncHandler(async function (req, res) {
  res.json(await store.getProductsBySeller(req.session.userId));
}));

// POST /api/products  (add new product)
router.post("/", requireLogin, upload.single("image"), asyncHandler(async function (req, res) {
  const error = checkProduct(req.body);
  if (error) return res.status(400).json({ error: error });

  const product = await store.createProduct({
    name: req.body.name.trim(),
    category: req.body.category,
    sub: req.body.sub,
    quantity: req.body.quantity.trim(),
    price: Number(req.body.price),
    location: req.body.location.trim(),
    description: (req.body.description || "").trim(),
    contactPhone: req.body.contactPhone,
    image: req.file ? req.file.filename : "",
    sellerId: req.session.userId
  });
  res.json({ message: "Product added", product: product });
}));

// PUT /api/products/:id  (edit)
router.put("/:id", requireLogin, upload.single("image"), asyncHandler(async function (req, res) {
  const error = checkProduct(req.body);
  if (error) return res.status(400).json({ error: error });

  const changes = {
    name: req.body.name.trim(),
    category: req.body.category,
    sub: req.body.sub,
    quantity: req.body.quantity.trim(),
    price: Number(req.body.price),
    location: req.body.location.trim(),
    description: (req.body.description || "").trim(),
    contactPhone: req.body.contactPhone
  };
  if (req.file) changes.image = req.file.filename;      // change the photo only if a new one is chosen

  const product = await store.updateProduct(req.params.id, req.session.userId, changes);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json({ message: "Product updated", product: product });
}));

// PATCH /api/products/:id/sold  (sold <-> available)
router.patch("/:id/sold", requireLogin, asyncHandler(async function (req, res) {
  const product = await store.toggleSold(req.params.id, req.session.userId);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json({ message: "Status changed", product: product });
}));

// DELETE /api/products/:id
router.delete("/:id", requireLogin, asyncHandler(async function (req, res) {
  const done = await store.deleteProduct(req.params.id, req.session.userId);
  if (!done) return res.status(404).json({ error: "Product not found" });
  res.json({ message: "Product deleted" });
}));

// ---------------- One product (details page) ----------------
// GET /api/products/:id
router.get("/:id", asyncHandler(async function (req, res) {
  const product = await store.getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
}));

module.exports = router;
