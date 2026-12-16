
const grid = document.getElementById("trackGrid");
const notice = document.getElementById("notice");
const input = document.getElementById("searchInput");

let activeGenre = "";

async function loadTracks() {
  notice.textContent = "Searching global music...";
  grid.innerHTML = "";

  const query = input.value.trim();
  const appleTerm = query || activeGenre || "Afrobeats";

  const params = new URLSearchParams();

  if (query) params.set("q", query);
  if (activeGenre) params.set("genre", activeGenre);

  const appleParams = new URLSearchParams({
    q: appleTerm
  });

  try {
    const [epidemicResponse, appleResponse] = await Promise.allSettled([
      fetch(`/api/search?${params.toString()}`),
      fetch(`/api/apple-search?${appleParams.toString()}`)
    ]);

    let epidemicTracks = [];
    let appleTracks = [];

    if (epidemicResponse.status === "fulfilled" &&
        epidemicResponse.value.ok) {
      const data = await epidemicResponse.value.json();
      epidemicTracks = Array.isArray(data.results)
        ? data.results
        : [];
    }

    if (appleResponse.status === "fulfilled" &&
        appleResponse.value.ok) {
      const data = await appleResponse.value.json();
      appleTracks = Array.isArray(data.results)
        ? data.results
        : [];
    }

    // Put Apple Music results first when searching for a song.
    if (query) {
      appleTracks.sort((a, b) => {
        const search = query.toLowerCase();

        const score = track => {
          let points = 0;
          if (track.title.toLowerCase() === search) points += 10;
          if (track.title.toLowerCase().includes(search)) points += 5;
          if (track.artist.toLowerCase().includes(search)) points += 5;
          return points;
        };

        return score(b) - score(a);
      });
    }

    const combinedTracks = [
      ...appleTracks,
      ...epidemicTracks
    ];

    renderTracks(combinedTracks);

    notice.textContent = combinedTracks.length
      ? `Found ${appleTracks.length} Apple Music results and ${epidemicTracks.length} Epidemic Sound results.`
      : "No songs found. Try another search.";

  } catch (error) {
    console.error("AfroWave error:", error);
    notice.textContent = "Unable to load music. Please try again.";
  }
}

function renderTracks(tracks) {
  if (!tracks.length) {
    grid.innerHTML =
      '<p class="empty">No tracks found. Try another search.</p>';
    return;
  }

  grid.innerHTML = tracks.map(track => {
    const isApple = track.source === "Apple Music";

    const songLink = safeUrl(
      isApple ? track.url : "https://www.epidemicsound.com/"
    );

    const previewLink = safeUrl(track.previewUrl);

    return `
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
            <span>${escapeHtml(track.source || "Music")}</span>
          </div>

          ${isApple && previewLink
            ? `
              <p>30-second preview</p>
              <audio controls preload="none"
                src="${escapeHtml(previewLink)}">
              </audio>
            `
            : ""}

          <a href="${escapeHtml(songLink || "https://www.apple.com/apple-music/")}"
             target="_blank"
             rel="noopener noreferrer"
             class="track-link">
            ${isApple ? "OPEN IN APPLE MUSIC" : "EXPLORE EPIDEMIC SOUND"}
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

      
