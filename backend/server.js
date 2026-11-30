// backend/server.js - connects to MongoDB, then starts the website. Run it with:  npm start

const express = require("express");
const session = require("express-session");
const path = require("path");

const connectDB = require("../database/db");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");

const app = express();
const PORT = process.env.PORT || 3000;

// 0. CORS: lets the pages opened with Live Server (port 5500) talk to this server (port 3000)
app.use(function (req, res, next) {
  const origin = req.headers.origin || "";
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Access-Control-Allow-Credentials", "true");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// 1. Read JSON data sent by the frontend (login, register)
app.use(express.json());

// 2. Sessions: the server remembers who is logged in (using a cookie)
app.use(session({
  secret: "quicksell-secret-key",
  resave: false,
  saveUninitialized: false
}));

// 3. Our API routes (the frontend calls these with fetch)
app.use("/api", authRoutes);
app.use("/api/products", productRoutes);

// 4. Uploaded product photos
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 5. The frontend files (html, css, js, images)
app.use(express.static(path.join(__dirname, "..", "frontend")));

// 6. Error handler: any error from the routes comes here
app.use(function (err, req, res, next) {
  console.log("Error: " + err.message);
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "Photo must be less than 2 MB" });
  }
  res.status(500).json({ error: "Server error. Please try again." });
});

// 7. Connect to the database first, then start the server
connectDB()
  .then(function () {
    console.log("MongoDB connected");
    app.listen(PORT, function () {
      console.log("QuickSell running at http://localhost:" + PORT);
    });
  })
  .catch(function (err) {
    console.log("Could not connect to MongoDB: " + err.message);
    console.log("Check that MongoDB is running (Windows Services -> MongoDB Server -> Start).");
  });
