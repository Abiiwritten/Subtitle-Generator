require('dotenv').config(); // Add this at the very top
const express = require("express");

const JWT = require("./jwt.js");
const path = require("path");

//routes
const authRouter = require("./routes/auth.js");
const fileRouter = require("./routes/fileUtils.js");

const app = express();
const port = process.env.PORT || 3000; // Use env var or fallback to 3000

app.use(express.json()); //needs to be first for the req.body 

app.use(express.static(path.join(__dirname, "public")));

//use routes
app.use(authRouter); //login route
app.use('/file', fileRouter);

//based off code from jwt express token practical

// Main page protected by our authentication middleware
app.get("/", JWT.authenticateToken, (req, res) => {
   res.sendFile(path.join(__dirname, "public", "index.html"));
});


app.listen(port, () => {
   console.log(`Server listening on port ${port}.`);
});
