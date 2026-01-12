let items = JSON.parse(localStorage.getItem("watchlist")) || [];

const form = document.getElementById("movieForm");
const list = document.getElementById("movieList");
const search = document.getElementById("search");
const filterStatus = document.getElementById("filterStatus");
const filterCategory = document.getElementById("filterCategory");

function saveItems() {
  localStorage.setItem("watchlist", JSON.stringify(items));
}

function renderItems() {
  list.innerHTML = "";

  const filtered = items.filter(item => {
    const matchText = item.title.toLowerCase().includes(search.value.toLowerCase());
    const matchStatus = filterStatus.value === "All" || item.status === filterStatus.value;
    const matchCategory = filterCategory.value === "All" || item.category === filterCategory.value;
    return matchText && matchStatus && matchCategory;
  });

  filtered.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <h3>${item.title}</h3>
      <p><strong>Category:</strong> ${item.category}</p>
      <p><strong>Genre:</strong> ${item.genre}</p>
      <p><strong>Status:</strong> ${item.status}</p>
      <p><strong>Rating:</strong> ${item.rating || "N/A"}</p>
      <p>${item.notes}</p>

      <button onclick="cycleStatus(${index})">Update Status</button>
      <button onclick="editRating(${index})">Edit Rating</button>

      <div class="rank-buttons">
        <button onclick="moveUp(${index})">⬆ Move Up</button>
        <button onclick="moveDown(${index})">⬇ Move Down</button>
      </div>
    `;

    list.appendChild(card);
  });
}

function cycleStatus(index) {
  const order = ["Planned", "Watching", "Finished"];
  const current = order.indexOf(items[index].status);
  items[index].status = order[(current + 1) % order.length];
  saveItems();
  renderItems();
}

function editRating(index) {
  const newRating = prompt("Enter new rating (1-5):", items[index].rating);
  if (newRating !== null) {
    items[index].rating = newRating;
    saveItems();
    renderItems();
  }
}

function moveUp(index) {
  if (index === 0) return;
  [items[index - 1], items[index]] = [items[index], items[index - 1]];
  saveItems();
  renderItems();
}

function moveDown(index) {
  if (index === items.length - 1) return;
  [items[index + 1], items[index]] = [items[index], items[index + 1]];
  saveItems();
  renderItems();
}

form.addEventListener("submit", e => {
  e.preventDefault();

  const item = {
    title: title.value,
    category: category.value,
    genre: genre.value,
    status: status.value,
    rating: rating.value,
    notes: notes.value
  };

  items.push(item);
  saveItems();
  renderItems();
  form.reset();
});

search.addEventListener("input", renderItems);
filterStatus.addEventListener("change", renderItems);
filterCategory.addEventListener("change", renderItems);

// Export JSON
document.getElementById("exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(items)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "watchlist.json";
  link.click();
};

// Import JSON
document.getElementById("importInput").addEventListener("change", e => {
  const file = e.target.files[0];
  const reader = new FileReader();

  reader.onload = () => {
    items = JSON.parse(reader.result);
    saveItems();
    renderItems();
  };

  reader.readAsText(file);
});

renderItems();
