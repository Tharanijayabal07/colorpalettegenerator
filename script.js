// Color Palette Generator - JavaScript logic

let palettes = loadPalettes();
let currentColors = [];
let editIndex = -1;
let paletteHistory = [];

let message = document.getElementById("message");
let paletteArea = document.getElementById("paletteArea");
let savedArea = document.getElementById("savedArea");

// Load saved palettes from browser storage
function loadPalettes() {
  let saved = localStorage.getItem("colorPalettes");
  if (saved) {
    return JSON.parse(saved);
  }
  return [];
}

// Save palettes to browser storage
function savePalettes() {
  localStorage.setItem("colorPalettes", JSON.stringify(palettes));
}

// Random number between min and max
function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Convert HSL colour to hex code
function hslToHex(h, s, l) {
  s = s / 100;
  l = l / 100;
  let c = (1 - Math.abs(2 * l - 1)) * s;
  let x = c * (1 - Math.abs((h / 60) % 2 - 1));
  let m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }

  function toHex(value) {
    let hex = Math.round((value + m) * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }

  return ("#" + toHex(r) + toHex(g) + toHex(b)).toUpperCase();
}

// Random colour based on palette type
function randomColor(type) {
  let h, s, l;

  if (type === "Pastel") {
    h = randomBetween(0, 360);
    s = randomBetween(45, 75);
    l = randomBetween(72, 86);
  } else if (type === "Dark") {
    h = randomBetween(0, 360);
    s = randomBetween(40, 80);
    l = randomBetween(18, 35);
  } else if (type === "Warm") {
    h = randomBetween(0, 60);
    if (Math.random() > 0.7) { h = randomBetween(320, 360); }
    s = randomBetween(65, 95);
    l = randomBetween(45, 65);
  } else if (type === "Cool") {
    h = randomBetween(170, 280);
    s = randomBetween(50, 85);
    l = randomBetween(40, 65);
  } else {
    h = randomBetween(0, 360);
    s = randomBetween(55, 90);
    l = randomBetween(40, 65);
  }

  return hslToHex(h, s, l);
}

// Generate a palette of 5 colours
function generatePalette() {
  let type = document.getElementById("paletteType").value;
  let count = 5;
  let harmony = document.getElementById("harmonyMode").value;

  if (currentColors.length > 0) {
    paletteHistory.push(JSON.parse(JSON.stringify(currentColors)));
    if (paletteHistory.length > 20) {
      paletteHistory.shift();
    }
  }

  let baseHue = randomBetween(0, 360);
  let offsets = [0, 30, 60, 180, 210, 240, 120, 150];
  if (harmony === "Complementary") { offsets = [0, 180, 20, 200, 40, 220, 60, 240]; }
  if (harmony === "Analogous") { offsets = [0, 30, 60, 90, 120, 150, 180, 210]; }
  if (harmony === "Triadic") { offsets = [0, 120, 240, 30, 150, 270, 60, 180]; }
  if (harmony === "Monochromatic") { offsets = [0, 0, 0, 0, 0, 0, 0, 0]; }

  let newColors = [];
  for (let i = 0; i < count; i++) {
    if (currentColors[i] && currentColors[i].locked) {
      newColors.push(currentColors[i]);
    } else if (harmony !== "None") {
      let lightness = harmony === "Monochromatic" ? 25 + i * 9 : 45 + (i % 3) * 12;
      newColors.push({ hex: hslToHex((baseHue + offsets[i]) % 360, 70, lightness), locked: false });
    } else {
      newColors.push({ hex: randomColor(type), locked: false });
    }
  }
  currentColors = newColors;

  showPalette();
}

// Show current palette colour boxes
function showPalette() {
  paletteArea.innerHTML = "";

  currentColors.forEach(function (color, index) {
    let box = document.createElement("div");
    box.className = "color-box";
    box.style.backgroundColor = color.hex;
    box.innerHTML =
      '<span class="hex">' + color.hex + "</span>" +
      '<button type="button" class="lock-btn" onclick="toggleLock(' + index + ', event)">' +
      (color.locked ? "🔒 Unlock" : "Lock") + "</button>";
    box.onclick = function () {
      copyHex(color.hex);
      showShades(color.hex);
    };
    paletteArea.appendChild(box);
  });

  updateGradient();
}

// Gradient bar from current colours
function updateGradient() {
  let hexList = currentColors.map(function (color) { return color.hex; }).join(", ");
  document.getElementById("gradientBar").style.background =
    "linear-gradient(90deg, " + hexList + ")";
}

// Lock or unlock a colour
function toggleLock(index, event) {
  event.stopPropagation();
  currentColors[index].locked = !currentColors[index].locked;
  showPalette();
}

// Small popup message
function showToast(text) {
  let toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.remove("hidden");
  setTimeout(function () {
    toast.classList.add("hidden");
  }, 1600);
}

// Copy hex code
function copyHex(hex) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(hex);
  }
  showToast("Copied " + hex + " ✅");
  message.textContent = "Copied " + hex;
}

