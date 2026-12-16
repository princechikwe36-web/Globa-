
const grid = document.getElementById("trackGrid");
const notice = document.getElementById("notice");
const input = document.getElementById("searchInput");
const countrySelect = document.getElementById("countrySelect");
const genreSelect = document.getElementById("genreSelect");
const chartTitle = document.getElementById("chartTitle");

const countryNames = {
  global: "Global Top 100",
  ng: "Nigeria Top 100",
  za: "South Africa Top 100",
  gb: "UK Top 100",
  us: "USA Top 100",
  au: "Australia Top 100"
};

async function loadTracks() {
  const query = input.value.trim();
  const country = countrySelect.value;
  const genre = genreSelect.value;

  grid.innerHTML = "";
  notice.textContent = "Loading music...";

  chartTitle.textContent = query
    ? `Search Results: ${query}`
    : countryNames[country];

  try {
    let tracks = [];

    if (!query) {
      const response = await fetch(
        `/api/trending?country=${encodeURIComponent(country)}`
      );

      if (!response.ok) {
        throw new Error("Trending charts unavailable");
      }

      const data = await response.json();
      tracks = data.results || [];

      if (genre) {
        tracks = tracks.filter(track =>
          (track.genre || "").toLowerCase().includes(
            genre.toLowerCase()
          )
        );
      }

      notice.textContent = tracks.length
        ? `${tracks.length} chart songs found.`
        : "No songs found for this genre in this chart.";

    } else {
      const params = new URLSearchParams();
      params.set("q", query);

      if (genre) params.set("genre", genre);

      const appleParams = new URLSearchParams({
        q: query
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

      if (genre) {
        tracks = tracks.filter(track =>
          (track.genre || "").toLowerCase().includes(
            genre.toLowerCase()
          )
        );
      }

      notice.textContent =
        `${tracks.length} search results found.`;
    }

    renderTracks(tracks);

  } catch (error) {
    console.error("AfroWave error:", error);

    notice.textContent =
      "Unable to load music. Please try again.";

    grid.innerHTML =
      '<p class="empty">Music is temporarily unavailable.</p>';
  }
}

function renderTracks(tracks) {
  if (!tracks.length) {
    grid.innerHTML =
      '<p class="empty">No songs found. Try another selection.</p>';
    return;
  }

  grid.innerHTML = tracks.map((track, index) => {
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
              ? `<img
                   src="${escapeHtml(track.artwork)}"
                   alt="${escapeHtml(track.title)} artwork"
                   loading="lazy"
                   onerror="this.style.display='none'"
                 >`
              : '<div class="art-placeholder">♫</div>'
          }
        </div>

        <div class="track-info">

          <h3>
            ${track.rank
              ? `#${track.rank} `
              : `#${index + 1} `
            }
            ${escapeHtml(track.title)}
          </h3>

          <p>${escapeHtml(track.artist)}</p>

          <div class="track-meta">
            <span>${escapeHtml(track.genre || "Music")}</span>
            <span>${escapeHtml(track.source || "Music")}</span>
          </div>

          ${
            track.chartAppearances
              ? `<p>Appears in ${track.chartAppearances} country charts</p>`
              : ""
          }

          ${
            track.country
              ? `<p>Country: ${escapeHtml(track.country.toUpperCase())}</p>`
              : ""
          }

          ${
            isApple && previewLink
              ? `<p>30-second preview</p>
                 <audio controls preload="none"
                   src="${escapeHtml(previewLink)}">
                 </audio>`
              : ""
          }

          <a
            href="${escapeHtml(
              songLink || "https://music.apple.com/"
            )}"
            target="_blank"
            rel="noopener noreferrer"
            class="track-link"
          >
            ${isApple
              ? "OPEN SONG"
              : "EXPLORE EPIDEMIC SOUND"
            }
          </a>

        </div>
      </article>
    `;
  }).join("");
}

function safeUrl(value) {
  try {
    const url = new URL(value);

    return url.protocol === "https:"
      ? url.href
      : "";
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

countrySelect.addEventListener("change", loadTracks);
genreSelect.addEventListener("change", loadTracks);

loadTracks();
