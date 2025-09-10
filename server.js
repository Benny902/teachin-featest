import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// serve static frontend
app.use(express.static(path.join(__dirname, "public")));

// shared toggle state
let status = "Available";

// GET current status
app.get("/status", (req, res) => {
  res.json({ status });
});

// POST toggle
app.post("/toggle", (req, res) => {
  status = status === "Available" ? "Taken" : "Available";
  res.json({ status });
});

// optional: explicitly set
app.post("/set", (req, res) => {
  const { newStatus } = req.body;
  if (newStatus === "Available" || newStatus === "Taken") {
    status = newStatus;
    return res.json({ status });
  }
  res.status(400).json({ error: "Invalid status" });
});

// healthcheck
app.get("/health", (_, res) => res.send("OK"));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));
