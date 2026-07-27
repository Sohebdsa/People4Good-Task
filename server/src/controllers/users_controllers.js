import pool from "../configs/database.js";

//get all employees
export const getEmployees = async (req, res) => {
  try {
    const result = await pool.query(`
                select id,name,email from users where role = 'Employee'
            `);
            console.log(result.rows)
    res.json({
      employees: result.rows,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

export const getCurrentUser=(req,res)=>{
    res.json({
        success:true,
        user:req.user
    });
};