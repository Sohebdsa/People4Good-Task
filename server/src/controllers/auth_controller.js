import pool from "../configs/database.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/jwt.js";

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email],
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    const pepper = process.env.PEPPER_SECRET || "";
    const hashedPassword = await bcrypt.hash(password + pepper, 10);

    const result = await pool.query(
      `INSERT INTO users(name,email,password_hash,role)
        VALUES($1,$2,$3,$4)
        RETURNING id,name,email,role`,
      [name, email, hashedPassword, role],
    );

    const user = result.rows[0];

    const token = generateToken(user);
    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, //7days is set for cookies life
    });
    res.status(201).json({
      message: "Registration successful",
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query("SELECT * FROM users WHERE email=$1", [
      email,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const user = result.rows[0];
    const PEPPER = process.env.PEPPER_SECRET || "";
    const isMatch = await bcrypt.compare(password + PEPPER, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid password",
      });
    }
    const token = generateToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, //7Days Age for this cookies is set
    });

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
export const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });

  res.json({
    success: true,
    message: "Logged out successfully",
  });
};
