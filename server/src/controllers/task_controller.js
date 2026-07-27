import pool from "../configs/database.js";

export const createTask = async (req, res) => {
  try {
    const { title, description, assigned_to, deadline, category } = req.body;
    let attachment = null;

    if (req.file) {
      attachment = `/uploads/${req.file.filename}`;
    }

    const result = await pool.query(
      `INSERT INTO tasks (title, description, assigned_to, created_by, attachment_url, deadline, category)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, description, assigned_to, req.user.id, attachment, deadline || null, category || null],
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

export const updateTasks = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const taskid = req.params.id;

    const task = await pool.query(
      `SELECT * FROM tasks WHERE id = $1`,
      [taskid]
    );

    if (task.rows.length === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (task.rows[0].assigned_to !== req.user.id) {
      return res.status(403).json({
        message: "You cannot update this task",
      });
    }

    const allowedStatus = [
      "Pending",
      "In Progress",
      "Completed",
    ];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Invalid task status",
      });
    }

    if (!remarks?.trim()) {
      return res.status(400).json({
        message: "Remarks are required",
      });
    }

    let employeeAttachment =
      task.rows[0].employee_attachment_url;

    if (req.file) {
      employeeAttachment = `/uploads/${req.file.filename}`;
    }

    const result = await pool.query(
      `UPDATE tasks
       SET
         status = $1,
         remarks = $2,
         employee_attachment_url = $3,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [status, remarks, employeeAttachment, taskid]
    );

    return res.status(200).json({
      message: "Task updated successfully",
      task: result.rows[0],
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};