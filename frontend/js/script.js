// js/script.js - all the JavaScript of the frontend.
// Now the data comes from the SERVER using fetch(). Each part works only on its own page.

// ================= Small helper functions =================

// Where is the server? If the page is opened from the server (port 3000) we use the same address.
// If the page is opened with Live Server (port 5500), we call the server at port 3000.
var API = window.location.port === "3000" ? "" : "http://" + window.location.hostname + ":3000";

// Talk to the server. Returns the data, or throws an Error with the server's message.
async function api(url, options) {
  // credentials: "include" sends the login cookie to the server
  const response = await fetch(API + url, Object.assign({ credentials: "include" }, options));
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}

// Picture of a product: the uploaded photo, or the picture of its category
function imageOf(p) {
  if (p.image) return API + "/uploads/" + p.image;
  return "images/products/" + p.category.toLowerCase().replace(/ /g, "-") + ".svg";
}

// Read a value from the web address. Example: browse.html?category=Books  ->  getParam("category") = "Books"
function getParam(name) {
  return new URLSearchParams(window.location.search).get(name) || "";
}

// Price with commas. Example: 90000 -> "90,000"
function money(n) {
  return Number(n).toLocaleString("en-IN");
}

// HTML of one product card
function cardHTML(p) {
  return `
    <div class="col-sm-6 col-lg-4 mb-4">
      <div class="card product-card h-100">
        <img src="${imageOf(p)}" class="product-img" alt="${p.name}">
        <div class="card-body">
          <span class="badge-dark">${categoryData[p.category].icon} ${p.category}</span>
          <h5 class="card-title mt-2">${p.name}</h5>
          <p class="price">Rs. ${money(p.price)}</p>
          <p class="meta">Quantity: ${p.quantity}</p>
          <p class="meta mb-3">Location: ${p.location}</p>
          <a href="details.html?id=${p.id}" class="btn btn-main w-100">View Details</a>
        </div>
      </div>
    </div>`;
}

// ================= MENU (changes after login) =================

var currentUser = null;      // the logged-in seller, or null

async function setupMenu() {
  var me = await api("/api/me");
  currentUser = me.user;

  // These two pages are only for logged-in sellers
  var page = window.location.pathname.split("/").pop() || "index.html";
  if (!currentUser && (page === "add-product.html" || page === "my-products.html")) {
    window.location.href = "login.html";
    return;
  }

  // Logged-in menu
  if (currentUser) {
    document.getElementById("navMenu").innerHTML = `
      <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
      <li class="nav-item"><a class="nav-link" href="browse.html">Browse</a></li>
      <li class="nav-item"><a class="nav-link" href="add-product.html">Add Product</a></li>
      <li class="nav-item"><a class="nav-link" href="my-products.html">My Products</a></li>
      <li class="nav-item"><button class="btn btn-light btn-sm ms-lg-2" id="logoutBtn">Logout (${currentUser.name})</button></li>`;

    document.getElementById("logoutBtn").addEventListener("click", async function () {
      await api("/api/logout", { method: "POST" });
      window.location.href = "index.html";
    });
  }

  // Highlight the page you are on
  document.querySelectorAll(".main-nav .nav-link").forEach(function (link) {
    if (link.getAttribute("href") === page) link.classList.add("active-link");
  });
}

// "setupMenuDone" is a promise, so other parts can wait until we know who is logged in.
var setupMenuDone = setupMenu();

// ================= HOME PAGE =================

var categoryTiles = document.getElementById("categoryTiles");
if (categoryTiles) {
  Object.keys(categoryData).forEach(function (name) {
    categoryTiles.innerHTML += `
      <div class="col-4 col-md-3 col-lg-2">
        <a href="browse.html?category=${encodeURIComponent(name)}" class="cat-tile">
          <span class="emoji">${categoryData[name].icon}</span>${name}
        </a>
      </div>`;
  });
}

var latestProducts = document.getElementById("latestProducts");
if (latestProducts) {
  api("/api/products").then(function (list) {
    // the server gives the newest first, so take the first 3
    list.slice(0, 3).forEach(function (p) {
      latestProducts.innerHTML += cardHTML(p);
    });
  });
}

// ================= BROWSE PAGE =================

