const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const mongoose = require("mongoose")

const app = express()

app.use(express.json())
app.use(cookieParser())

const allowedOrigins = [
  process.env.CLIENT_URL,
  "https://preppilot-igij.onrender.com",
  "http://localhost:5173",
  "http://localhost:3000"
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, server-to-server requests)
    if (!origin) return callback(null, true);
    
    // Check if origin matches allowed list or any .onrender.com domain
    if (allowedOrigins.includes(origin) || origin.endsWith(".onrender.com")) {
      return callback(null, origin);
    }
    
    return callback(new Error("CORS origin not allowed: " + origin));
  },
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")

app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

app.get("/health", (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1
  return res.status(databaseReady ? 200 : 503).json({ status: databaseReady ? "ok" : "unavailable" })
})

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Request body must contain valid JSON." })
  }
  if (err?.code === 11000) {
    return res.status(409).json({ message: "An account with this email or username already exists." })
  }
  if (err?.name === "ValidationError" || err?.name === "CastError") {
    return res.status(400).json({ message: "Please check the submitted account details." })
  }

  console.error(`Request failed (${err?.name || "Error"}) on ${req.method} ${req.path}`)
  return res.status(500).json({ message: "The request could not be completed. Please try again." })
})

module.exports = app
