import pool from "../configs/database.js";

const createTables = async () => {
  try {
    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname='user_role') THEN
          CREATE TYPE user_role AS ENUM ('Admin','Employee');
        END IF;

        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname='task_status') THEN
          CREATE TYPE task_status AS ENUM ('Pending','In Progress','Completed');
        END IF;
      END$$;

      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role user_role DEFAULT 'Employee',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        assigned_to INTEGER REFERENCES users(id),
        created_by INTEGER REFERENCES users(id),
        status task_status DEFAULT 'Pending',
        attachment_url VARCHAR(255),
        employee_attachment_url VARCHAR(255),
        remarks TEXT,
        deadline DATE,
        category VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE tasks ADD COLUMN IF NOT EXISTS deadline DATE;
      ALTER TABLE tasks ADD COLUMN IF NOT EXISTS category VARCHAR(100);
    `);

    console.log("Database tables created");
  } catch (error) {
    console.error("Database migration error:", error);
  }
};

export default createTables;
