
const grid = document.getElementById("trackGrid");
const notice = document.getElementById("notice");
const input = document.getElementById("searchInput");

let activeGenre = "";

async function loadTracks() {
  notice.textContent = "Loading music...";
  grid.innerHTML = "";

  const query = input.value.trim();

  try {
    let tracks = [];

    if (!query && !activeGenre) {
      // HOMEPAGE: GLOBAL TRENDING
      const response = await fetch("/api/trending");

      if (!response.ok) {
        throw new Error("Trending charts unavailable");
      }

      const data = await response.json();
      tracks = data.results || [];

      notice.textContent = data.message || "Global Trending";
    } else {
      // SEARCH: APPLE MUSIC + EPIDEMIC SOUND
      const appleTerm = query || activeGenre;

      const params = new URLSearchParams();

      if (query) params.set("q", query);
      if (activeGenre) params.set("genre", activeGenre);

      const appleParams = new URLSearchParams({
        q: appleTerm
      });

      const [epidemicResponse, appleResponse] =
        await Promise.allSettled([
          fetch(`/api/search?${params.toString()}`),
          fetch(`/api/apple-search?${appleParams.toString()}`)
        ]);

      let epidemicTracks = [];
      let appleTracks = [];

      if (
        epidemicResponse.status === "fulfilled" &&
        epidemicResponse.value.ok
      ) {
        const data = await epidemicResponse.value.json();
        epidemicTracks = data.results || [];
      }

      if (
        appleResponse.status === "fulfilled" &&
        appleResponse.value.ok
      ) {
        const data = await appleResponse.value.json();
        appleTracks = data.results || [];
      }

      tracks = [...appleTracks, ...epidemicTracks];

      notice.textContent =
        `Found ${appleTracks.length} Apple Music results and ${epidemicTracks.length} Epidemic Sound results.`;
    }

    renderTracks(tracks);

  } catch (error) {
    console.error("AfroWave error:", error);
    notice.textContent = "Unable to load music. Please try again.";
    grid.innerHTML =
      '<p class="empty">Music is temporarily unavailable.</p>';
  }
}

function renderTracks(tracks) {
  if (!tracks.length) {
    grid.innerHTML =
      '<p class="empty">No songs found. Try another search.</p>';
    return;
  }

  grid.innerHTML = tracks.map(track => {
    const isApple =
      track.source === "Apple Music" ||
      track.source === "Apple Music Charts";

    const songLink = safeUrl(
      isApple
        ? track.url
        : "https://www.epidemicsound.com/"
    );

    const previewLink = safeUrl(track.previewUrl);

    return `
      <article class="track">
        <div class="track-artwork">
          ${
            track.artwork
              ? `<img src="${escapeHtml(track.artwork)}"
                   alt="${escapeHtml(track.title)} artwork"
                   loading="lazy"
                   onerror="this.style.display='none'">`
              : '<div class="art-placeholder">♫</div>'
          }
        </div>

        <div class="track-info">
          <h3>${escapeHtml(track.title)}</h3>
          <p>${escapeHtml(track.artist)}</p>

          <div class="track-meta">
            <span>${escapeHtml(track.genre || "Music")}</span>
            <span>${escapeHtml(track.source || "Music")}</span>
          </div>

          ${
            track.rank
              ? `<p>Chart rank: #${track.rank} · ${escapeHtml(track.country.toUpperCase())}</p>`
              : ""
          }

          ${
            track.chartAppearances
              ? `<p>Appears in ${track.chartAppearances} country charts</p>`
              : ""
          }

          ${
            isApple && previewLink
              ? `<p>30-second preview</p>
                 <audio controls preload="none"
                   src="${escapeHtml(previewLink)}"></audio>`
              : ""
          }

          <a href="${escapeHtml(songLink || "https://music.apple.com/")}"
             target="_blank"
             rel="noopener noreferrer"
             class="track-link">
            ${isApple ? "OPEN SONG" : "EXPLORE EPIDEMIC SOUND"}
          </a>
        </div>
      </article>
    `;
  }).join("");
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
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

document.getElementById("searchForm").addEventListener(
  "submit",
  event => {
    event.preventDefault();
    loadTracks();
  }
);

document.getElementById("genres").addEventListener(
  "click",
  event => {
    const button = event.target.closest("button[data-genre]");
    if (!button) return;

    activeGenre = button.dataset.genre;

    document.querySelectorAll(".genres button").forEach(chip => {
      chip.classList.toggle("active", chip === button);
    });

    loadTracks();
  }
);

loadTracks();
