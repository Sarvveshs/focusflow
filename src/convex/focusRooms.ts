import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";
import { sessionTypeValidator } from "./schema";

// Create a new focus room
export const createRoom = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    isPublic: v.boolean(),
    maxParticipants: v.optional(v.number()),
    sessionType: sessionTypeValidator,
    sessionDuration: v.number(),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const roomId = await ctx.db.insert("focusRooms", {
      name: args.name,
      description: args.description,
      createdBy: user._id,
      isPublic: args.isPublic,
      maxParticipants: args.maxParticipants,
      currentParticipants: 0,
      isActive: true,
      sessionType: args.sessionType,
      sessionDuration: args.sessionDuration,
      tags: args.tags,
    });

    return roomId;
  },
});

// Get shared tasks in a room
export const getSharedTasks = query({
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
      .collect();

    return sharedTasks;
  },
});

// Claim a shared task
export const claimTask = mutation({
  args: {
    sharedTaskId: v.id("sharedTasks"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const sharedTask = await ctx.db.get(args.sharedTaskId);
    if (!sharedTask || !sharedTask.isActive) {
      throw new Error("Task not found or already claimed");
    }

    if (sharedTask.claimedBy) {
      throw new Error("Task already claimed by another user");
    }

    await ctx.db.patch(args.sharedTaskId, {
      claimedBy: user._id,
      claimedAt: Date.now(),
      isActive: false,
    });

    // Create a new task for the claiming user
    const taskId = await ctx.db.insert("tasks", {
      userId: user._id,
      title: sharedTask.title,
      description: sharedTask.description,
      priority: sharedTask.priority,
      status: "in_progress" as any,
      tags: sharedTask.tags,
      estimatedTime: sharedTask.estimatedTimeRemaining,
      isPinned: false,
      aiSuggested: false,
    });

    return taskId;
  },
});

// Get all public focus rooms
export const getPublicRooms = query({
  args: {},
  handler: async (ctx) => {
    const rooms = await ctx.db
      .query("focusRooms")
      .withIndex("by_public", (q) => q.eq("isPublic", true))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    return rooms.sort((a, b) => b._creationTime - a._creationTime);
  },
});

// Get user's created rooms
export const getUserRooms = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const rooms = await ctx.db
      .query("focusRooms")
      .withIndex("by_creator", (q) => q.eq("createdBy", user._id))
      .collect();

    return rooms.sort((a, b) => b._creationTime - a._creationTime);
  },
});

// Join a focus room
export const joinRoom = mutation({
  args: {
    roomId: v.id("focusRooms"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const room = await ctx.db.get(args.roomId);
    if (!room) {
      throw new Error("Room not found");
    }

    // Check if user is already in the room
    const existingParticipant = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room_active", (q) => 
        q.eq("roomId", args.roomId).eq("isActive", true)
      )
      .filter((q) => q.eq(q.field("userId"), user._id))
      .first();

    if (existingParticipant) {
      throw new Error("Already in this room");
    }

    // Check room capacity
    const activeParticipants = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room_active", (q) => 
        q.eq("roomId", args.roomId).eq("isActive", true)
      )
      .collect();

    if (room.maxParticipants && activeParticipants.length >= room.maxParticipants) {
      throw new Error("Room is full");
    }

    // Add user to room
    await ctx.db.insert("focusRoomParticipants", {
      roomId: args.roomId,
      userId: user._id,
      joinedAt: Date.now(),
      isActive: true,
      status: "focusing",
    });

    // Update room participant count
    await ctx.db.patch(args.roomId, {
      currentParticipants: activeParticipants.length + 1,
    });

    return args.roomId;
  },
});

// Leave a focus room
export const leaveRoom = mutation({
  args: {
    roomId: v.id("focusRooms"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const participant = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room_active", (q) => 
        q.eq("roomId", args.roomId).eq("isActive", true)
      )
      .filter((q) => q.eq(q.field("userId"), user._id))
      .first();

    if (!participant) {
      throw new Error("Not in this room");
    }

    // Mark participant as inactive
    await ctx.db.patch(participant._id, {
      isActive: false,
      leftAt: Date.now(),
    });

    // Update room participant count
    const activeParticipants = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room_active", (q) => 
        q.eq("roomId", args.roomId).eq("isActive", true)
      )
      .collect();

    await ctx.db.patch(args.roomId, {
      currentParticipants: activeParticipants.length,
    });

    return args.roomId;
  },
});

// Get room participants
export const getRoomParticipants = query({
  args: {
    roomId: v.id("focusRooms"),
  },
  handler: async (ctx, args) => {
    const participants = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room_active", (q) => 
        q.eq("roomId", args.roomId).eq("isActive", true)
      )
      .collect();

    // Get user details for each participant
    const participantsWithUsers = await Promise.all(
      participants.map(async (participant) => {
        const user = await ctx.db.get(participant.userId);
        return {
          ...participant,
          user: user ? { name: user.name, email: user.email } : null,
        };
      })
    );

    return participantsWithUsers;
  },
});

// Update participant status
export const updateParticipantStatus = mutation({
  args: {
    roomId: v.id("focusRooms"),
    status: v.string(),
    currentEmoji: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const participant = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .filter((q) => 
        q.and(
          q.eq(q.field("userId"), user._id),
          q.eq(q.field("isActive"), true)
        )
      )
      .first();

    if (!participant) {
      throw new Error("Not in this room");
    }

    await ctx.db.patch(participant._id, {
      status: args.status,
      currentEmoji: args.currentEmoji,
    });

    return participant._id;
  },
});

// Delete focus room (only creator can delete)
export const deleteFocusRoom = mutation({
  args: {
    roomId: v.id("focusRooms"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const room = await ctx.db.get(args.roomId);
    if (!room) {
      throw new Error("Room not found");
    }

    if (room.createdBy !== user._id) {
      throw new Error("Only room creator can delete the room");
    }

    // Remove all participants first
    const participants = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .collect();

    for (const participant of participants) {
      await ctx.db.delete(participant._id);
    }

    // Delete the room
    await ctx.db.delete(args.roomId);
    return args.roomId;
  },
});