// Avoid HTML injection in names
function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Show saved palettes
function showSaved() {
  savedArea.innerHTML = "";

  let searchText = document.getElementById("searchInput").value.toLowerCase();
  let filterType = document.getElementById("filterType").value;
  let shownCount = 0;

  palettes.forEach(function (palette, index) {
    let matchesSearch = palette.name.toLowerCase().includes(searchText);
    let matchesFilter = filterType === "All" || palette.type === filterType;
    if (!matchesSearch || !matchesFilter) {
      return;
    }
    shownCount++;
    let div = document.createElement("div");
    div.className = "saved-palette";

    let strip = '<div class="color-strip">';
    palette.colors.forEach(function (hex) {
      strip += '<div class="strip-box" style="background-color:' + hex +
        '" onclick="copyHex(\'' + hex + '\')"></div>';
    });
    strip += "</div>";

    div.innerHTML =
      "<h3>" + escapeHtml(palette.name) + " (" + palette.type + ")</h3>" +
      strip +
      "<p>" + palette.colors.join(", ") + "</p>" +
      '<button type="button" class="edit-btn" onclick="editPalette(' + index + ')">Edit</button>' +
      '<button type="button" class="delete-btn" onclick="deletePalette(' + index + ')">Delete</button>';

    savedArea.appendChild(div);
  });

  if (shownCount === 0) {
    savedArea.innerHTML = "<p>No palettes found.</p>";
  }

  updateSummary();
}

// Delete a saved palette
function deletePalette(index) {
  if (confirm("Delete this palette?")) {
    palettes.splice(index, 1);
    savePalettes();
    showSaved();
    message.textContent = "Palette deleted.";
  }
}

// Update summary cards
function updateSummary() {
  document.getElementById("totalPalettes").textContent = palettes.length;
  let total = 0;
  palettes.forEach(function (palette) { total += palette.colors.length; });
  document.getElementById("totalColors").textContent = total;

  if (palettes.length === 0) {
    document.getElementById("topType").textContent = "-";
    return;
  }

  let counts = {};
  palettes.forEach(function (palette) {
    counts[palette.type] = (counts[palette.type] || 0) + 1;
  });

  let top = "-";
  let topCount = 0;
  for (let type in counts) {
    if (counts[type] > topCount) {
      topCount = counts[type];
      top = type;
    }
  }
  document.getElementById("topType").textContent = top;
}

// Generate button
document.getElementById("generateBtn").addEventListener("click", generatePalette);
document.getElementById("paletteType").addEventListener("change", generatePalette);

// Spacebar generates new palette
document.addEventListener("keydown", function (event) {
  if (event.code === "Space" && event.target.tagName !== "INPUT" && event.target.tagName !== "SELECT") {
    event.preventDefault();
    generatePalette();
  }
});

// Copy palette as CSS variables
document.getElementById("copyCssBtn").addEventListener("click", function () {
  let css = ":root {\n";
  currentColors.forEach(function (color, index) {
    css += "  --color-" + (index + 1) + ": " + color.hex + ";\n";
  });
  css += "}";
  if (navigator.clipboard) {
    navigator.clipboard.writeText(css);
  }
  showToast("CSS variables copied ✅");
  message.textContent = "CSS variables copied.";
});

// Save palette button
document.getElementById("saveBtn").addEventListener("click", function () {
  let name = document.getElementById("paletteName").value.trim();

  if (name === "") {
    message.textContent = "Please enter a palette name.";
    return;
  }
  if (currentColors.length === 0) {
    message.textContent = "Please generate a palette first.";
    return;
  }

  let palette = {
    name: name,
    type: document.getElementById("paletteType").value,
    colors: currentColors.map(function (color) { return color.hex; })
  };

  if (editIndex === -1) {
    palettes.push(palette);
  } else {
    palettes[editIndex] = palette;
    editIndex = -1;
    document.getElementById("saveBtn").textContent = "Save Palette";
  }

  savePalettes();
  showSaved();
  message.textContent = "Palette saved successfully.";
  document.getElementById("paletteName").value = "";
});

// Demo data button
document.getElementById("demoBtn").addEventListener("click", function () {
  palettes = [
    { name: "Ocean Theme", type: "Cool", colors: ["#0B3954", "#087E8B", "#BFD7EA", "#FF6663", "#E0FBFC"] },
    { name: "Sunset Theme", type: "Warm", colors: ["#FF6B35", "#F7C59F", "#EFEFD0", "#004E89", "#1A659E"] },
    { name: "Forest Theme", type: "Cool", colors: ["#1B4332", "#2D6A4F", "#40916C", "#74C69D", "#D8F3DC"] }
  ];

  savePalettes();
  showSaved();
  message.textContent = "Demo palettes loaded.";
});

// Reset button
document.getElementById("resetBtn").addEventListener("click", function () {
  palettes = [];
  savePalettes();
  showSaved();
  message.textContent = "All saved palettes cleared.";
});

// Show palette and saved data when page opens
generatePalette();
showSaved();

