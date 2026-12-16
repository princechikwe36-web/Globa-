
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;
const API = "https://api.epidemicsound.com/v0";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", name: "AfroWave Global" });
});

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
    const tracks = payload.tracks || [];

    const results = tracks.map(track => ({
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
      message: results.length
        ? "Epidemic Sound catalogue loaded."
        : "No tracks found. Try another search."
    });

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;
const API = "https://api.epidemicsound.com/v0";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", name: "AfroWave Global" });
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
    const tracks = payload.tracks || [];

    const results = tracks.map(track => ({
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
      message: results.length
        ? "Epidemic Sound catalogue loaded."
        : "No tracks found."
    });

  } catch (error) {
    console.error("Music search error:", error.message);
    res.status(502).json({
      results: [],
      message: "Music catalogue unavailable."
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
      throw new Error("Apple search failed");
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
      message: "Apple Music search unavailable."
    });
  }
});

// KEEP THIS ROUTE LAST
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AfroWave Global running on port ${PORT}`);
});

  } catch (error) {
    console.error("Music search error:", error.message);
    res.status(502).json({
      results: [],
      message: "Music catalogue unavailable. Please try again."
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

