const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

// ----------------------
// DATABASE
// ----------------------
mongoose.connect("YOUR_MONGODB_ATLAS_URL")
  .then(() => console.log("MongoDB connecté"))
  .catch(err => console.log(err));

// ----------------------
// SCHEMAS
// ----------------------
const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,
  stats: {
    level: Number,
    botsKilled: Number,
    bombsPlaced: Number,
    bonuses: Number,
    score: Number
  }
});

const User = mongoose.model("User", UserSchema);

// ----------------------
// REGISTER
// ----------------------
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const exists = await User.findOne({ username });
  if (exists) return res.json({ error: "Pseudo déjà utilisé" });

  const hash = await bcrypt.hash(password, 10);

  const user = new User({
    username,
    password: hash,
    stats: {
      level: 1,
      botsKilled: 0,
      bombsPlaced: 0,
      bonuses: 0,
      score: 0
    }
  });

  await user.save();
  res.json({ success: true });
});

// ----------------------
// LOGIN
// ----------------------
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user) return res.json({ error: "Compte introuvable" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.json({ error: "Mot de passe incorrect" });

  res.json({ success: true, user });
});

// ----------------------
// SAVE SCORE
// ----------------------
app.post("/score", async (req, res) => {
  const { username, stats } = req.body;

  await User.updateOne(
    { username },
    { $set: { stats } }
  );

  res.json({ success: true });
});

// ----------------------
// LEADERBOARD
// ----------------------
app.get("/leaderboard", async (req, res) => {
  const top = await User.find({})
    .sort({ "stats.score": -1 })
    .limit(10);

  res.json(top);
});

// ----------------------
app.listen(3000, () => console.log("API en ligne sur port 3000"));