// Edit a saved palette
function editPalette(index) {
  let palette = palettes[index];
  editIndex = index;
  currentColors = palette.colors.map(function (hex) {
    return { hex: hex, locked: false };
  });
  document.getElementById("paletteType").value = palette.type;
  document.getElementById("paletteName").value = palette.name;
  document.getElementById("saveBtn").textContent = "Update Palette";
  showPalette();
  message.textContent = "Editing palette. Change colours and click Update Palette.";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Search and filter events
document.getElementById("searchInput").addEventListener("input", showSaved);
document.getElementById("filterType").addEventListener("change", showSaved);


// Harmony change
document.getElementById("harmonyMode").addEventListener("change", generatePalette);

// Undo last palette
document.getElementById("undoBtn").addEventListener("click", function () {
  if (paletteHistory.length === 0) {
    message.textContent = "Nothing to undo.";
    return;
  }
  currentColors = paletteHistory.pop();
  showPalette();
  message.textContent = "Previous palette restored.";
});

// Suggest a palette name
document.getElementById("nameBtn").addEventListener("click", function () {
  let first = ["Dreamy", "Sunset", "Ocean", "Forest", "Candy", "Royal", "Soft", "Neon", "Golden", "Misty"];
  let second = ["Glow", "Theme", "Vibes", "Palette", "Mood", "Dream", "Sky", "Bloom"];
  let name = first[Math.floor(Math.random() * first.length)] + " " +
    second[Math.floor(Math.random() * second.length)];
  document.getElementById("paletteName").value = name;
  message.textContent = "Name suggested: " + name;
});

// Download palette as PNG image
document.getElementById("downloadBtn").addEventListener("click", function () {
  let canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 400;
  let ctx = canvas.getContext("2d");
  let boxWidth = canvas.width / currentColors.length;
  currentColors.forEach(function (color, index) {
    ctx.fillStyle = color.hex;
    ctx.fillRect(index * boxWidth, 0, boxWidth, 320);
    ctx.fillStyle = "#222";
    ctx.font = "bold 28px Arial";
    ctx.textAlign = "center";
    ctx.fillText(color.hex, index * boxWidth + boxWidth / 2, 365);
  });
  let link = document.createElement("a");
  link.download = "color-palette.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast("Palette image downloaded ⬇️");
});

// Convert hex to HSL for shades
function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  let max = Math.max(r, g, b);
  let min = Math.min(r, g, b);
  let h = 0;
  let l = (max + min) / 2;
  let d = max - min;
  let s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) { h = 60 * (((g - b) / d) % 6); }
    if (max === g) { h = 60 * ((b - r) / d + 2); }
    if (max === b) { h = 60 * ((r - g) / d + 4); }
  }
  if (h < 0) { h += 360; }
  return { h: h, s: s * 100, l: l * 100 };
}

// Show light and dark shades of a clicked colour
function showShades(hex) {
  let hsl = hexToHsl(hex);
  let area = document.getElementById("shadesArea");
  area.innerHTML = "<h3>Shades of " + hex + "</h3>";
  let row = document.createElement("div");
  row.className = "shades-row";
  [15, 30, 45, 60, 75, 90].forEach(function (lightness) {
    let shade = hslToHex(hsl.h, hsl.s, lightness);
    let div = document.createElement("div");
    div.className = "shade-box";
    div.style.backgroundColor = shade;
    div.textContent = shade;
    div.onclick = function () { copyHex(shade); };
    row.appendChild(div);
  });
  area.appendChild(row);
}

// Add custom picked colour
document.getElementById("applyColorBtn").addEventListener("click", function () {
  let hex = document.getElementById("customColor").value.toUpperCase();
  let index = currentColors.findIndex(function (color) { return !color.locked; });
  if (index === -1) { index = 0; }
  currentColors[index] = { hex: hex, locked: true };
  showPalette();
  showShades(hex);
  showToast("Colour added and locked " + hex);
});

// Palette from uploaded photo
document.getElementById("imageUpload").addEventListener("change", function (event) {
  let file = event.target.files[0];
  if (!file) { return; }
  let img = new Image();
  img.onload = function () {
    let canvas = document.createElement("canvas");
    canvas.width = 100;
    canvas.height = 100;
    let ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 100, 100);
    let data = ctx.getImageData(0, 0, 100, 100).data;
    let count = 5;
    let colors = [];
    for (let i = 0; i < count; i++) {
      let x = Math.floor((i + 0.5) * 100 / count);
      let y = 25 + (i % 3) * 25;
      let pos = (y * 100 + x) * 4;
      let hex = "#" + [data[pos], data[pos + 1], data[pos + 2]].map(function (v) {
        return v.toString(16).padStart(2, "0");
      }).join("").toUpperCase();
      colors.push({ hex: hex, locked: false });
    }
    paletteHistory.push(JSON.parse(JSON.stringify(currentColors)));
    currentColors = colors;
    showPalette();
    showToast("Palette created from your photo 🖼️");
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(file);
});

// Trending preset palettes
let trendingPalettes = [
  { name: "Sunset Glow", colors: ["#FF6B35", "#F7C59F", "#EFEFD0", "#004E89", "#1A659E"] },
  { name: "Ocean Breeze", colors: ["#0B3954", "#087E8B", "#BFD7EA", "#FF6663", "#E0FBFC"] },
  { name: "Candy Pop", colors: ["#FF70A6", "#FF9770", "#FFD670", "#E9FF70", "#70D6FF"] },
  { name: "Earth Tone", colors: ["#606C38", "#283618", "#DDA15E", "#BC6C25", "#FEFAE0"] }
];

