import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";
import { SESSION_TYPE, sessionTypeValidator } from "./schema";

// Start a focus session
export const startFocusSession = mutation({
  args: {
    taskId: v.optional(v.id("tasks")),
    type: sessionTypeValidator,
    plannedDuration: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Check if user has an active session
    const activeSessions = await ctx.db
      .query("focusSessions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("isCompleted"), false))
      .collect();

    if (activeSessions.length > 0) {
      throw new Error("You already have an active focus session");
    }

    const sessionId = await ctx.db.insert("focusSessions", {
      userId: user._id,
      taskId: args.taskId,
      type: args.type,
      plannedDuration: args.plannedDuration,
      startedAt: Date.now(),
      isCompleted: false,
      notes: args.notes,
      distractions: 0,
    });

    return sessionId;
  },
});

// Complete a focus session
export const completeFocusSession = mutation({
  args: {
    sessionId: v.id("focusSessions"),
    actualDuration: v.number(),
    distractions: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const session = await ctx.db.get(args.sessionId);
    if (!session || session.userId !== user._id) {
      throw new Error("Session not found or unauthorized");
    }

    await ctx.db.patch(args.sessionId, {
      actualDuration: args.actualDuration,
      completedAt: Date.now(),
      isCompleted: true,
      distractions: args.distractions || session.distractions,
      notes: args.notes || session.notes,
    });

    // Update user's total focus time
    const currentTotal = user.totalFocusTime || 0;
    await ctx.db.patch(user._id, {
      totalFocusTime: currentTotal + args.actualDuration,
    });

    // Award points based on session completion
    const points = Math.floor(args.actualDuration / 5); // 1 point per 5 minutes
    const currentPoints = user.points || 0;
    await ctx.db.patch(user._id, {
      points: currentPoints + points,
    });

    return args.sessionId;
  },
});

// Get current active session
export const getActiveSession = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return null;
    }

    const activeSessions = await ctx.db
      .query("focusSessions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("isCompleted"), false))
      .collect();

    return activeSessions[0] || null;
  },
});

// Get focus session history
export const getFocusHistory = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const sessions = await ctx.db
      .query("focusSessions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("isCompleted"), true))
      .order("desc")
      .take(args.limit || 50);

    return sessions;
  },
});

// Get today's focus stats
export const getTodaysFocusStats = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStart = today.getTime();
    const todayEnd = todayStart + 24 * 60 * 60 * 1000;

    const todaySessions = await ctx.db
      .query("focusSessions")
      .withIndex("by_user_date", (q) => q.eq("userId", user._id))
      .filter((q) => 
        q.and(
          q.gte(q.field("startedAt"), todayStart),
          q.lt(q.field("startedAt"), todayEnd),
          q.eq(q.field("isCompleted"), true)
        )
      )
      .collect();

    const totalFocusTime = todaySessions.reduce((sum, session) => 
      sum + (session.actualDuration || 0), 0
    );

    const totalSessions = todaySessions.length;
    const totalDistractions = todaySessions.reduce((sum, session) => 
      sum + (session.distractions || 0), 0
    );

    return {
      totalFocusTime,
      totalSessions,
      totalDistractions,
      sessions: todaySessions,
    };
  },
});

// Record distraction during session
export const recordDistraction = mutation({
  args: {
    sessionId: v.id("focusSessions"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const session = await ctx.db.get(args.sessionId);
    if (!session || session.userId !== user._id) {
      throw new Error("Session not found or unauthorized");
    }

    await ctx.db.patch(args.sessionId, {
      distractions: (session.distractions || 0) + 1,
    });

    return session.distractions || 0 + 1;
  },
});

export const pauseFocusSession = mutation({
  args: {
    sessionId: v.id("focusSessions"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const session = await ctx.db.get(args.sessionId);
    if (!session || session.userId !== user._id) {
      throw new Error("Session not found or unauthorized");
    }

    if (session.isCompleted) {
      throw new Error("Cannot pause completed session");
    }

    // Calculate actual duration up to this point
    const now = Date.now();
    const elapsedMinutes = Math.floor((now - session.startedAt) / (1000 * 60));

    await ctx.db.patch(args.sessionId, {
      actualDuration: elapsedMinutes,
      completedAt: now,
      isCompleted: false, // Mark as paused, not completed
    });

    return args.sessionId;
  },
});