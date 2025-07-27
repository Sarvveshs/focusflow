import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getCurrentUser } from "./users";

// Admin-only queries
export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user || user.role !== "admin") {
      throw new Error("Admin access required");
    }

    const users = await ctx.db.query("users").collect();
    return users.map(user => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      totalFocusTime: user.totalFocusTime || 0,
      currentStreak: user.currentStreak || 0,
      level: user.level || 1,
      points: user.points || 0,
      _creationTime: user._creationTime,
    }));
  },
});

export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user || user.role !== "admin") {
      throw new Error("Admin access required");
    }

    const users = await ctx.db.query("users").collect();
    const tasks = await ctx.db.query("tasks").collect();
    const sessions = await ctx.db.query("focusSessions").collect();
    const rooms = await ctx.db.query("focusRooms").collect();

    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.totalFocusTime && u.totalFocusTime > 0).length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === "completed").length;
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.isCompleted).length;
    const activeRooms = rooms.filter(r => r.isActive).length;

    return {
      totalUsers,
      activeUsers,
      totalTasks,
      completedTasks,
      totalSessions,
      completedSessions,
      activeRooms,
      totalFocusTime: sessions.reduce((sum, s) => sum + (s.actualDuration || 0), 0),
    };
  },
});

export const updateUserRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("admin"), v.literal("user"), v.literal("member")),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user || user.role !== "admin") {
      throw new Error("Admin access required");
    }

    await ctx.db.patch(args.userId, { role: args.role });
    return args.userId;
  },
});

export const deleteUser = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user || user.role !== "admin") {
      throw new Error("Admin access required");
    }

    // Delete user's data
    const userTasks = await ctx.db.query("tasks").withIndex("by_user", q => q.eq("userId", args.userId)).collect();
    const userSessions = await ctx.db.query("focusSessions").withIndex("by_user", q => q.eq("userId", args.userId)).collect();
    
    for (const task of userTasks) {
      await ctx.db.delete(task._id);
    }
    
    for (const session of userSessions) {
      await ctx.db.delete(session._id);
    }

    await ctx.db.delete(args.userId);
    return args.userId;
  },
});

// Admin focus room management
export const getAllFocusRooms = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user || user.role !== "admin") {
      throw new Error("Admin access required");
    }

    const rooms = await ctx.db.query("focusRooms").collect();
    
    // Get creator details for each room
    const roomsWithCreators = await Promise.all(
      rooms.map(async (room) => {
        const creator = await ctx.db.get(room.createdBy);
        return {
          ...room,
          creatorName: creator?.name || "Unknown",
          creatorEmail: creator?.email || "Unknown",
        };
      })
    );

    return roomsWithCreators.sort((a, b) => b._creationTime - a._creationTime);
  },
});

export const adminDeleteFocusRoom = mutation({
  args: {
    roomId: v.id("focusRooms"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user || user.role !== "admin") {
      throw new Error("Admin access required");
    }

    const room = await ctx.db.get(args.roomId);
    if (!room) {
      throw new Error("Room not found");
    }

    // Remove all participants
    const participants = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .collect();

    for (const participant of participants) {
      await ctx.db.delete(participant._id);
    }

    // Remove all shared tasks
    const sharedTasks = await ctx.db
      .query("sharedTasks")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .collect();

    for (const task of sharedTasks) {
      await ctx.db.delete(task._id);
    }

    // Delete the room
    await ctx.db.delete(args.roomId);
    return args.roomId;
  },
});