function showTrending() {
  let area = document.getElementById("trendingArea");
  area.innerHTML = "";
  trendingPalettes.forEach(function (palette) {
    let div = document.createElement("div");
    div.className = "trending-card";
    let strip = '<div class="color-strip">';
    palette.colors.forEach(function (hex) {
      strip += '<span style="background-color:' + hex + '"></span>';
    });
    strip += "</div>";
    div.innerHTML = strip + "<p>" + palette.name + "</p>";
    div.onclick = function () {
      paletteHistory.push(JSON.parse(JSON.stringify(currentColors)));
      currentColors = palette.colors.map(function (hex) {
        return { hex: hex, locked: false };
      });
      document.getElementById("paletteName").value = palette.name;
      showPalette();
      showToast(palette.name + " loaded 🔥");
    };
    area.appendChild(div);
  });
}
showTrending();


// Login page
function showApp(username) {
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("welcomeText").textContent = "Hi, " + username + " 👋";
  document.getElementById("openSignInBtn").classList.add("hidden"); document.getElementById("openSignInBtn").classList.add("hidden");
  document.getElementById("accountBtn").classList.remove("hidden");
  document.getElementById("logoutBtn").classList.remove("hidden");
}

document.getElementById("openSignInBtn").addEventListener("click", function () {
  let lp=document.getElementById("loginPage"); lp.classList.remove("hidden"); lp.classList.toggle("mode-signup", mode!=="signin"); lp.classList.toggle("mode-signin", mode==="signin");
});

document.getElementById("closeLoginBtn").addEventListener("click", function () {
  document.getElementById("loginPage").classList.add("hidden");
});

document.getElementById("loginBtn").addEventListener("click", function () {
  let username = document.getElementById("loginUser").value.trim();
  let password = document.getElementById("loginPass").value.trim();
  if (username === "tharani" && password === "palette123") {
    localStorage.setItem("paletteLoginUser", username);
    showApp(username);
  } else {
    document.getElementById("loginMessage").textContent = "Wrong username or password. Try demo login.";
  }
});

document.getElementById("demoLoginBtn").addEventListener("click", function () {
  document.getElementById("loginUser").value = "tharani";
  document.getElementById("loginPass").value = "palette123";
  localStorage.setItem("paletteLoginUser", "tharani");
  showApp("tharani");
});

document.getElementById("logoutBtn").addEventListener("click", function () {
  localStorage.removeItem("paletteLoginUser");
  document.getElementById("welcomeText").textContent = "";
  document.getElementById("openSignInBtn").classList.remove("hidden"); document.getElementById("openSignInBtn").classList.remove("hidden");
  document.getElementById("accountBtn").classList.add("hidden");
  document.getElementById("logoutBtn").classList.add("hidden");
});

// Stay logged in after refresh
let savedUser = localStorage.getItem("paletteLoginUser");
if (savedUser) {
  showApp(savedUser);
}

// Standard Sign In / Create Account / Account
let authMode = "signin";

function openAuth(mode) {
  authMode = mode;
  let lp=document.getElementById("loginPage"); lp.classList.remove("hidden"); lp.classList.toggle("mode-signup", mode!=="signin"); lp.classList.toggle("mode-signin", mode==="signin");
  document.getElementById("loginTitle").textContent = mode === "signin" ? "Welcome back, designer!" : "Create your account";
  document.getElementById("loginBtn").textContent = mode === "signin" ? "Sign In" : "Create Account";
  document.getElementById("switchAuthBtn").textContent = mode === "signin" ? "New user? Create Account" : "Already have account? Sign In";
  document.getElementById("loginMessage").textContent = "";
}

document.getElementById("openSignInBtn").addEventListener("click", function () { openAuth("signin"); });

document.getElementById("switchAuthBtn").addEventListener("click", function () {
  openAuth(authMode === "signin" ? "register" : "signin");
});

// Replace login button behaviour for register mode
document.getElementById("loginBtn").addEventListener("click", function () {
  if (authMode !== "register") return;
  let username = document.getElementById("loginUser").value.trim();
  let password = document.getElementById("loginPass").value.trim();
  let msg = document.getElementById("loginMessage");
  if (!username || password.length < 4) {
    msg.textContent = "Enter username and password (minimum 4 letters).";
    return;
  }
  let users = JSON.parse(localStorage.getItem("paletteUsers") || "[]");
  if (users.some(function (u) { return u.username === username; }) || username === "tharani") {
    msg.textContent = "Username already exists. Please Sign In.";
    return;
  }
  users.push({ username: username, password: password });
  localStorage.setItem("paletteUsers", JSON.stringify(users));
  localStorage.setItem("paletteLoginUser", username);
  showApp(username);
});

// Registered users can sign in
document.getElementById("loginBtn").addEventListener("click", function () {
  if (authMode !== "signin") return;
  let username = document.getElementById("loginUser").value.trim();
  let password = document.getElementById("loginPass").value.trim();
  let users = JSON.parse(localStorage.getItem("paletteUsers") || "[]");
  let found = users.find(function (u) { return u.username === username && u.password === password; });
  if (found) {
    localStorage.setItem("paletteLoginUser", username);
    showApp(username);
  }
});

// Account panel
document.getElementById("accountBtn").addEventListener("click", function () {
  document.getElementById("accountName").textContent = "Hi, " + (localStorage.getItem("paletteLoginUser") || "Designer") + " 👋";
  document.getElementById("accountSavedCount").textContent = palettes.length;
  document.getElementById("accountPanel").classList.remove("hidden");
});

