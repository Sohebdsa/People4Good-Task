import dotenv from "dotenv";
import app from "./src/app.js";
import pool from "./src/configs/database.js";

dotenv.config();

const PORT = process.env.PORT;

pool
  .connect()
  .then(() => console.log("Connected to PostgreSQL"))
  .catch((err) => console.error("Connection error", err));

app.listen(PORT, () => {
  console.log(`server Started on port ${PORT}`);
});
