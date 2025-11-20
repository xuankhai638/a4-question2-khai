/******************************************************************************
***
* ITE5315 – Assignment 4 (Q1 + Q2)
* I declare that this assignment is my own work in accordance with Humber Academic Policy.
* No part of this assignment has been copied manually or electronically from any other source
* (including web sites) or distributed to other students.
*
* Name: DAO Xuan Khai   Student ID: N01672852   Date: 2025-11-19
*
*
******************************************************************************/

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const exphbs = require("express-handlebars");

const app = express();

// -------- Middleware --------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// -------- View Engine (Handlebars cho Q2) --------
app.engine(
  ".hbs",
  exphbs.engine({
    extname: ".hbs",
    defaultLayout: "main",
  })
);
app.set("view engine", ".hbs");
app.set("views", "./views");

// -------- MongoDB Atlas connect (chung cho Q1 + Q2) --------
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");
    console.log("📂 Using database:", mongoose.connection.name);
    console.log("🚀 Server running at http://localhost:" + process.env.PORT);
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
  });

/* =======================================================
   Q1 – EMPLOYEE MODEL + ROUTES (API ONLY)
======================================================= */

const EmployeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  salary: { type: Number, required: true },
  age: { type: Number, required: true },
});

const Employee = mongoose.model("Employee", EmployeeSchema, "employees");

// POST /api/employees – Insert
app.post("/api/employees", async (req, res) => {
  try {
    const { name, salary, age } = req.body;
    const emp = await Employee.create({ name, salary, age });
    res.status(201).json({
      message: "Employee created successfully",
      data: emp,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/employees – All
app.get("/api/employees", async (req, res) => {
  try {
    const emps = await Employee.find();
    res.json(emps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/employees/:id – By ID
app.get("/api/employees/:id", async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: "Employee not found" });
    res.json(emp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/employees/:id – Update
app.put("/api/employees/:id", async (req, res) => {
  try {
    const { name, salary, age } = req.body;
    const updated = await Employee.findByIdAndUpdate(
      req.params.id,
      { name, salary, age },
      { new: true, runValidators: true }
    );
    if (!updated)
      return res.status(404).json({ message: "Employee not found" });

    res.json({
      message: "Employee updated successfully",
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/employees/:id
app.delete("/api/employees/:id", async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res.status(404).json({ message: "Employee not found" });

    res.json({ message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =======================================================
   Q2 – AIRBNB MODEL + ROUTES (API + HANDLEBARS + EDIT UI)
======================================================= */

const AirbnbSchema = new mongoose.Schema(
  {
    title: { type: String },
    price: { type: Number },
    city: { type: String },
    bedrooms: { type: Number },
  },
  { strict: false } // giữ thêm field khác từ dataset gốc
);

const AirbnbListing = mongoose.model(
  "AirbnbListing",
  AirbnbSchema,
  "airbnb_listings"
);

// ---------- API ROUTES (Postman) ----------

// GET /api/airbnb – all listings
app.get("/api/airbnb", async (req, res) => {
  try {
    const listings = await AirbnbListing.find().limit(100).lean();
    res.json(listings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/airbnb/:id – by id
app.get("/api/airbnb/:id", async (req, res) => {
  try {
    const listing = await AirbnbListing.findById(req.params.id).lean();
    if (!listing)
      return res.status(404).json({ message: "Listing not found" });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/airbnb – insert
app.post("/api/airbnb", async (req, res) => {
  try {
    const { title, price, city, bedrooms } = req.body;
    const listing = await AirbnbListing.create({
      title,
      price,
      city,
      bedrooms,
    });
    res.status(201).json({
      message: "Listing created successfully",
      data: listing,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/airbnb/:id – update title, price, city, bedrooms
app.put("/api/airbnb/:id", async (req, res) => {
  try {
    const { title, price, city, bedrooms } = req.body;
    const updated = await AirbnbListing.findByIdAndUpdate(
      req.params.id,
      { title, price, city, bedrooms },
      { new: true, runValidators: true }
    );
    if (!updated)
      return res.status(404).json({ message: "Listing not found" });
    res.json({
      message: "Listing updated successfully",
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/airbnb/:id
app.delete("/api/airbnb/:id", async (req, res) => {
  try {
    const deleted = await AirbnbListing.findByIdAndDelete(req.params.id);
    if (!deleted)
      return res.status(404).json({ message: "Listing not found" });
    res.json({ message: "Listing deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- HANDLEBARS ROUTES (Browser UI) ----------

// Home → redirect to /airbnb
app.get("/", (req, res) => {
  res.redirect("/airbnb");
});

// GET /airbnb – list + filter
app.get("/airbnb", async (req, res) => {
  try {
    const { city, minPrice } = req.query;
    const filter = {};

    if (city) filter.city = city;
    if (minPrice) filter.price = { $gte: Number(minPrice) };

    const listings = await AirbnbListing.find(filter).limit(100).lean();

    res.render("airbnb-list", {
      listings,
      city,
      minPrice,
    });
  } catch (err) {
    res.status(500).send("Error loading listings: " + err.message);
  }
});

// GET /airbnb/add – form add
app.get("/airbnb/add", (req, res) => {
  res.render("airbnb-add");
});

// POST /airbnb/add – handle add
app.post("/airbnb/add", async (req, res) => {
  try {
    const { title, price, city, bedrooms } = req.body;
    await AirbnbListing.create({
      title,
      price,
      city,
      bedrooms,
    });
    res.redirect("/airbnb");
  } catch (err) {
    res.status(400).send("Error creating listing: " + err.message);
  }
});

// GET /airbnb/edit/:id – form edit
app.get("/airbnb/edit/:id", async (req, res) => {
  try {
    const listing = await AirbnbListing.findById(req.params.id).lean();
    if (!listing) {
      return res.status(404).send("Listing not found");
    }
    res.render("airbnb-edit", { listing });
  } catch (err) {
    res.status(500).send("Error loading edit form: " + err.message);
  }
});

// POST /airbnb/edit/:id – handle edit
app.post("/airbnb/edit/:id", async (req, res) => {
  try {
    const { title, price, city, bedrooms } = req.body;

    await AirbnbListing.findByIdAndUpdate(
      req.params.id,
      { title, price, city, bedrooms },
      { new: true, runValidators: true }
    );

    res.redirect("/airbnb");
  } catch (err) {
    res.status(500).send("Error updating listing: " + err.message);
  }
});

// GET /airbnb/detail – form find by ID
app.get("/airbnb/detail", (req, res) => {
  res.render("airbnb-detail", { listing: null, error: null });
});

// POST /airbnb/detail – handle find by ID
app.post("/airbnb/detail", async (req, res) => {
  try {
    const { id } = req.body;
    const listing = await AirbnbListing.findById(id).lean();
    if (!listing) {
      return res.render("airbnb-detail", {
        listing: null,
        error: "Listing not found",
      });
    }
    res.render("airbnb-detail", { listing, error: null });
  } catch (err) {
    res.render("airbnb-detail", {
      listing: null,
      error: "Invalid ID or error: " + err.message,
    });
  }
});

/* =======================================================
   START SERVER
======================================================= */

const PORT = process.env.PORT || 8000;
app.listen(PORT);