document.getElementById("closeAccountBtn").addEventListener("click", function () {
  document.getElementById("accountPanel").classList.add("hidden");
});

document.getElementById("viewSavedBtn").addEventListener("click", function () {
  document.getElementById("accountPanel").classList.add("hidden");
  document.getElementById("savedArea").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("accountLogoutBtn").addEventListener("click", function () {
  document.getElementById("accountPanel").classList.add("hidden");
  document.getElementById("logoutBtn").click();
});

// Hero palettes and start button
let heroSets = [
  ["#0000ff", "#38bdf8", "#93c5fd", "#ffff00", "#eab308"],
  ["#fb7185", "#fda4af", "#fbcfe8", "#a7f3d0", "#6ee7b7"],
  ["#7c3aed", "#a855f7", "#ec4899", "#f97316", "#facc15"],
  ["#0f766e", "#14b8a6", "#5eead4", "#ccfbf1", "#f0fdfa"],
  ["#111827", "#374151", "#6b7280", "#d1d5db", "#f9fafb"],
  ["#dc2626", "#ea580c", "#f59e0b", "#84cc16", "#16a34a"],
  ["#312e81", "#4338ca", "#818cf8", "#c7d2fe", "#eef2ff"]
];

function showHeroPalettes() {
  let area = document.getElementById("heroPalettes");
  if (!area) return;
  area.innerHTML = "";
  heroSets.forEach(function (set, index) {
    let card = document.createElement("div");
    card.className = "mini-palette" + (index === 0 ? " big" : "");
    card.title = "Click to use this palette";
    set.forEach(function (color) {
      let part = document.createElement("span");
      part.style.background = color;
      card.appendChild(part);
    });
    card.addEventListener("click", function () {
      currentColors = set.slice();
      lockedColors = [false, false, false, false, false];
      showPalette();
      updateGradient();
      document.getElementById("generatorSection").scrollIntoView({ behavior: "smooth" });
    });
    area.appendChild(card);
  });
}

showHeroPalettes();

document.getElementById("startGeneratorBtn").addEventListener("click", function () {
  document.getElementById("generatorSection").scrollIntoView({ behavior: "smooth" });
  generatePalette();
});

document.getElementById("exploreBtn").addEventListener("click", function () {
  document.getElementById("trendingArea").scrollIntoView({ behavior: "smooth" });
});

// Mouse cursor colour effect on hero title
(function () {
  let title = document.getElementById("heroTitle");
  if (!title) return;
  let colors = ["#ff3b30", "#ff9500", "#ffcc00", "#34c759", "#00c7be", "#007aff", "#af52de", "#ff2d92"];
  let nodes = Array.from(title.childNodes);
  title.innerHTML = "";
  nodes.forEach(function (node) {
    if (node.nodeName === "BR") {
      title.appendChild(document.createElement("br"));
      return;
    }
    let text = node.textContent;
    text.split("").forEach(function (ch) {
      if (ch === " ") {
        title.appendChild(document.createTextNode(" "));
        return;
      }
      let span = document.createElement("span");
      span.className = "letter";
      span.textContent = ch;
      span.addEventListener("mouseenter", function () {
        span.style.color = colors[Math.floor(Math.random() * colors.length)];
        clearTimeout(span._colorTimer);
        span._colorTimer = setTimeout(function () {
          span.style.color = "#000000";
        }, 700);
      });
      title.appendChild(span);
    });
  });
})();

// Tools cards open inside pages
function openTool(name) {
  let generator = document.getElementById("generatorSection");
  let panels = ["explorePanel", "imagePanel", "contrastPanel", "visualizerPanel", "tailwindPanel", "botPanel"];
  panels.forEach(function (id) { document.getElementById(id).classList.add("hidden"); });
  generator.classList.add("hidden");

  if (name === "generator") {
    generator.classList.remove("hidden");
    generator.scrollIntoView({ behavior: "smooth" });
  } else if (name === "explore") {
    document.getElementById("explorePanel").classList.remove("hidden");
    showExplore();
    document.getElementById("explorePanel").scrollIntoView({ behavior: "smooth" });
  } else if (name === "image") {
    document.getElementById("imagePanel").classList.remove("hidden");
    document.getElementById("imagePanel").scrollIntoView({ behavior: "smooth" });
  } else if (name === "picker") {
    generator.classList.remove("hidden");
    document.getElementById("customColor").scrollIntoView({ behavior: "smooth" });
  } else if (name === "contrast") {
    document.getElementById("contrastPanel").classList.remove("hidden");
    updateContrast();
    document.getElementById("contrastPanel").scrollIntoView({ behavior: "smooth" });
  } else if (name === "visualizer") {
    document.getElementById("visualizerPanel").classList.remove("hidden");
    showVisualizer();
    document.getElementById("visualizerPanel").scrollIntoView({ behavior: "smooth" });
  } else if (name === "tailwind") {
    document.getElementById("tailwindPanel").classList.remove("hidden");
    showTailwind();
    document.getElementById("tailwindPanel").scrollIntoView({ behavior: "smooth" });
  } else if (name === "bot") {
    document.getElementById("botPanel").classList.remove("hidden");
    document.getElementById("botPanel").scrollIntoView({ behavior: "smooth" });
  }
}

document.querySelectorAll(".tool-card").forEach(function (card) {
  card.addEventListener("click", function () { openTool(card.dataset.open); });
});

document.querySelectorAll(".backToolsBtn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    ["explorePanel", "imagePanel", "contrastPanel", "visualizerPanel", "tailwindPanel", "botPanel"].forEach(function (id) {
      document.getElementById(id).classList.add("hidden");
    });
    document.getElementById("toolsSection").scrollIntoView({ behavior: "smooth" });
  });
});

