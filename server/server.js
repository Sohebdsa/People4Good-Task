import dotenv from "dotenv";
import app from "./src/app.js";
import pool from "./src/configs/database.js";
import createTables from './src/database/schema.js'
import seedUsers from './src/database/seed.js'

dotenv.config();

const PORT = process.env.PORT;

const StartServer = async () => {
  try {   
    pool.connect().then(() => console.log("Connected to PostgreSQL")).catch((err) => console.error("Connection error", err));
    await createTables();
    await seedUsers();

    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  } catch (err) {
    console.error("Internal Server Error:", err);
  }
};

StartServer();