import asyncHandler from "express-async-handler";
import Notice from "../models/notis.js";
import Task from "../models/taskModel.js";
import User from "../models/userModel.js";

const createTask = asyncHandler(async (req, res) => {
  try {
    const { userId } = req.user;
    const {
      title,
      team,
      stage,
      date,
      priority,
      category,
      recurring,
      assets,
      links,
      description,
    } = req.body;

    //alert users of the task
    let text = "New task has been assigned to you";
    if (team?.length > 1) {
      text = text + ` and ${team?.length - 1} others.`;
    }

    text =
      text +
      ` The task priority is set a ${priority} priority, so check and act accordingly. The task date is ${new Date(
        date
      ).toDateString()}. Thank you!!!`;

    const activity = {
      type: "assigned",
      activity: text,
      by: userId,
    };
    let newLinks = null;

    if (links) {
      newLinks = links?.split(",");
    }

    const task = await Task.create({
      title,
      team,
      stage: stage.toLowerCase(),
      date,
      priority: priority.toLowerCase(),
      category: category || "General",
      recurring: (recurring || "none").toLowerCase(),
      assets,
      activities: activity,
      links: newLinks || [],
      description,
    });

    await Notice.create({
      team,
      text,
      task: task._id,
    });

    const users = await User.find({
      _id: team,
    });

    if (users) {
      for (let i = 0; i < users.length; i++) {
        const user = users[i];

        await User.findByIdAndUpdate(user._id, { $push: { tasks: task._id } });
      }
    }

    res
      .status(200)
      .json({ status: true, task, message: "Task created successfully." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: false, message: error.message });
  }
});

const duplicateTask = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const task = await Task.findById(id);

    //alert users of the task
    let text = "New task has been assigned to you";
    if (team.team?.length > 1) {
      text = text + ` and ${task.team?.length - 1} others.`;
    }

    text =
      text +
      ` The task priority is set a ${
        task.priority
      } priority, so check and act accordingly. The task date is ${new Date(
        task.date
      ).toDateString()}. Thank you!!!`;

    const activity = {
      type: "assigned",
      activity: text,
      by: userId,
    };

    const newTask = await Task.create({
      ...task,
      title: "Duplicate - " + task.title,
    });

    newTask.team = task.team;
    newTask.subTasks = task.subTasks;
    newTask.assets = task.assets;
    newTask.links = task.links;
    newTask.priority = task.priority;
    newTask.stage = task.stage;
    newTask.activities = activity;
    newTask.description = task.description;

    await newTask.save();

    await Notice.create({
      team: newTask.team,
      text,
      task: newTask._id,
    });

    res
      .status(200)
      .json({ status: true, message: "Task duplicated successfully." });
  } catch (error) {
    return res.status(500).json({ status: false, message: error.message });
  }
});

