
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;
const API = "https://api.epidemicsound.com/v0";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const countries = ["ng", "za", "gb", "us", "au"];

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    name: "AfroWave Global"
  });
});

// EPIDEMIC SOUND SEARCH
app.get("/api/search", async (req, res) => {
  const key = process.env.EPIDEMIC_API_KEY;

  if (!key) {
    return res.status(500).json({
      results: [],
      message: "Music API key is missing."
    });
  }

  try {
    const params = new URLSearchParams();
    params.set("limit", "24");

    const searchTerm = [
      req.query.q || "",
      req.query.genre || ""
    ].filter(Boolean).join(" ");

    if (searchTerm) {
      params.set("term", searchTerm);
      params.set("sort", "Relevance");
      params.set("order", "desc");
    } else {
      params.set("sort", "Popularity");
      params.set("order", "desc");
    }

    const response = await fetch(
      `${API}/tracks/search?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${key}`,
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Epidemic API returned ${response.status}`);
    }

    const payload = await response.json();

    const results = (payload.tracks || []).map(track => ({
      id: track.id,
      title: track.title || "Untitled",
      artist: (track.mainArtists || []).join(", ") || "Unknown artist",
      genre: (track.genres || []).map(g => g.name).join(", ") || "Music",
      artwork: track.images?.M || track.images?.default || "",
      bpm: track.bpm || null,
      previewOnly: track.isPreviewOnly === true,
      source: "Epidemic Sound"
    }));

    res.json({
      results,
      message: "Epidemic Sound catalogue loaded."
    });

  } catch (error) {
    console.error("Epidemic search error:", error.message);
    res.status(502).json({
      results: [],
      message: "Epidemic Sound unavailable."
    });
  }
});

// APPLE MUSIC SEARCH
app.get("/api/apple-search", async (req, res) => {
  try {
    const term = req.query.q || "Afrobeats";

    const params = new URLSearchParams({
      term,
      entity: "song",
      country: "ng",
      limit: "24"
    });

    const response = await fetch(
      `https://itunes.apple.com/search?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error(`Apple returned ${response.status}`);
    }

    const data = await response.json();

    const results = (data.results || []).map(track => ({
      id: String(track.trackId),
      title: track.trackName || "Unknown title",
      artist: track.artistName || "Unknown artist",
      genre: track.primaryGenreName || "Music",
      artwork: track.artworkUrl100 || "",
      previewUrl: track.previewUrl || null,
      url: track.trackViewUrl || "",
      source: "Apple Music"
    }));

    res.json({
      results,
      message: results.length
        ? "Apple Music catalogue loaded."
        : "No Apple Music results found."
    });

  } catch (error) {
    console.error("Apple search error:", error.message);
    res.status(502).json({
      results: [],
      message: "Apple Music unavailable."
    });
  }
});

// GLOBAL AND COUNTRY TRENDING CHARTS
app.get("/api/trending", async (req, res) => {
  const selectedCountry = (req.query.country || "global").toLowerCase();

  const selectedCountries =
    selectedCountry === "global"
      ? countries
      : countries.includes(selectedCountry)
        ? [selectedCountry]
        : null;

  if (!selectedCountries) {
    return res.status(400).json({
      results: [],
      message: "Unsupported country."
    });
  }

  try {
    const feeds = await Promise.allSettled(
      selectedCountries.map(async country => {
        const url =
          `https://rss.applemarketingtools.com/api/v2/${country}/music/most-played/100/songs.json`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Chart unavailable: ${country}`);
        }

        const data = await response.json();

        return (data.feed?.results || []).map((song, index) => ({
          id: String(song.id),
          title: song.name,
          artist: song.artistName,
          artwork: song.artworkUrl100 || "",
          url: song.url || "",
          genre: song.genres?.[0]?.name || "Music",
          country,
          rank: index + 1,
          source: "Apple Music Charts"
        }));
      })
    );

    const successfulFeeds = feeds
      .filter(feed => feed.status === "fulfilled")
      .map(feed => feed.value);

    const allSongs = successfulFeeds.flat();

    const grouped = new Map();

    for (const song of allSongs) {
      const existing = grouped.get(song.id);

      if (existing) {
        existing.chartAppearances++;
        existing.countries.push(song.country);
      } else {
        grouped.set(song.id, {
          ...song,
          chartAppearances: 1,
          countries: [song.country]
        });
      }
    }

    let results = [...grouped.values()];

    if (selectedCountry === "global") {
      results.sort((a, b) =>
        b.chartAppearances - a.chartAppearances ||
        a.rank - b.rank
      );

      results = results.slice(0, 100);
    } else {
      results.sort((a, b) => a.rank - b.rank);
    }

    res.json({
      results,
      country: selectedCountry,
      countriesLoaded: successfulFeeds.length,
      message: results.length
        ? "Trending charts loaded successfully."
        : "No chart results available."
    });

  } catch (error) {
    console.error("Trending error:", error.message);

    res.status(502).json({
      results: [],
      message: "Trending charts are temporarily unavailable."
    });
  }
});

// HOMEPAGE — KEEP LAST
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// START SERVER
app.listen(PORT, "0.0.0.0", () => {
  console.log(`AfroWave Global running on port ${PORT}`);
});
