const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const { requireAdmin, requireLogin, requireOwnPassword } = require("./middleware/auth");

const BUILD = path.join(__dirname, "../frontend/build");

module.exports = function createApp() {
  const app = express();
  // Behind the proxy of a host, the address of the visitor is in a header
  if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));

  app.use(cors());
  app.use(express.json());
  // Express 5 leaves req.body undefined when a request has no body
  app.use((req, res, next) => {
    req.body ??= {};
    next();
  });

  app.use("/api/auth", require("./routes/authRoutes")());
  app.use("/api", requireLogin, requireOwnPassword);
  app.use("/api/employees", require("./routes/employeeRoutes"));
  app.use("/api/leaves", require("./routes/leaveRoutes"));
  app.use("/api/users", requireAdmin, require("./routes/userRoutes"));
  app.use("/api/log", requireAdmin, require("./routes/logRoutes"));
  app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

  // After `npm run build` in the front end, one server is enough for both
  if (fs.existsSync(BUILD)) {
    app.use(express.static(BUILD));
    app.use((req, res) => res.sendFile(path.join(BUILD, "index.html")));
  }

  app.use((err, req, res, next) => {
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid id", error: "Invalid id" });
    if (err.name === "ValidationError") return res.status(400).json({ error: err.message });
    if (err.code === 11000) return res.status(400).json({ error: "Email already exists" });
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "The request is not valid" });
    console.error(err);
    res.status(500).json({ message: "Internal server error", error: "Internal server error" });
  });

  return app;
};
