import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";
import { TASK_PRIORITY, TASK_STATUS, taskPriorityValidator, taskStatusValidator } from "./schema";

// Get all tasks for the current user
export const getUserTasks = query({
  args: {
    status: v.optional(taskStatusValidator),
    priority: v.optional(taskPriorityValidator),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    let tasks;

    if (args.status) {
      tasks = await ctx.db
        .query("tasks")
        .withIndex("by_user_status", (q) => 
          q.eq("userId", user._id).eq("status", args.status!)
        )
        .collect();
    } else {
      tasks = await ctx.db
        .query("tasks")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .collect();
    }
    
    // Sort by priority and creation time
    return tasks.sort((a, b) => {
      const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder];
      const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder];
      
      if (aPriority !== bPriority) {
        return bPriority - aPriority;
      }
      
      return b._creationTime - a._creationTime;
    });
  },
});

// Create a new task
export const createTask = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    priority: taskPriorityValidator,
    tags: v.optional(v.array(v.string())),
    estimatedTime: v.optional(v.number()),
    dueDate: v.optional(v.number()),
    parentTaskId: v.optional(v.id("tasks")),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const taskId = await ctx.db.insert("tasks", {
      userId: user._id,
      title: args.title,
      description: args.description,
      priority: args.priority,
      status: TASK_STATUS.TODO,
      tags: args.tags,
      estimatedTime: args.estimatedTime,
      dueDate: args.dueDate,
      parentTaskId: args.parentTaskId,
      isPinned: false,
      aiSuggested: false,
    });

    return taskId;
  },
});

// Update task
export const updateTask = mutation({
  args: {
    taskId: v.id("tasks"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    priority: v.optional(taskPriorityValidator),
    status: v.optional(taskStatusValidator),
    tags: v.optional(v.array(v.string())),
    estimatedTime: v.optional(v.number()),
    actualTime: v.optional(v.number()),
    dueDate: v.optional(v.number()),
    isPinned: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== user._id) {
      throw new Error("Task not found or unauthorized");
    }

    const updates: any = {};
    if (args.title !== undefined) updates.title = args.title;
    if (args.description !== undefined) updates.description = args.description;
    if (args.priority !== undefined) updates.priority = args.priority;
    if (args.status !== undefined) {
      updates.status = args.status;
      if (args.status === TASK_STATUS.COMPLETED) {
        updates.completedAt = Date.now();
      }
    }
    if (args.tags !== undefined) updates.tags = args.tags;
    if (args.estimatedTime !== undefined) updates.estimatedTime = args.estimatedTime;
    if (args.actualTime !== undefined) updates.actualTime = args.actualTime;
    if (args.dueDate !== undefined) updates.dueDate = args.dueDate;
    if (args.isPinned !== undefined) updates.isPinned = args.isPinned;

    await ctx.db.patch(args.taskId, updates);
    return args.taskId;
  },
});

// Delete task
export const deleteTask = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== user._id) {
      throw new Error("Task not found or unauthorized");
    }

    await ctx.db.delete(args.taskId);
    return args.taskId;
  },
});

// Get pinned tasks (My List)
export const getPinnedTasks = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("isPinned"), true))
      .collect();

    return tasks.sort((a, b) => b._creationTime - a._creationTime);
  },
});

// Get today's priority tasks (Top Picks)
export const getTodaysPriorityTasks = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = today.getTime();

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user_status", (q) => 
        q.eq("userId", user._id).eq("status", TASK_STATUS.TODO)
      )
      .filter((q) => 
        q.or(
          q.eq(q.field("dueDate"), null),
          q.lte(q.field("dueDate"), todayTimestamp + 24 * 60 * 60 * 1000)
        )
      )
      .collect();

    // Sort by priority and due date
    return tasks
      .sort((a, b) => {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder];
        const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder];
        
        if (aPriority !== bPriority) {
          return bPriority - aPriority;
        }
        
        if (a.dueDate && b.dueDate) {
          return a.dueDate - b.dueDate;
        }
        
        return b._creationTime - a._creationTime;
      })
      .slice(0, 6); // Top 6 picks
  },
});