import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";
import { sessionTypeValidator } from "./schema";

// Create a new focus room
export const createFocusRoom = mutation({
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
      maxParticipants: args.maxParticipants || 10,
      currentParticipants: 0,
      isActive: true,
      sessionType: args.sessionType,
      sessionDuration: args.sessionDuration,
      tags: args.tags,
    });

    return roomId;
  },
});

// Get all public focus rooms
export const getPublicFocusRooms = query({
  args: {},
  handler: async (ctx) => {
    const rooms = await ctx.db
      .query("focusRooms")
      .withIndex("by_public", (q) => q.eq("isPublic", true))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    // Get creator info for each room
    const roomsWithCreators = await Promise.all(
      rooms.map(async (room) => {
        const creator = await ctx.db.get(room.createdBy);
        return {
          ...room,
          creatorName: creator?.name || "Unknown",
        };
      })
    );

    return roomsWithCreators;
  },
});

// Get user's created rooms
export const getUserFocusRooms = query({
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

    return rooms;
  },
});

// Join a focus room
export const joinFocusRoom = mutation({
  args: {
    roomId: v.id("focusRooms"),
    status: v.optional(v.string()),
    currentEmoji: v.optional(v.string()),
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

    if (!room.isActive) {
      throw new Error("Room is not active");
    }

    if (room.currentParticipants >= (room.maxParticipants || 10)) {
      throw new Error("Room is full");
    }

    // Check if user is already in the room
    const existingParticipant = await ctx.db
      .query("focusRoomParticipants")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .filter((q) => 
        q.and(
          q.eq(q.field("userId"), user._id),
          q.eq(q.field("isActive"), true)
        )
      )
      .first();

    if (existingParticipant) {
      throw new Error("Already in this room");
    }

    // Add participant
    await ctx.db.insert("focusRoomParticipants", {
      roomId: args.roomId,
      userId: user._id,
      joinedAt: Date.now(),
      isActive: true,
      status: args.status || "focusing",
      currentEmoji: args.currentEmoji,
    });

    // Update room participant count
    await ctx.db.patch(args.roomId, {
      currentParticipants: room.currentParticipants + 1,
    });

    return args.roomId;
  },
});

// Leave a focus room
export const leaveFocusRoom = mutation({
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

    // Mark participant as inactive
    await ctx.db.patch(participant._id, {
      isActive: false,
      leftAt: Date.now(),
    });

    // Update room participant count
    const room = await ctx.db.get(args.roomId);
    if (room) {
      await ctx.db.patch(args.roomId, {
        currentParticipants: Math.max(0, room.currentParticipants - 1),
      });
    }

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

    // Get user info for each participant
    const participantsWithUsers = await Promise.all(
      participants.map(async (participant) => {
        const user = await ctx.db.get(participant.userId);
        return {
          ...participant,
          userName: user?.name || "Unknown",
          userImage: user?.image,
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