
const grid = document.getElementById("trackGrid");
const notice = document.getElementById("notice");
const input = document.getElementById("searchInput");

let activeGenre = "";
let loading = false;

async function loadTracks() {
  if (loading) return;

  loading = true;
  notice.textContent = "Loading global music...";
  grid.innerHTML = "";

  const params = new URLSearchParams();

  if (input.value.trim()) {
    params.set("q", input.value.trim());
  }

  if (activeGenre) {
    params.set("genre", activeGenre);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    const response = await fetch(
      `/api/search?${params.toString()}`,
      { signal: controller.signal }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error("Server error: " + response.status);
    }

    const data = await response.json();

    if (!Array.isArray(data.results)) {
      throw new Error("Invalid music response");
    }

    renderTracks(data.results);
    notice.textContent = data.message || "Music catalogue loaded.";

  } catch (error) {
    console.error("AfroWave error:", error);

    notice.textContent = error.name === "AbortError"
      ? "Music request timed out. Please try again."
      : "Unable to load music. Please refresh and try again.";

  } finally {
    loading = false;
  }
}

function renderTracks(tracks) {
  if (!tracks.length) {
    grid.innerHTML =
      '<p class="empty">No tracks found. Try another search.</p>';
    return;
  }

  grid.innerHTML = tracks.map(track => `
    <article class="track">
      <div class="track-artwork">
        ${track.artwork
          ? `<img src="${escapeHtml(track.artwork)}"
               alt="${escapeHtml(track.title)} artwork"
               loading="lazy"
               onerror="this.style.display='none'">`
          : '<div class="art-placeholder">♫</div>'}
      </div>

      <div class="track-info">
        <h3>${escapeHtml(track.title)}</h3>
        <p>${escapeHtml(track.artist)}</p>

        <div class="track-meta">
          <span>${escapeHtml(track.genre || "Music")}</span>
          ${track.bpm ? `<span>${escapeHtml(track.bpm)} BPM</span>` : ""}
        </div>

        <a href="https://www.epidemicsound.com/"
           target="_blank"
           rel="noopener noreferrer"
           class="track-link">
          VIEW TRACK
        </a>
      </div>
    </article>
  `).join("");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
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
