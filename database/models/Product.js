// models/Product.js - how a PRODUCT is saved in MongoDB (collection name: products)

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  category:     { type: String, required: true },
  sub:          { type: String, required: true },          // type: Comic, Car, TV ...
  quantity:     { type: String, required: true },
  price:        { type: Number, required: true, min: 0 },
  location:     { type: String, required: true, trim: true },
  description:  { type: String, default: "" },
  contactPhone: { type: String, required: true },
  image:        { type: String, default: "" },             // uploaded photo file name
  sold:         { type: Boolean, default: false },
  sellerId:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });                                   // adds createdAt and updatedAt

module.exports = mongoose.model("Product", productSchema);