const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;
  const {
    title,
    date,
    team,
    stage,
    priority,
    category,
    recurring,
    assets,
    links,
    description,
  } = req.body;

  try {
    const task = await Task.findById(id);

    let newLinks = [];

    if (links) {
      newLinks = links.split(",");
    }

    task.title = title;
    task.date = date;
    task.priority = priority.toLowerCase();
    task.category = category || task.category;
    task.recurring = (recurring || task.recurring || "none").toLowerCase();
    task.assets = assets;
    task.stage = stage.toLowerCase();
    task.team = team;
    task.links = newLinks;
    task.description = description;
    task.activities.push({
      type: "in progress",
      activity: "Task details updated.",
      by: userId,
    });

    await task.save();

    res
      .status(200)
      .json({ status: true, message: "Task duplicated successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const updateTaskStage = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { stage } = req.body;
    const { userId } = req.user;

    const task = await Task.findById(id);

    task.stage = stage.toLowerCase();
    task.activities.push({
      type: stage.toLowerCase() === "completed" ? "completed" : "in progress",
      activity: `Task status changed to ${stage}.`,
      by: userId,
    });

    await task.save();

    res
      .status(200)
      .json({ status: true, message: "Task stage changed successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const updateSubTaskStage = asyncHandler(async (req, res) => {
  try {
    const { taskId, subTaskId } = req.params;
    const { status } = req.body;
    const { userId } = req.user;

    const task = await Task.findOneAndUpdate(
      {
        _id: taskId,
        "subTasks._id": subTaskId,
      },
      {
        $set: {
          "subTasks.$.isCompleted": status,
        },
      },
      { new: true }
    );

    task.activities.push({
      type: status ? "completed" : "in progress",
      activity: status
        ? "A sub-task was marked done."
        : "A sub-task was marked in progress.",
      by: userId,
    });
    await task.save();

    res.status(200).json({
      status: true,
      message: status
        ? "Task has been marked completed"
        : "Task has been marked uncompleted",
    });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ status: false, message: error.message });
  }
});

const createSubTask = asyncHandler(async (req, res) => {
  const { title, tag, date } = req.body;
  const { id } = req.params;
  const { userId } = req.user;

  try {
    const newSubTask = {
      title,
      date,
      tag,
      isCompleted: false,
    };

    const task = await Task.findById(id);

    task.subTasks.push(newSubTask);
    task.activities.push({
      type: "assigned",
      activity: `Sub-task "${title}" added.`,
      by: userId,
    });

    await task.save();

    res
      .status(200)
      .json({ status: true, message: "SubTask added successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const getTasks = asyncHandler(async (req, res) => {
  const { userId, isAdmin } = req.user;
  const {
    stage,
    isTrashed,
    search,
    category,
    includeArchived,
    priority,
    dateFrom,
    dateTo,
  } = req.query;

  let query = {
    isTrashed: isTrashed ? true : false,
  };

  if (includeArchived !== "true") {
    query.isArchived = false;
  }

  if (!isAdmin) {
    query.team = { $all: [userId] };
  }
  if (stage) {
    query.stage = stage;
  }
  if (priority) {
    query.priority = priority.toLowerCase();
  }
  if (category) {
    query.category = { $regex: category, $options: "i" };
  }
  if (dateFrom || dateTo) {
    query.date = {};
    if (dateFrom) {
      query.date.$gte = new Date(dateFrom);
    }
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      query.date.$lte = end;
    }
  }

  if (search) {
    const searchQuery = {
      $or: [
        { title: { $regex: search, $options: "i" } },
        { stage: { $regex: search, $options: "i" } },
        { priority: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ],
    };
    query = { ...query, ...searchQuery };
  }

  let queryResult = Task.find(query)
    .populate({
      path: "team",
      select: "name title email",
    })
    .sort({ _id: -1 });

  const tasks = await queryResult;

  res.status(200).json({
    status: true,
    tasks,
  });
});

const getTask = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id)
      .populate({
        path: "team",
        select: "name title role email",
      })
      .populate({
        path: "activities.by",
        select: "name",
      })
      .sort({ _id: -1 });

    res.status(200).json({
      status: true,
      task,
    });
  } catch (error) {
    console.log(error);
    throw new Error("Failed to fetch task", error);
  }
});

const postTaskActivity = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId } = req.user;
  const { type, activity } = req.body;

  try {
    const task = await Task.findById(id);

    const data = {
      type,
      activity,
      by: userId,
    };
    task.activities.push(data);

    await task.save();

    res
      .status(200)
      .json({ status: true, message: "Activity posted successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const trashTask = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const task = await Task.findById(id);

    task.isTrashed = true;

    await task.save();

    res.status(200).json({
      status: true,
      message: `Task trashed successfully.`,
    });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const deleteRestoreTask = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { actionType } = req.query;

    if (actionType === "delete") {
      await Task.findByIdAndDelete(id);
    } else if (actionType === "deleteAll") {
      await Task.deleteMany({ isTrashed: true });
    } else if (actionType === "restore") {
      const resp = await Task.findById(id);

      resp.isTrashed = false;

      resp.save();
    } else if (actionType === "restoreAll") {
      await Task.updateMany(
        { isTrashed: true },
        { $set: { isTrashed: false } }
      );
    }

    res.status(200).json({
      status: true,
      message: `Operation performed successfully.`,
    });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const dashboardStatistics = asyncHandler(async (req, res) => {
  try {
    const { userId, isAdmin } = req.user;

    // Fetch all tasks from the database
    const allTasks = isAdmin
      ? await Task.find({
          isTrashed: false,
          isArchived: false,
        })
          .populate({
            path: "team",
            select: "name role title email",
          })
          .sort({ _id: -1 })
      : await Task.find({
          isTrashed: false,
          isArchived: false,
          team: { $all: [userId] },
        })
          .populate({
            path: "team",
            select: "name role title email",
          })
          .sort({ _id: -1 });

    const users = await User.find({ isActive: true })
      .select("name title role isActive createdAt")
      .limit(10)
      .sort({ _id: -1 });

    // Group tasks by stage and calculate counts
    const groupedTasks = allTasks?.reduce((result, task) => {
      const stage = task.stage;

      if (!result[stage]) {
        result[stage] = 1;
      } else {
        result[stage] += 1;
      }

      return result;
    }, {});

    const graphData = Object.entries(
      allTasks?.reduce((result, task) => {
        const { priority } = task;
        result[priority] = (result[priority] || 0) + 1;
        return result;
      }, {})
    ).map(([name, total]) => ({ name, total }));

    // Calculate total tasks
    const totalTasks = allTasks.length;
    const last10Task = allTasks?.slice(0, 10);

    // Combine results into a summary object
    const summary = {
      totalTasks,
      last10Task,
      users: isAdmin ? users : [],
      tasks: groupedTasks,
      graphData,
    };

    res
      .status(200)
      .json({ status: true, ...summary, message: "Successfully." });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ status: false, message: error.message });
  }
});

const updateTaskDate = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.body;
    const { userId, isAdmin } = req.user;

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ status: false, message: "Task not found" });
    }

    if (!isAdmin) {
      const hasAccess = task.team.some((memberId) => memberId.toString() === userId);
      if (!hasAccess) {
        return res.status(403).json({
          status: false,
          message: "Not authorized to update this task date.",
        });
      }
    }

    task.date = new Date(date);
    task.activities.push({
      type: "in progress",
      activity: `Task due date updated to ${new Date(date).toDateString()}.`,
      by: userId,
    });
    await task.save();

    res.status(200).json({
      status: true,
      message: "Task date updated successfully.",
      task,
    });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const toggleArchiveTask = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const { archived } = req.body;
    const { userId } = req.user;

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ status: false, message: "Task not found" });
    }

    task.isArchived = Boolean(archived);
    task.activities.push({
      type: task.isArchived ? "completed" : "started",
      activity: task.isArchived
        ? "Task archived."
        : "Task moved out of archive.",
      by: userId,
    });
    await task.save();

    return res.status(200).json({
      status: true,
      message: task.isArchived ? "Task archived." : "Task restored from archive.",
      task,
    });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
});

