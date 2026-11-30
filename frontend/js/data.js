// js/data.js - the list of categories and their types (used for the icons, filters and dropdowns).
// Products and sellers now come from the SERVER (see data/store.js).

// ---------- Categories: name, icon and the types (filters) of each category ----------
var categoryData = {
  "Books":           { icon: "📚", subs: ["Comic", "Horror", "Love Story", "Thriller", "Novel", "Study Books", "Other Books"] },
  "Vehicles":        { icon: "🚗", subs: ["Scooty", "Bike", "Car", "Cycle", "Auto", "Lorry", "Other Vehicles"] },
  "Home Appliances": { icon: "🏠", subs: ["TV", "Fridge", "Washing Machine", "AC", "Fan", "Mixer Grinder", "Other Appliances"] },
  "Land":            { icon: "🌳", subs: ["Plot", "Agricultural Land", "Farm Land", "Commercial Land"] },
  "House":           { icon: "🏡", subs: ["Individual House", "Flat", "Villa", "Rental House"] },
  "Paper":           { icon: "📰", subs: ["Newspapers", "Cardboard", "Office Paper", "Magazines"] },
  "Plastic":         { icon: "🧴", subs: ["Bottles", "Containers", "Bags", "Pipes"] },
  "Metal":           { icon: "🔩", subs: ["Iron", "Aluminium", "Copper", "Steel"] },
  "Electronic":      { icon: "💻", subs: ["Mobile", "Laptop", "Computer", "Wires and Cables"] },
  "Furniture":       { icon: "🛋️", subs: ["Table", "Chair", "Sofa", "Bed", "Cupboard"] },
  "Other":           { icon: "📦", subs: ["General"] }
};
