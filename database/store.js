// database/store.js - all the MongoDB work (find, add, edit, delete) is written here.
// The backend routes only call these functions.

const mongoose = require("mongoose");
const User = require("./models/User");
const Product = require("./models/Product");

// MongoDB gives "_id". The frontend wants "id". This changes it.
function clean(doc) {
  if (!doc) return null;
  const obj = Object.assign({}, doc, { id: String(doc._id) });
  delete obj._id;
  delete obj.__v;
  if (obj.sellerId) obj.sellerId = String(obj.sellerId);
  return obj;
}

// Search words may have special characters like ( or *, so make them safe for a search pattern
function safeText(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ================= USER functions =================

async function findUserByEmail(email) {
  return clean(await User.findOne({ email: email }).lean());
}

async function findUserById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return clean(await User.findById(id).lean());
}

async function createUser(data) {
  const user = await User.create(data);
  return clean(user.toObject());
}

// ================= PRODUCT functions =================

// Products for the Browse page. Sold products are hidden. Newest first.
async function getProducts(filter) {
  const query = { sold: false };

  if (filter.category) {
    query.category = filter.category;
    if (filter.sub) query.sub = filter.sub;
  }
  if (filter.q)     query.name = { $regex: safeText(filter.q), $options: "i" };        // i = ignore capital letters
  if (filter.place) query.location = { $regex: safeText(filter.place), $options: "i" };

  const list = await Product.find(query).sort({ _id: -1 }).lean();
  return list.map(clean);
}

// One product, with the seller's name and email (for the details page)
async function getProductById(id) {
  if (!mongoose.isValidObjectId(id)) return null;

  const doc = await Product.findById(id).populate("sellerId", "name email").lean();
  if (!doc) return null;

  const seller = doc.sellerId;                       // populate replaced the id with the seller's data
  doc.seller = seller ? { name: seller.name, email: seller.email } : null;
  doc.sellerId = seller ? seller._id : "";
  return clean(doc);
}

async function getProductsBySeller(sellerId) {
  const list = await Product.find({ sellerId: sellerId }).sort({ _id: -1 }).lean();
  return list.map(clean);
}

async function createProduct(data) {
  const product = await Product.create(data);
  return clean(product.toObject());
}

// Update the product. Only its owner can do this.
async function updateProduct(id, sellerId, data) {
  if (!mongoose.isValidObjectId(id)) return null;
  const product = await Product.findOneAndUpdate(
    { _id: id, sellerId: sellerId },
    data,
    { new: true }                                    // give back the updated product
  ).lean();
  return clean(product);
}

async function toggleSold(id, sellerId) {
  if (!mongoose.isValidObjectId(id)) return null;
  const product = await Product.findOne({ _id: id, sellerId: sellerId });
  if (!product) return null;
  product.sold = !product.sold;                      // sold <-> available
  await product.save();
  return clean(product.toObject());
}

async function deleteProduct(id, sellerId) {
  if (!mongoose.isValidObjectId(id)) return false;
  const result = await Product.deleteOne({ _id: id, sellerId: sellerId });
  return result.deletedCount === 1;
}

module.exports = {
  findUserByEmail, findUserById, createUser,
  getProducts, getProductById, getProductsBySeller,
  createProduct, updateProduct, toggleSold, deleteProduct
};
