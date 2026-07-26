import pool from "../configs/database.js";

export const createTask = async (req, res) => {
  try {
    const { title, description, assigned_to } = req.body;

    const result = await pool.query(
      `insert into tasks (title,description,assigned_to,created_by) values($1,$2,$3,$4) returning *`,
      [title, description, assigned_to, req.id],
    );
    res.status(201).json({
      message: "Task Created",
      task: result.rows[0],
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Server error",
    });
  }
};

export const getTasks = async (req, res) => {
  try {
    let result;
    if (req.user.role === "Admin") {
      result = await pool.query(
        `SELECT tasks.*,users.name AS employee_name FROM tasks 
        JOIN users
        ON tasks.assigned_to=users.id
        ORDER BY tasks.created_at DESC`,
      );
    } else {
      result = await pool.query(`
        SELECT *
        FROM tasks
        WHERE assigned_to=$1
        ORDER BY created_at DESC`,
        [req.user.id],
      );
    }
    res.json({
      tasks: result.rows,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

export const updateTasks = async(req,res)=>{
    try{
      const {status,remarks} = req.body || {};
      const taskid = req.params.id
      const task = await pool.query(`
        select * from tasks where id =$1
        `,[taskid])
    
      if(task.rows.length ===0){
        return res.json({
          message:"Task not found"
        })
      }
      if(task.rows[0].assigned_to !== req.user.id){
        return res.status(403).json({
          message:"You cannot update this Task"
        })
      }
      const result = await pool.query(`
          update tasks set status=$1,remarks=$2,updated_at = CURRENT_TIMESTAMP
          where id = $3 returning *
        `,[status,remarks,taskid])

        return res.json({
          message:"Task Updated",
          task:result.rows[0]
        })
      }catch(err){
       console.log(err)
       res.status(403),json({
        message:"Internal Server Error"
       })
      }
}