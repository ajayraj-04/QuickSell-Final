// database/db.js - the MongoDB address and the connect function

const mongoose = require("mongoose");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/quicksell";

function connectDB() {
  return mongoose.connect(MONGO_URL);
}

module.exports = connectDB;
