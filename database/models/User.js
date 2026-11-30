// models/User.js - how a SELLER is saved in MongoDB (collection name: users)

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:    { type: String, required: true },
  password: { type: String, required: true }      // saved as a hash, never plain text
});

module.exports = mongoose.model("User", userSchema);