document.getElementById("startGeneratorBtn").addEventListener("click", function () { openTool("generator"); });
document.getElementById("exploreBtn").addEventListener("click", function () { openTool("explore"); });

// Contrast checker
function luminance(hex) {
  let rgb = [1, 3, 5].map(function (i) {
    let v = parseInt(hex.substr(i, 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function updateContrast() {
  let text = document.getElementById("contrastText").value;
  let bg = document.getElementById("contrastBg").value;
  let preview = document.getElementById("contrastPreview");
  preview.style.color = text;
  preview.style.background = bg;
  let ratio = (Math.max(luminance(text), luminance(bg)) + 0.05) / (Math.min(luminance(text), luminance(bg)) + 0.05);
  document.getElementById("contrastResult").textContent =
    "Contrast Ratio: " + ratio.toFixed(2) + ":1 - " + (ratio >= 4.5 ? "Good ✅ Easy to read" : "Low ⚠️ Hard to read");
}

document.getElementById("contrastText").addEventListener("input", updateContrast);
document.getElementById("contrastBg").addEventListener("input", updateContrast);

// Visualizer
function showVisualizer() {
  let colors = currentColors.length ? currentColors : ["#2563eb", "#ec4899", "#f59e0b", "#16a34a", "#111827"];
  document.getElementById("visualizerPreview").innerHTML =
    '<div class="viz-hero" style="background:' + colors[0] + '"><h3>Your Design Preview</h3><p>Buttons, headings and cards with your palette.</p><button style="background:' + colors[1] + ';color:white">Get Started</button></div>' +
    '<div class="viz-row">' + colors.map(function (c) { return '<span style="background:' + c + '"></span>'; }).join("") + "</div>";
}

document.getElementById("visualizerRefreshBtn").addEventListener("click", showVisualizer);

// Tailwind colours
function showTailwind() {
  let colors = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", "#22c55e", "#14b8a6", "#06b6d4", "#0ea5e9", "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef", "#ec4899", "#f43f5e"];
  document.getElementById("tailwindArea").innerHTML = colors.map(function (c) {
    return '<div class="tailwind-swatch" style="background:' + c + '" onclick="copyHex(\'' + c.toUpperCase() + '\')">' + c.toUpperCase() + "</div>";
  }).join("");
}

// Color Bot
document.getElementById("botBtn").addEventListener("click", function () {
  let q = document.getElementById("botInput").value.toLowerCase();
  let type = "Random";
  if (q.includes("pastel") || q.includes("wedding") || q.includes("baby")) type = "Pastel";
  else if (q.includes("dark") || q.includes("night") || q.includes("gaming")) type = "Dark";
  else if (q.includes("warm") || q.includes("food") || q.includes("logo")) type = "Warm";
  else if (q.includes("cool") || q.includes("website") || q.includes("ocean")) type = "Cool";
  currentColors = [];
  for (let i = 0; i < 5; i++) currentColors.push(randomColor(type));
  lockedColors = [false, false, false, false, false];
  document.getElementById("botResult").innerHTML =
    "<p><b>Color Bot:</b> For <b>" + escapeHtml(q || "your project") + "</b>, try this " + type + " palette:</p>" +
    '<div class="viz-row" style="display:flex;gap:10px">' +
    currentColors.map(function (c) { return '<span style="flex:1;height:80px;border-radius:12px;background:' + c + '" title="' + c + '"></span>'; }).join("") +
    "</div><p>" + currentColors.join("  ") + "</p>";
  showPalette();
  updateGradient();
});

// Separate Explore and Image Picker pages
function showExplore() {
  let sets = heroSets.concat([
    ["#f43f5e", "#fb7185", "#fda4af", "#fecdd3", "#fff1f2"],
    ["#065f46", "#059669", "#34d399", "#a7f3d0", "#ecfdf5"],
    ["#7c2d12", "#c2410c", "#ea580c", "#fdba74", "#fff7ed"],
    ["#1e3a8a", "#2563eb", "#60a5fa", "#bfdbfe", "#eff6ff"]
  ]);
  document.getElementById("exploreArea").innerHTML = sets.map(function (set) {
    return '<div class="mini-palette" style="height:90px;margin-bottom:14px" onclick="useExplorePalette(\'' + set.join(",") + '\')">' +
      set.map(function (c) { return '<span style="background:' + c + '"></span>'; }).join("") + "</div>";
  }).join("");
}

function useExplorePalette(list) {
  currentColors = list.split(",");
  lockedColors = [false, false, false, false, false];
  showPalette();
  updateGradient();
  openTool("generator");
}

document.getElementById("imagePanelUpload").addEventListener("change", function (event) {
  let file = event.target.files[0];
  if (!file) return;
  let img = new Image();
  img.onload = function () {
    let canvas = document.createElement("canvas");
    canvas.width = 100;
    canvas.height = 100;
    let ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, 100, 100);
    let colors = [];
    [[20, 20], [50, 30], [80, 25], [35, 70], [70, 75]].forEach(function (point) {
      let data = ctx.getImageData(point[0], point[1], 1, 1).data;
      colors.push("#" + [data[0], data[1], data[2]].map(function (v) {
        return v.toString(16).padStart(2, "0");
      }).join("").toUpperCase());
    });
    currentColors = colors;
    lockedColors = [false, false, false, false, false];
    document.getElementById("imagePanelResult").innerHTML =
      '<img src="' + img.src + '" style="width:100%;max-height:320px;object-fit:cover;border-radius:16px;margin:16px 0">' +
      '<div style="display:flex;gap:10px">' +
      colors.map(function (c) { return '<span style="flex:1;height:80px;border-radius:12px;background:' + c + '" title="' + c + '"></span>'; }).join("") +
      "</div><p>" + colors.join("  ") + '</p><button type="button" onclick="openTool(\'generator\')">Use in Generator</button>';
    showPalette();
    updateGradient();
  };
  img.src = URL.createObjectURL(file);
});

// Only selected tool opens, back to tools
let originalOpenTool = openTool;
openTool = function (name) {
  document.getElementById("toolsSection").classList.add("hidden");
  document.querySelector(".hero-coolors").classList.add("hidden");
  originalOpenTool(name);
  if (name === "generator" || name === "picker") {
    document.getElementById("generatorSection").classList.add("generator-only");
  }
};

document.getElementById("generatorBackBtn").addEventListener("click", backToTools);

function backToTools() {
  ["explorePanel", "imagePanel", "contrastPanel", "visualizerPanel", "tailwindPanel", "botPanel"].forEach(function (id) {
    document.getElementById(id).classList.add("hidden");
  });
  document.getElementById("generatorSection").classList.add("hidden");
  document.getElementById("toolsSection").classList.remove("hidden");
  document.querySelector(".hero-coolors").classList.remove("hidden");
  document.getElementById("toolsSection").scrollIntoView({ behavior: "smooth" });
}

document.querySelectorAll(".backToolsBtn").forEach(function (btn) {
  btn.addEventListener("click", backToTools);
});

// Resources open separately
let resourcePanels = {
  names: "namesPanel", fonts: "fontsPanel", collage: "collagePanel",
  photo: "photoPanel", gradients: "gradientsPanel", gradientPalette: "gradientPalettePanel"
};

document.querySelectorAll(".resource-card").forEach(function (card) {
  card.addEventListener("click", function () {
    document.getElementById("toolsSection").classList.add("hidden");
    document.getElementById("resourcesSection").classList.add("hidden");
    document.querySelector(".hero-coolors").classList.add("hidden");
    let panel = document.getElementById(resourcePanels[card.dataset.open]);
    panel.classList.remove("hidden");
    panel.scrollIntoView({ behavior: "smooth" });
    if (card.dataset.open === "names") showColorNames("");
    if (card.dataset.open === "fonts") showFonts();
    if (card.dataset.open === "gradients") showGradients();
    if (card.dataset.open === "gradientPalette") showGradientPalette();
  });
});

// Back also shows resources
let oldBackToTools = backToTools;
backToTools = function () {
  Object.values(resourcePanels).forEach(function (id) { document.getElementById(id).classList.add("hidden"); });
  document.getElementById("resourcesSection").classList.remove("hidden");
  oldBackToTools();
};
document.querySelectorAll(".backToolsBtn").forEach(function (btn) {
  btn.addEventListener("click", backToTools);
});

let colorNames = [["Crimson", "#DC143C"], ["Coral", "#FF7F50"], ["Gold", "#FFD700"], ["Lavender", "#E6E6FA"], ["Mint", "#98FF98"], ["Sky Blue", "#87CEEB"], ["Royal Blue", "#4169E1"], ["Hot Pink", "#FF69B4"], ["Turquoise", "#40E0D0"], ["Olive", "#808000"], ["Maroon", "#800000"], ["Navy", "#000080"], ["Peach", "#FFDAB9"], ["Lilac", "#C8A2C8"], ["Emerald", "#50C878"], ["Ruby", "#E0115F"]];

function showColorNames(search) {
  document.getElementById("colorNamesArea").innerHTML = colorNames
    .filter(function (c) { return c[0].toLowerCase().includes(search.toLowerCase()); })
    .map(function (c) {
      return '<div class="name-row" onclick="copyHex(\'' + c[1] + '\')"><span class="name-swatch" style="background:' + c[1] + '"></span><b>' + c[0] + "</b><span>" + c[1] + "</span></div>";
    }).join("");
}

document.getElementById("colorNameSearch").addEventListener("input", function () { showColorNames(this.value); });

function showFonts() {
  let fonts = [["Playfair Display", "'Playfair Display', serif"], ["Georgia", "Georgia, serif"], ["Verdana", "Verdana, sans-serif"], ["Courier New", "'Courier New', monospace"], ["Comic Sans", "'Comic Sans MS', cursive"], ["Impact", "Impact, sans-serif"]];
  document.getElementById("fontsArea").innerHTML = fonts.map(function (f) {
    return '<div class="font-row" style="font-family:' + f[1] + '">' + f[0] + " - PaletteNest</div>";
  }).join("");
}

document.getElementById("collageUpload").addEventListener("change", function (event) {
  let area = document.getElementById("collageArea");
  area.innerHTML = "";
  Array.from(event.target.files).forEach(function (file) {
    let img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    area.appendChild(img);
  });
  currentColors.forEach(function (c) {
    let box = document.createElement("div");
    box.style.background = c;
    box.style.borderRadius = "14px";
    box.style.minHeight = "160px";
    area.appendChild(box);
  });
});

document.getElementById("photoUpload").addEventListener("change", function (event) {
  if (event.target.files[0]) document.getElementById("photoPreview").src = URL.createObjectURL(event.target.files[0]);
});

document.querySelectorAll("[data-filter]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document.getElementById("photoPreview").style.filter = btn.dataset.filter;
  });
});

function showGradients() {
  let gradients = [["#667eea", "#764ba2"], ["#f093fb", "#f5576c"], ["#4facfe", "#00f2fe"], ["#43e97b", "#38f9d7"], ["#fa709a", "#fee140"], ["#30cfd0", "#330867"]];
  document.getElementById("gradientsArea").innerHTML = gradients.map(function (g) {
    let css = "linear-gradient(90deg, " + g[0] + ", " + g[1] + ")";
    return '<div class="gradient-card" style="background:' + css + '" title="' + css + '"></div>';
  }).join("");
}

function mixColor(a, b, t) {
  let pa = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); });
  let pb = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); });
  return "#" + pa.map(function (v, i) {
    return Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0");
  }).join("").toUpperCase();
}