var productList = document.getElementById("productList");
if (productList) {
  var q = getParam("q");
  var category = getParam("category");
  var sub = getParam("sub");
  var place = getParam("place");

  // Fill the search boxes with the old values
  document.getElementById("searchName").value = q;
  document.getElementById("searchPlace").value = place;
  document.getElementById("hiddenCategory").value = category;
  document.getElementById("hiddenSub").value = sub;

  // Makes a link like browse.html?category=Books&sub=Comic (keeps the search words)
  var browseLink = function (cat, type) {
    var url = "browse.html?category=" + encodeURIComponent(cat) + "&sub=" + encodeURIComponent(type);
    if (q) url += "&q=" + encodeURIComponent(q);
    if (place) url += "&place=" + encodeURIComponent(place);
    return url;
  };

  // ----- 1. Category icons -----
  var catBar = document.getElementById("catBar");
  catBar.innerHTML = `<a href="browse.html" class="cat-item ${category === "" ? "active" : ""}"><span class="cat-icon">🌐</span>All</a>`;
  Object.keys(categoryData).forEach(function (name) {
    catBar.innerHTML += `
      <a href="${browseLink(name, "")}" class="cat-item ${category === name ? "active" : ""}">
        <span class="cat-icon">${categoryData[name].icon}</span>${name}
      </a>`;
  });

  // ----- 2. Type chips of the chosen category (Comic, Horror, Car, TV ...) -----
  var subBar = document.getElementById("subBar");
  if (category && categoryData[category]) {
    subBar.innerHTML = `<b>${category}:</b> <a href="${browseLink(category, "")}" class="sub-chip ${sub === "" ? "active" : ""}">All</a>`;
    categoryData[category].subs.forEach(function (type) {
      subBar.innerHTML += `<a href="${browseLink(category, type)}" class="sub-chip ${sub === type ? "active" : ""}">${type}</a>`;
    });
  }

  // ----- 3. Ask the SERVER for the filtered products -----
  // The server does the filtering now. We just send the same words from the address bar.
  api("/api/products" + window.location.search).then(function (result) {
    document.getElementById("resultCount").textContent = result.length + " product(s) found";

    if (result.length === 0) {
      productList.innerHTML = `<div class="text-center text-muted my-5"><div style="font-size:48px">&#128269;</div><h4>No products found</h4><p>Try a different word or category.</p></div>`;
    } else {
      result.forEach(function (p) {
        productList.innerHTML += cardHTML(p);
      });
    }
  });
}

// ================= DETAILS PAGE =================

var detailBox = document.getElementById("detailBox");
if (detailBox) {
  api("/api/products/" + getParam("id")).then(function (product) {
    document.title = "QuickSell - " + product.name;
    var seller = product.seller || { name: "Seller", email: "" };

    detailBox.innerHTML = `
      <nav class="mb-3 text-muted">
        <a href="browse.html" class="text-decoration-none">Browse</a> &rsaquo;
        <a href="browse.html?category=${encodeURIComponent(product.category)}" class="text-decoration-none">${product.category}</a> &rsaquo;
        ${product.name}
      </nav>
      <div class="row">
        <div class="col-lg-7 mb-4">
          <div class="detail-card">
            <img src="${imageOf(product)}" class="detail-img" alt="${product.name}">
            <div class="p-4">
              <h5>Description</h5>
              <p class="mb-0">${product.description || "No description given."}</p>
            </div>
          </div>
        </div>
        <div class="col-lg-5 mb-4">
          <div class="contact-card">
            <span class="tag-inline">${categoryData[product.category].icon} ${product.category} &rsaquo; ${product.sub}</span>
            ${product.sold ? '<span class="status-sold ms-1">Sold</span>' : ""}
            <h2 class="mt-2">${product.name}</h2>
            <p class="price" style="font-size:28px">Rs. ${money(product.price)}</p>

            <div class="fact"><span>Quantity</span><b>${product.quantity}</b></div>
            <div class="fact"><span>Location</span><b>${product.location}</b></div>

            <h5 class="mt-4">Contact Seller</h5>
            <p class="mb-1"><b>${seller.name}</b></p>
            <p class="text-muted mb-3">&#128222; ${product.contactPhone}<br>&#9993; ${seller.email}</p>

            <a href="tel:${product.contactPhone}" class="btn btn-accent w-100 mb-2">Call Seller</a>
            <a href="mailto:${seller.email}" class="btn btn-main-outline w-100">Email Seller</a>
          </div>
        </div>
      </div>`;
  }).catch(function () {
    detailBox.innerHTML = `<div class="text-center my-5"><h4>Product not found</h4><a href="browse.html" class="btn btn-main mt-2">Back to Browse</a></div>`;
  });
}

// ================= ADD / EDIT PRODUCT PAGE =================

