import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";
import { taskPriorityValidator } from "./schema";

// Donate a task to a focus room
export const donateTask = mutation({
  args: {
    taskId: v.id("tasks"),
    roomId: v.id("focusRooms"),
    timeInvested: v.number(),
    notes: v.optional(v.string()),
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

    const room = await ctx.db.get(args.roomId);
    if (!room) {
      throw new Error("Room not found");
    }

    // Check if user is in the room
    const participant = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room_active", (q) => 
        q.eq("roomId", args.roomId).eq("isActive", true)
      )
      .filter((q) => q.eq(q.field("userId"), user._id))
      .first();

    if (!participant) {
      throw new Error("Must be in the room to donate tasks");
    }

    // Create shared task
    const sharedTaskId = await ctx.db.insert("sharedTasks", {
      originalTaskId: args.taskId,
      originalUserId: user._id,
      roomId: args.roomId,
      title: task.title,
      description: task.description,
      priority: task.priority,
      timeInvested: args.timeInvested,
      estimatedTimeRemaining: task.estimatedTime ? task.estimatedTime - args.timeInvested : undefined,
      tags: task.tags,
      donatedAt: Date.now(),
      isActive: true,
      notes: args.notes,
    });

    // Mark original task as archived
    await ctx.db.patch(args.taskId, {
      status: "archived" as any,
    });

    return sharedTaskId;
  },
});

// Get available shared tasks in a room
export const getRoomSharedTasks = query({
  args: {
    roomId: v.id("focusRooms"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const sharedTasks = await ctx.db
      .query("sharedTasks")
      .withIndex("by_room_active", (q) => 
        q.eq("roomId", args.roomId).eq("isActive", true)
      )
      .filter((q) => q.eq(q.field("claimedBy"), undefined))
      .collect();

    // Get original user info for each task
    const tasksWithUsers = await Promise.all(
      sharedTasks.map(async (task) => {
        const originalUser = await ctx.db.get(task.originalUserId);
        return {
          ...task,
          originalUserName: originalUser?.name || "Anonymous",
        };
      })
    );

    return tasksWithUsers.sort((a, b) => b.donatedAt - a.donatedAt);
  },
});

// Claim a shared task
export const claimSharedTask = mutation({
  args: {
    sharedTaskId: v.id("sharedTasks"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const sharedTask = await ctx.db.get(args.sharedTaskId);
    if (!sharedTask || !sharedTask.isActive || sharedTask.claimedBy) {
      throw new Error("Task not available for claiming");
    }

    // Create new task for claiming user
    const newTaskId = await ctx.db.insert("tasks", {
      userId: user._id,
      title: `${sharedTask.title} (Inherited)`,
      description: sharedTask.description ? 
        `${sharedTask.description}\n\n--- Inherited from ${await ctx.db.get(sharedTask.originalUserId).then(u => u?.name || "Anonymous")} ---\nTime already invested: ${sharedTask.timeInvested}m\nOriginal notes: ${sharedTask.notes || "None"}` :
        `Inherited task. Time already invested: ${sharedTask.timeInvested}m`,
      priority: sharedTask.priority,
      status: "in_progress" as any,
      tags: sharedTask.tags,
      estimatedTime: sharedTask.estimatedTimeRemaining,
      isPinned: false,
      aiSuggested: false,
    });

    // Mark shared task as claimed
    await ctx.db.patch(args.sharedTaskId, {
      claimedBy: user._id,
      claimedAt: Date.now(),
      isActive: false,
    });

    return newTaskId;
  },
});

// Get user's donated tasks history
export const getUserDonatedTasks = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const donatedTasks = await ctx.db
      .query("sharedTasks")
      .withIndex("by_original_user", (q) => q.eq("originalUserId", user._id))
      .collect();

    return donatedTasks.sort((a, b) => b.donatedAt - a.donatedAt);
  },
});

// Get user's claimed tasks history
export const getUserClaimedTasks = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const claimedTasks = await ctx.db
      .query("sharedTasks")
      .withIndex("by_claimed_user", (q) => q.eq("claimedBy", user._id))
      .collect();

    return claimedTasks.sort((a, b) => b.claimedAt! - a.claimedAt!);
  },
});