function showGradientPalette() {
  let start = document.getElementById("gradStart").value;
  let end = document.getElementById("gradEnd").value;
  let colors = [];
  for (let i = 0; i < 7; i++) colors.push(mixColor(start, end, i / 6));
  document.getElementById("gradientPaletteArea").innerHTML = colors.map(function (c) {
    return '<span style="background:' + c + '" title="' + c + '"></span>';
  }).join("");
  document.getElementById("gradientCss").textContent =
    colors.join("  ") + " | background: linear-gradient(90deg, " + start + ", " + end + ");";
}

document.getElementById("gradStart").addEventListener("input", showGradientPalette);
document.getElementById("gradEnd").addEventListener("input", showGradientPalette);

// Back returns to same place
let savedScrollPosition = 0;
document.querySelectorAll(".tool-card, .resource-card").forEach(function (card) {
  card.addEventListener("click", function () {
    savedScrollPosition = window.scrollY;
  }, true);
});

let finalBackToTools = backToTools;
backToTools = function () {
  finalBackToTools();
  setTimeout(function () {
    window.scrollTo({ top: savedScrollPosition, behavior: "instant" });
  }, 50);
};
document.querySelectorAll(".backToolsBtn, #generatorBackBtn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    setTimeout(function () {
      window.scrollTo({ top: savedScrollPosition, behavior: "instant" });
    }, 80);
  });
});

