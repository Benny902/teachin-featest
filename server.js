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

// explicitly set
app.post("/set", (req, res) => {
  const { newStatus } = req.body;
  if (newStatus === "Available" || newStatus === "Taken") {
    status = newStatus;
    return res.json({ status });
  }
  res.status(400).json({ error: "Invalid status" });
});

// Teams Outgoing Webhook (simple version)
app.post("/webhook", (req, res) => {
  const text = (req.body.text || "").trim().toLowerCase();
  const user = req.body.from?.name || "Someone";

  let replyText;

  if (text === "" || text === "status") {
    // just @featest
    replyText = `Featest is currently ${status === "Available" ? "✅ Available" : "❌ Taken"}`;
  } else if (text.includes("take")) {
    status = "Taken";
    replyText = `${user} set Featest to ❌ Taken`;
  } else if (text.includes("free")) {
    status = "Available";
    replyText = `${user} set Featest to ✅ Available`;
  } else {
    replyText = "Unknown command. Try `@featest`, `@featest take`, or `@featest free`.";
  }

  const reply = {
    type: "message",
    text: replyText
  };

  res.json(reply);
});

// healthcheck
app.get("/health", (_, res) => res.send("OK"));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));
