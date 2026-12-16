const grid = document.getElementById("trackGrid");
const notice = document.getElementById("notice");
const input = document.getElementById("searchInput");
let activeGenre = "";

async function loadTracks() {
  notice.textContent = "Searching music catalogue...";
  const params = new URLSearchParams();
  if (input.value.trim()) params.set("q", input.value.trim());
  if (activeGenre) params.set("genre", activeGenre);

  try {
    const response = await fetch(`/api/search?${params}`);
    const data = await response.json();
    renderTracks(data.results || []);
    notice.textContent = data.message || "Music catalogue connected.";
  } catch (error) {
    notice.textContent = "Unable to load music. Please try again.";
  }
}

function renderTracks(tracks) {
  if (!tracks.length) {
    grid.innerHTML = '<p class="empty">No tracks found yet. Connect a music catalogue to get live results.</p>';
    return;
  }

  grid.innerHTML = tracks.map(track => `
    <article class="track">
      <div class="track-top">
        <div class="art">♫</div>
        <div>
          <h3>${escapeHtml(track.title)}</h3>
          <p>${escapeHtml(track.artist)}</p>
        </div>
      </div>
      <span class="tag">${escapeHtml(track.genre || "Music")} · ${escapeHtml(track.source || "Catalogue")}</span>
    </article>
  `).join("");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  loadTracks();
});

document.getElementById("genres").addEventListener("click", event => {
  const button = event.target.closest("button[data-genre]");
  if (!button) return;

  activeGenre = button.dataset.genre;
  document.querySelectorAll(".genres button").forEach(chip => {
    chip.classList.toggle("active", chip === button);
  });

  loadTracks();
});

loadTracks();
