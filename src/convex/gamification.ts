import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getCurrentUser } from "./users";

// Get user gamification stats
export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Calculate level based on points
    const points = user.points || 0;
    const level = Math.floor(points / 1000) + 1;

    return {
      userId: user._id,
      points,
      level,
      totalFocusTime: user.totalFocusTime || 0,
      currentStreak: user.currentStreak || 0,
      longestStreak: user.longestStreak || 0,
      badges: user.badges || [],
    };
  },
});

// Get leaderboard
export const getLeaderboard = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    
    const users = await ctx.db
      .query("users")
      .filter((q) => q.neq(q.field("points"), undefined))
      .collect();

    const leaderboard = users
      .map((user) => ({
        userId: user._id,
        name: user.name,
        points: user.points || 0,
        level: Math.floor((user.points || 0) / 1000) + 1,
        totalFocusTime: user.totalFocusTime || 0,
        currentStreak: user.currentStreak || 0,
      }))
      .sort((a, b) => b.points - a.points)
      .slice(0, limit);

    return leaderboard;
  },
});

// Get available rewards
export const getAvailableRewards = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const points = user.points || 0;
    const level = Math.floor(points / 1000) + 1;
    const focusTime = user.totalFocusTime || 0;
    const streak = user.currentStreak || 0;

    const rewards = [];

    // Level-based rewards
    if (level >= 5 && !(user.badges || []).includes("Level 5 Master")) {
      rewards.push({
        id: "level_5_badge",
        name: "Level 5 Master",
        description: "Reached level 5!",
        type: "badge",
        requirement: "Reach level 5",
      });
    }

    // Focus time rewards
    if (focusTime >= 100 && !(user.badges || []).includes("Century Focuser")) {
      rewards.push({
        id: "century_focuser",
        name: "Century Focuser",
        description: "Completed 100 hours of focus time",
        type: "badge",
        requirement: "100 hours of focus",
      });
    }

    // Streak rewards
    if (streak >= 7 && !(user.badges || []).includes("Week Warrior")) {
      rewards.push({
        id: "week_warrior",
        name: "Week Warrior",
        description: "Maintained a 7-day streak",
        type: "badge",
        requirement: "7-day streak",
      });
    }

    if (streak >= 30 && !(user.badges || []).includes("Month Master")) {
      rewards.push({
        id: "month_master",
        name: "Month Master",
        description: "Maintained a 30-day streak",
        type: "badge",
        requirement: "30-day streak",
      });
    }

    return rewards;
  },
});

// Claim a reward
export const claimReward = mutation({
  args: {
    rewardId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const rewardMap: Record<string, string> = {
      level_5_badge: "Level 5 Master",
      century_focuser: "Century Focuser",
      week_warrior: "Week Warrior",
      month_master: "Month Master",
    };

    const badgeName = rewardMap[args.rewardId];
    if (!badgeName) {
      throw new Error("Invalid reward ID");
    }

    const currentBadges = user.badges || [];
    if (currentBadges.includes(badgeName)) {
      throw new Error("Reward already claimed");
    }

    // Add badge to user
    await ctx.db.patch(user._id, {
      badges: [...currentBadges, badgeName],
    });

    // Record achievement
    await ctx.db.insert("achievements", {
      userId: user._id,
      badgeId: args.rewardId,
      badgeName,
      badgeDescription: `Earned ${badgeName}`,
      badgeIcon: "🏆",
      earnedAt: Date.now(),
      category: "achievement",
    });

    return badgeName;
  },
});

// Update user points and stats
export const updateUserStats = mutation({
  args: {
    pointsEarned: v.number(),
    focusTimeAdded: v.number(), // in minutes
    streakUpdate: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const currentPoints = user.points || 0;
    const currentFocusTime = user.totalFocusTime || 0;
    const currentStreak = user.currentStreak || 0;
    const longestStreak = user.longestStreak || 0;

    const updates: any = {
      points: currentPoints + args.pointsEarned,
      totalFocusTime: currentFocusTime + args.focusTimeAdded,
    };

    if (args.streakUpdate) {
      const newStreak = currentStreak + 1;
      updates.currentStreak = newStreak;
      if (newStreak > longestStreak) {
        updates.longestStreak = newStreak;
      }
    }

    await ctx.db.patch(user._id, updates);
    return updates;
  },
});
