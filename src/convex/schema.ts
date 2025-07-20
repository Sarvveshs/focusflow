import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

// Task priority levels
export const TASK_PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
} as const;

export const taskPriorityValidator = v.union(
  v.literal(TASK_PRIORITY.LOW),
  v.literal(TASK_PRIORITY.MEDIUM),
  v.literal(TASK_PRIORITY.HIGH),
  v.literal(TASK_PRIORITY.URGENT),
);

// Task status
export const TASK_STATUS = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  ARCHIVED: "archived",
} as const;

export const taskStatusValidator = v.union(
  v.literal(TASK_STATUS.TODO),
  v.literal(TASK_STATUS.IN_PROGRESS),
  v.literal(TASK_STATUS.COMPLETED),
  v.literal(TASK_STATUS.ARCHIVED),
);

// Focus session types
export const SESSION_TYPE = {
  POMODORO: "pomodoro",
  DEEP_WORK: "deep_work",
  BREAK: "break",
  CUSTOM: "custom",
} as const;

export const sessionTypeValidator = v.union(
  v.literal(SESSION_TYPE.POMODORO),
  v.literal(SESSION_TYPE.DEEP_WORK),
  v.literal(SESSION_TYPE.BREAK),
  v.literal(SESSION_TYPE.CUSTOM),
);

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
      
      // Prodflix specific fields
      totalFocusTime: v.optional(v.number()), // total focus time in minutes
      currentStreak: v.optional(v.number()), // current daily streak
      longestStreak: v.optional(v.number()), // longest streak achieved
      level: v.optional(v.number()), // gamification level
      points: v.optional(v.number()), // total points earned
      badges: v.optional(v.array(v.string())), // earned badges
      preferences: v.optional(v.object({
        pomodoroLength: v.number(),
        shortBreakLength: v.number(),
        longBreakLength: v.number(),
        dailyGoal: v.number(), // daily focus goal in minutes
        notifications: v.boolean(),
        theme: v.string(),
      })),
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // Tasks table
    tasks: defineTable({
      userId: v.id("users"),
      title: v.string(),
      description: v.optional(v.string()),
      priority: taskPriorityValidator,
      status: taskStatusValidator,
      tags: v.optional(v.array(v.string())),
      estimatedTime: v.optional(v.number()), // in minutes
      actualTime: v.optional(v.number()), // in minutes
      dueDate: v.optional(v.number()),
      completedAt: v.optional(v.number()),
      isPinned: v.optional(v.boolean()),
      parentTaskId: v.optional(v.id("tasks")), // for subtasks
      aiSuggested: v.optional(v.boolean()),
    })
      .index("by_user", ["userId"])
      .index("by_user_status", ["userId", "status"])
      .index("by_user_priority", ["userId", "priority"])
      .index("by_due_date", ["dueDate"]),

    // Habits table
    habits: defineTable({
      userId: v.id("users"),
      name: v.string(),
      description: v.optional(v.string()),
      targetFrequency: v.number(), // times per week
      currentStreak: v.number(),
      longestStreak: v.number(),
      isActive: v.boolean(),
      color: v.optional(v.string()),
      icon: v.optional(v.string()),
    }).index("by_user", ["userId"]),

    // Habit completions table
    habitCompletions: defineTable({
      userId: v.id("users"),
      habitId: v.id("habits"),
      completedAt: v.number(),
      date: v.string(), // YYYY-MM-DD format
    })
      .index("by_user", ["userId"])
      .index("by_habit", ["habitId"])
      .index("by_user_date", ["userId", "date"]),

    // Focus sessions table
    focusSessions: defineTable({
      userId: v.id("users"),
      taskId: v.optional(v.id("tasks")),
      type: sessionTypeValidator,
      plannedDuration: v.number(), // in minutes
      actualDuration: v.optional(v.number()), // in minutes
      startedAt: v.number(),
      completedAt: v.optional(v.number()),
      isCompleted: v.boolean(),
      notes: v.optional(v.string()),
      distractions: v.optional(v.number()), // count of distractions
    })
      .index("by_user", ["userId"])
      .index("by_user_date", ["userId", "startedAt"])
      .index("by_task", ["taskId"]),

    // Focus room for collaboration
    focusRooms: defineTable({
      name: v.string(),
      description: v.optional(v.string()),
      createdBy: v.id("users"),
      isPublic: v.boolean(),
      maxParticipants: v.optional(v.number()),
      currentParticipants: v.number(),
      isActive: v.boolean(),
      sessionType: sessionTypeValidator,
      sessionDuration: v.number(), // in minutes
      tags: v.optional(v.array(v.string())),
    })
      .index("by_creator", ["createdBy"])
      .index("by_public", ["isPublic"])
      .index("by_active", ["isActive"]),

    // Focus room participants
    focusRoomParticipants: defineTable({
      roomId: v.id("focusRooms"),
      userId: v.id("users"),
      joinedAt: v.number(),
      leftAt: v.optional(v.number()),
      isActive: v.boolean(),
      status: v.optional(v.string()), // "focusing", "break", "away"
      currentEmoji: v.optional(v.string()),
    })
      .index("by_room", ["roomId"])
      .index("by_user", ["userId"])
      .index("by_room_active", ["roomId", "isActive"]),

    // AI suggestions and insights
    aiInsights: defineTable({
      userId: v.id("users"),
      type: v.string(), // "task_suggestion", "productivity_tip", "break_reminder"
      content: v.string(),
      metadata: v.optional(v.object({
        taskId: v.optional(v.id("tasks")),
        priority: v.optional(v.string()),
        category: v.optional(v.string()),
      })),
      isRead: v.boolean(),
      isApplied: v.optional(v.boolean()),
    }).index("by_user", ["userId"]),

    // Daily summaries and analytics
    dailySummaries: defineTable({
      userId: v.id("users"),
      date: v.string(), // YYYY-MM-DD format
      totalFocusTime: v.number(), // in minutes
      tasksCompleted: v.number(),
      habitsCompleted: v.number(),
      distractions: v.number(),
      productivity_score: v.number(), // 0-100
      mood: v.optional(v.string()),
      notes: v.optional(v.string()),
    })
      .index("by_user", ["userId"])
      .index("by_user_date", ["userId", "date"]),

    // Achievements and badges
    achievements: defineTable({
      userId: v.id("users"),
      badgeId: v.string(),
      badgeName: v.string(),
      badgeDescription: v.string(),
      badgeIcon: v.string(),
      earnedAt: v.number(),
      category: v.string(), // "focus", "habits", "tasks", "collaboration"
    }).index("by_user", ["userId"]),

    // Add shared tasks table for task handoffs
    sharedTasks: defineTable({
      originalTaskId: v.id("tasks"),
      originalUserId: v.id("users"),
      roomId: v.id("focusRooms"),
      title: v.string(),
      description: v.optional(v.string()),
      priority: taskPriorityValidator,
      timeInvested: v.number(), // minutes already spent
      estimatedTimeRemaining: v.optional(v.number()),
      tags: v.optional(v.array(v.string())),
      donatedAt: v.number(),
      claimedBy: v.optional(v.id("users")),
      claimedAt: v.optional(v.number()),
      isActive: v.boolean(),
      notes: v.optional(v.string()), // notes from original user
    })
      .index("by_room", ["roomId"])
      .index("by_room_active", ["roomId", "isActive"])
      .index("by_original_user", ["originalUserId"])
      .index("by_claimed_user", ["claimedBy"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;