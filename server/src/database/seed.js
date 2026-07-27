import pool from "../configs/database.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config();

const seedUsers = async()=>{
    try{
        const pepper = process.env.PEPPER_SECRET || "";
        const adminPassword =await bcrypt.hash("admin123" + pepper,10);
        const employeePassword =await bcrypt.hash("employee123" + pepper,10);
        await pool.query(`
            INSERT INTO users
            (name,email,password_hash,role)
            VALUES($1,$2,$3,$4),($5,$6,$7,$8)
            ON CONFLICT(email)
            DO NOTHING;
        `,
        ["Soheb_Admin","admin@test.com",adminPassword,"Admin",
        "Soheb_Employee","employee@test.com",employeePassword,"Employee"]
    );
console.log("Seed users created");
}
catch(error){
console.log(error);}
}
export default seedUsers;