import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Initialize default badges
export const initializeBadges = mutation({
  args: {},
  handler: async (ctx) => {
    const existingBadges = await ctx.db.query("badges").collect();
    if (existingBadges.length > 0) return;

    const defaultBadges = [
      {
        name: "first-test-completed",
        description: "Completed your first career assessment",
        icon: "🎯",
        criteria: "Complete any test",
        points: 50,
        rarity: "common" as const,
      },
      {
        name: "7-day-streak",
        description: "Logged in for 7 consecutive days",
        icon: "🔥",
        criteria: "7-day login streak",
        points: 100,
        rarity: "rare" as const,
      },
      {
        name: "30-day-streak",
        description: "Logged in for 30 consecutive days",
        icon: "💎",
        criteria: "30-day login streak",
        points: 500,
        rarity: "epic" as const,
      },
      {
        name: "premium-explorer",
        description: "Completed a premium assessment",
        icon: "⭐",
        criteria: "Complete premium test",
        points: 200,
        rarity: "rare" as const,
      },
      {
        name: "ai-pioneer",
        description: "Completed an AI-adaptive assessment",
        icon: "🤖",
        criteria: "Complete AI-adaptive test",
        points: 300,
        rarity: "epic" as const,
      },
      {
        name: "career-explorer",
        description: "Explored 5 different career paths",
        icon: "🗺️",
        criteria: "View 5 career recommendations",
        points: 150,
        rarity: "rare" as const,
      },
      {
        name: "speed-demon",
        description: "Completed a test in under 10 minutes",
        icon: "⚡",
        criteria: "Complete test quickly",
        points: 75,
        rarity: "common" as const,
      },
      {
        name: "perfectionist",
        description: "Scored 95% or higher on any test",
        icon: "🏆",
        criteria: "High test score",
        points: 250,
        rarity: "epic" as const,
      },
    ];

    for (const badge of defaultBadges) {
      await ctx.db.insert("badges", badge);
    }
  },
});

// Get user's badges and achievements
export const getUserAchievements = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { badges: [], totalPoints: 0, recentAchievements: [] };

    const achievements = await ctx.db
      .query("userAchievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    const badgesWithDetails = await Promise.all(
      achievements.map(async (achievement) => {
        const badge = await ctx.db.get(achievement.badgeId);
        return {
          ...achievement,
          badge,
        };
      })
    );

    const totalPoints = badgesWithDetails.reduce((sum, achievement) => sum + achievement.points, 0);
    const recentAchievements = badgesWithDetails.slice(0, 5);

    return {
      badges: badgesWithDetails,
      totalPoints,
      recentAchievements,
    };
  },
});

// Get all available badges
export const getAllBadges = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    const badges = await ctx.db.query("badges").collect();

    if (!userId) {
      return badges.map(badge => ({ ...badge, earned: false, earnedAt: null }));
    }

    const userAchievements = await ctx.db
      .query("userAchievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const achievementMap = new Map(
      userAchievements.map(achievement => [achievement.badgeId, achievement])
    );

    return badges.map(badge => ({
      ...badge,
      earned: achievementMap.has(badge._id),
      earnedAt: achievementMap.get(badge._id)?.earnedAt || null,
    }));
  },
});

// Update leaderboard
export const updateLeaderboard = mutation({
  args: {},
  handler: async (ctx) => {
    const profiles = await ctx.db.query("userProfiles").collect();
    
    // Clear existing leaderboard entries
    const existingEntries = await ctx.db.query("leaderboard").collect();
    for (const entry of existingEntries) {
      await ctx.db.delete(entry._id);
    }

    // Calculate rankings for different periods
    const periods = ["weekly", "monthly", "all_time"] as const;
    
    for (const period of periods) {
      const sortedProfiles = profiles
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .slice(0, 100); // Top 100

      for (let i = 0; i < sortedProfiles.length; i++) {
        const profile = sortedProfiles[i];
        
        // Get test completion count
        const testsCompleted = await ctx.db
          .query("testAttempts")
          .withIndex("by_user", (q) => q.eq("userId", profile.userId))
          .filter((q) => q.eq(q.field("status"), "completed"))
          .collect();

        await ctx.db.insert("leaderboard", {
          userId: profile.userId,
          school: profile.school,
          totalPoints: profile.totalPoints,
          testsCompleted: testsCompleted.length,
          streakCount: profile.streakCount,
          rank: i + 1,
          period,
        });
      }
    }
  },
});

// Get user's dashboard stats
export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) return null;

    // Get completed tests
    const completedTests = await ctx.db
      .query("testAttempts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "completed"))
      .collect();

    // Get recent achievements
    const recentAchievements = await ctx.db
      .query("userAchievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(3);

    const achievementsWithBadges = await Promise.all(
      recentAchievements.map(async (achievement) => {
        const badge = await ctx.db.get(achievement.badgeId);
        return { ...achievement, badge };
      })
    );

    // Get user's rank
    const userRank = await ctx.db
      .query("leaderboard")
      .withIndex("by_period", (q) => q.eq("period", "all_time"))
      .filter((q) => q.eq(q.field("userId"), userId))
      .unique();

    // Get career recommendations from latest test
    const latestTest = completedTests[completedTests.length - 1];
    let careerInsights = null;
    
    if (latestTest) {
      careerInsights = await ctx.db
        .query("careerRecommendations")
        .withIndex("by_attempt", (q) => q.eq("attemptId", latestTest._id))
        .unique();
    }

    return {
      profile,
      testsCompleted: completedTests.length,
      totalPoints: profile.totalPoints,
      streakCount: profile.streakCount,
      badges: profile.badges,
      rank: userRank?.rank || null,
      recentAchievements: achievementsWithBadges,
      careerInsights,
    };
  },
});
