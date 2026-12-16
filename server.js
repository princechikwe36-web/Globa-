
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    name: "AfroWave Global"
  });
});

app.get("/api/epidemic-test", async (req, res) => {
  const key = process.env.EPIDEMIC_API_KEY;

  if (!key) {
    return res.status(500).json({
      message: "API key is missing."
    });
  }

  try {
    const response = await fetch(
      "https://api.epidemicsound.com/v0/tracks/search?limit=5&term=afrobeats",
      {
        headers: {
          Authorization: `Bearer ${key}`,
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        message: "Epidemic Sound API request failed."
      });
    }

    const data = await response.json();

    res.json({
      connected: true,
      message: "Epidemic Sound API connected.",
      tracksFound: data.data?.length || 0
    });
  } catch (error) {
    res.status(502).json({
      message: "Unable to reach Epidemic Sound."
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AfroWave Global running on port ${PORT}`);
});
