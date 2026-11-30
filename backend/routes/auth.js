// routes/auth.js - register, login, logout, "who am I"

const express = require("express");
const bcrypt = require("bcryptjs");
const store = require("../../database/store");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

// A small guard: use it on any route that needs a logged-in seller
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Please login first" });
  }
  next();
}

// POST /api/register
router.post("/register", asyncHandler(async function (req, res) {
  const name = (req.body.name || "").trim();
  const email = (req.body.email || "").trim().toLowerCase();
  const phone = (req.body.phone || "").trim();
  const password = req.body.password || "";

  if (!name || !email) return res.status(400).json({ error: "Name and email are required" });
  if (!/^[0-9]{10}$/.test(phone)) return res.status(400).json({ error: "Phone number must be 10 digits" });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });

  if (await store.findUserByEmail(email)) {
    return res.status(400).json({ error: "This email is already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);       // never save the real password
  await store.createUser({ name: name, email: email, phone: phone, password: hashed });
  res.json({ message: "Registered successfully. Please login." });
}));

// POST /api/login
router.post("/login", asyncHandler(async function (req, res) {
  const email = (req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";

  const user = await store.findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Wrong email or password" });
  }

  req.session.userId = user.id;                         // remember the seller
  res.json({ message: "Login success", user: { id: user.id, name: user.name } });
}));

// POST /api/logout
router.post("/logout", function (req, res) {
  req.session.destroy(function () {
    res.json({ message: "Logged out" });
  });
});

// GET /api/me  (the frontend asks: is somebody logged in?)
router.get("/me", asyncHandler(async function (req, res) {
  if (!req.session.userId) return res.json({ user: null });
  const user = await store.findUserById(req.session.userId);
  res.json({ user: user ? { id: user.id, name: user.name, phone: user.phone } : null });
}));

module.exports = router;
module.exports.requireLogin = requireLogin;