// Make something colorful cursor and shake
(function () {
  let title = document.getElementById("colorfulTitle");
  if (!title) return;
  let colors = ["#ff3b30", "#ff9500", "#ffcc00", "#34c759", "#00c7be", "#007aff", "#af52de", "#ff2d92"];
  let nodes = Array.from(title.childNodes);
  title.innerHTML = "";
  nodes.forEach(function (node) {
    if (node.nodeName === "BR") {
      title.appendChild(document.createElement("br"));
      return;
    }
    node.textContent.split("").forEach(function (ch) {
      if (ch === " ") {
        title.appendChild(document.createTextNode(" "));
        return;
      }
      let span = document.createElement("span");
      span.className = "letter";
      span.textContent = ch;
      span.addEventListener("mouseenter", function () {
        span.style.color = colors[Math.floor(Math.random() * colors.length)];
        clearTimeout(span._colorTimer);
        span._colorTimer = setTimeout(function () {
          span.style.color = "#f1f1f1";
        }, 800);
      });
      title.appendChild(span);
    });
  });

  title.addEventListener("click", function () {
    title.classList.remove("shake");
    void title.offsetWidth;
    title.classList.add("shake");
    title.querySelectorAll(".letter").forEach(function (span, index) {
      setTimeout(function () {
        span.style.color = colors[index % colors.length];
        setTimeout(function () { span.style.color = "#f1f1f1"; }, 900);
      }, index * 35);
    });
  });
})();

// Video style cursor trail colours
(function () {
  let title = document.getElementById("colorfulTitle");
  if (!title) return;
  let letters = Array.from(title.querySelectorAll(".letter"));
  letters.forEach(function (span, index) {
    span.addEventListener("mouseenter", function () {
      for (let offset = -3; offset <= 3; offset++) {
        let target = letters[index + offset];
        if (!target) continue;
        let hue = ((index + offset) * 28) % 360;
        target.style.color = "hsl(" + hue + ", 90%, 55%)";
        target.classList.add("lit");
        clearTimeout(target._fadeTimer);
        target._fadeTimer = setTimeout(function () {
          target.style.color = "#f1f1f1";
          target.classList.remove("lit");
        }, 1100 + Math.abs(offset) * 120);
      }
    });
  });
})();
