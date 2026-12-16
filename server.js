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

app.get("/api/search", (req, res) => {
  res.json({
    results: [],
    message: "Music catalogue connection coming soon."
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AfroWave Global running on port ${PORT}`);
});
