require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const emailRoute = require("./routes/mailRoutes");

app.use(cors());
app.use(express.json());
app.use("/api", emailRoute);

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