const importDemoTodos = asyncHandler(async (req, res) => {
  try {
    const { userId } = req.user;
    const { limit = 25, clearExisting = false } = req.body ?? {};

    const parsedLimit = Math.min(Math.max(Number(limit) || 25, 1), 200);

    if (clearExisting) {
      await Task.deleteMany({});
    }

    const response = await fetch("https://jsonplaceholder.typicode.com/todos");

    if (!response.ok) {
      return res.status(502).json({
        status: false,
        message: "Failed to fetch demo todos from JSONPlaceholder.",
      });
    }

    const todos = await response.json();
    const selectedTodos = todos.slice(0, parsedLimit);

    const toPriority = (todoId) => {
      if (todoId % 5 === 0) return "high";
      if (todoId % 3 === 0) return "medium";
      return "low";
    };

    const toStage = (todo) => {
      if (todo.completed) return "completed";
      return todo.id % 2 === 0 ? "in progress" : "todo";
    };

    const buildEnglishTitle = (todo) => {
      const actions = [
        "Review",
        "Update",
        "Plan",
        "Prepare",
        "Track",
        "Organize",
        "Finalize",
        "Coordinate",
      ];
      const subjects = [
        "project timeline",
        "team meeting notes",
        "client follow-up",
        "weekly report",
        "release checklist",
        "task backlog",
        "quality review",
        "sprint goals",
      ];

      const action = actions[todo.id % actions.length];
      const subject = subjects[todo.id % subjects.length];

      return `${action} ${subject} #${todo.id}`;
    };

    const now = Date.now();
    const payload = selectedTodos.map((todo, index) => ({
      title: buildEnglishTitle(todo),
      description: `US English demo task imported from JSONPlaceholder item #${todo.id}.`,
      date: new Date(now + index * 24 * 60 * 60 * 1000),
      stage: toStage(todo),
      priority: toPriority(todo.id),
      category: "Demo",
      recurring: "none",
      team: [userId],
      activities: [
        {
          type: "assigned",
          activity: "Task imported from demo API.",
          by: userId,
          date: new Date(),
        },
      ],
      links: [`https://jsonplaceholder.typicode.com/todos/${todo.id}`],
      assets: [],
      subTasks: [],
      isTrashed: false,
    }));

    const insertedTasks = await Task.insertMany(payload);

    await User.findByIdAndUpdate(userId, {
      $addToSet: {
        tasks: { $each: insertedTasks.map((task) => task._id) },
      },
    });

    return res.status(201).json({
      status: true,
      message: `Imported ${insertedTasks.length} demo tasks successfully.`,
      imported: insertedTasks.length,
    });
  } catch (error) {
    return res.status(500).json({ status: false, message: error.message });
  }
});

export {
  createSubTask,
  createTask,
  dashboardStatistics,
  deleteRestoreTask,
  duplicateTask,
  getTask,
  getTasks,
  postTaskActivity,
  trashTask,
  updateSubTaskStage,
  updateTaskDate,
  toggleArchiveTask,
  updateTask,
  updateTaskStage,
  importDemoTodos,
};
