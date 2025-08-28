const express = require("express");
const router = express.Router();
const JWT = require("../jwt.js");

//based on jwt practical
const users = {
  CAB432: {
    user_id: 1,
    password: "supersecret",
    admin: false,
  },
  
  admin: {
    user_id: 2, 
    password: "admin",
    admin: true,
  },
};

// POST /login route
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = users[username];

  if (!user || password !== user.password) {
    return res.sendStatus(401);
  }

  console.log("Successful login by user", username);
  const token = JWT.generateAccessToken({ username });
  res.json({ authToken: token });
});

// Middleware to expose users for other routes to check permissions if needed
router.users = users;

module.exports = router;