var productForm = document.getElementById("productForm");
if (productForm) {
  var categorySelect = document.getElementById("category");
  var subSelect = document.getElementById("subcategory");
  var editId = getParam("edit");              // add-product.html?edit=5  means edit product 5

  // Fill the "Category" dropdown
  Object.keys(categoryData).forEach(function (name) {
    categorySelect.innerHTML += `<option>${name}</option>`;
  });

  // Fill the "Type" dropdown for the chosen category
  var fillTypes = function (selectedType) {
    subSelect.innerHTML = "";
    categoryData[categorySelect.value].subs.forEach(function (type) {
      subSelect.innerHTML += `<option ${type === selectedType ? "selected" : ""}>${type}</option>`;
    });
  };
  categorySelect.addEventListener("change", function () { fillTypes(""); });
  fillTypes("");

  // Edit mode: get the product from the server and fill the form
  if (editId) {
    document.getElementById("formHeading").textContent = "Edit Product";
    api("/api/products/" + editId).then(function (p) {
      document.getElementById("name").value = p.name;
      categorySelect.value = p.category;
      fillTypes(p.sub);
      document.getElementById("quantity").value = p.quantity;
      document.getElementById("price").value = p.price;
      document.getElementById("place").value = p.location;
      document.getElementById("phone").value = p.contactPhone;
      document.getElementById("description").value = p.description;
    });
  } else {
    // Add mode: fill the phone box with the seller's phone (the seller can change it)
    setupMenuDone.then(function () {
      if (currentUser) document.getElementById("phone").value = currentUser.phone;
    });
  }

  // Show the photo before saving
  var imageInput = document.getElementById("image");
  imageInput.addEventListener("change", function () {
    var file = imageInput.files[0];
    var preview = document.getElementById("preview");
    if (file) {
      preview.src = URL.createObjectURL(file);
      preview.style.display = "block";
    }
  });

  // Send the form to the server
  productForm.addEventListener("submit", async function (event) {
    event.preventDefault();                       // do not reload the page

    var formData = new FormData();                // FormData can carry the photo file too
    formData.append("name", document.getElementById("name").value);
    formData.append("category", categorySelect.value);
    formData.append("sub", subSelect.value);
    formData.append("quantity", document.getElementById("quantity").value);
    formData.append("price", document.getElementById("price").value);
    formData.append("location", document.getElementById("place").value);
    formData.append("contactPhone", document.getElementById("phone").value.trim());
    formData.append("description", document.getElementById("description").value);
    if (imageInput.files[0]) formData.append("image", imageInput.files[0]);

    try {
      await api(editId ? "/api/products/" + editId : "/api/products", {
        method: editId ? "PUT" : "POST",
        body: formData
      });
      window.location.href = "my-products.html";
    } catch (error) {
      alert(error.message);                       // example: "Phone number must be 10 digits"
    }
  });
}

// ================= LOGIN PAGE =================

var loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
      await api("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: document.getElementById("email").value,
          password: document.getElementById("password").value
        })
      });
      window.location.href = "my-products.html";
    } catch (error) {
      alert(error.message);
    }
  });
}

// ================= REGISTER PAGE =================

var registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var password = document.getElementById("password").value;

    if (password !== document.getElementById("confirm").value) {
      alert("Passwords do not match");
      return;
    }
    try {
      var result = await api("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: document.getElementById("name").value,
          email: document.getElementById("email").value,
          phone: document.getElementById("phone").value,
          password: password
        })
      });
      alert(result.message);
      window.location.href = "login.html";
    } catch (error) {
      alert(error.message);
    }
  });
}

// ================= MY PRODUCTS PAGE =================

var myProducts = document.getElementById("myProducts");
if (myProducts) {
  var drawTable = async function () {
    var list = await api("/api/products/mine");
    myProducts.innerHTML = "";

    list.forEach(function (p) {
      myProducts.innerHTML += `
        <tr>
          <td><img src="${imageOf(p)}" class="table-img" alt=""></td>
          <td><a href="details.html?id=${p.id}">${p.name}</a></td>
          <td>${p.category} &rsaquo; ${p.sub}</td>
          <td>${p.quantity}</td>
          <td>Rs. ${money(p.price)}</td>
          <td>${p.sold ? '<span class="status-sold">Sold</span>' : '<span class="status-ok">Available</span>'}</td>
          <td>
            <a href="add-product.html?edit=${p.id}" class="btn btn-sm btn-primary">Edit</a>
            <button class="btn btn-sm btn-warning" data-action="sold" data-id="${p.id}">${p.sold ? "Mark Available" : "Mark as Sold"}</button>
            <button class="btn btn-sm btn-danger" data-action="delete" data-id="${p.id}">Delete</button>
          </td>
        </tr>`;
    });
    if (list.length === 0) {
      myProducts.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">You have not added any product yet.</td></tr>`;
    }
  };

  // One click listener for all the buttons of the table
  myProducts.addEventListener("click", async function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    var id = button.getAttribute("data-id");

    try {
      if (button.getAttribute("data-action") === "sold") {
        await api("/api/products/" + id + "/sold", { method: "PATCH" });
      }
      if (button.getAttribute("data-action") === "delete") {
        if (!window.confirm("Delete this product?")) return;
        await api("/api/products/" + id, { method: "DELETE" });
      }
      drawTable();
    } catch (error) {
      alert(error.message);
    }
  });

  drawTable();
}

