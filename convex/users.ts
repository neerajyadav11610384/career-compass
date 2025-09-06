import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get current user profile
export const getCurrentUserProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get(userId);
    if (!user) return null;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    return {
      user,
      profile,
    };
  },
});

// Create or update user profile
export const createOrUpdateProfile = mutation({
  args: {
    fullName: v.string(),
    grade: v.optional(v.string()),
    school: v.optional(v.string()),
    phone: v.optional(v.string()),
    role: v.optional(v.union(v.literal("student"), v.literal("group_head"), v.literal("admin"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const profileData = {
      userId,
      fullName: args.fullName,
      grade: args.grade,
      school: args.school,
      phone: args.phone,
      role: args.role || "student",
      subscriptionTier: "free" as const,
      streakCount: 0,
      totalPoints: 0,
      badges: [],
      lastLoginDate: Date.now(),
    };

    if (existingProfile) {
      await ctx.db.patch(existingProfile._id, {
        ...profileData,
        streakCount: existingProfile.streakCount,
        totalPoints: existingProfile.totalPoints,
        badges: existingProfile.badges,
      });
      return existingProfile._id;
    } else {
      return await ctx.db.insert("userProfiles", profileData);
    }
  },
});

// Update login streak
export const updateLoginStreak = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) return;

    const today = new Date().toDateString();
    const lastLogin = profile.lastLoginDate ? new Date(profile.lastLoginDate).toDateString() : null;
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    let newStreakCount = profile.streakCount;

    if (lastLogin === today) {
      // Already logged in today, no change
      return;
    } else if (lastLogin === yesterday) {
      // Consecutive day, increment streak
      newStreakCount = profile.streakCount + 1;
    } else {
      // Streak broken, reset to 1
      newStreakCount = 1;
    }

    await ctx.db.patch(profile._id, {
      streakCount: newStreakCount,
      lastLoginDate: Date.now(),
    });

    // Award streak badges
    if (newStreakCount === 7) {
      await awardBadge(ctx, userId, "7-day-streak");
    } else if (newStreakCount === 30) {
      await awardBadge(ctx, userId, "30-day-streak");
    }
  },
});

// Helper function to award badges
async function awardBadge(ctx: any, userId: string, badgeName: string) {
  const badge = await ctx.db
    .query("badges")
    .filter((q: any) => q.eq(q.field("name"), badgeName))
    .unique();

  if (!badge) return;

  const existingAchievement = await ctx.db
    .query("userAchievements")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .filter((q: any) => q.eq(q.field("badgeId"), badge._id))
    .unique();

  if (existingAchievement) return;

  await ctx.db.insert("userAchievements", {
    userId,
    badgeId: badge._id,
    earnedAt: Date.now(),
    points: badge.points,
  });

  // Update user's total points and badges
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .unique();

  if (profile) {
    await ctx.db.patch(profile._id, {
      totalPoints: profile.totalPoints + badge.points,
      badges: [...profile.badges, badge.name],
    });
  }
}

// Get leaderboard
export const getLeaderboard = query({
  args: {
    period: v.union(v.literal("weekly"), v.literal("monthly"), v.literal("all_time")),
    school: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("leaderboard")
      .withIndex("by_period", (q) => q.eq("period", args.period));

    if (args.school) {
      query = query.filter((q) => q.eq(q.field("school"), args.school));
    }

    const leaderboard = await query.order("asc").take(50);

    // Get user details for each entry
    const leaderboardWithUsers = await Promise.all(
      leaderboard.map(async (entry) => {
        const profile = await ctx.db
          .query("userProfiles")
          .withIndex("by_user", (q) => q.eq("userId", entry.userId))
          .unique();
        
        return {
          ...entry,
          fullName: profile?.fullName || "Anonymous",
          grade: profile?.grade,
        };
      })
    );

    return leaderboardWithUsers;
  },
});

// Submit payment proof for subscription upgrade
export const submitPaymentProof = mutation({
  args: {
    planType: v.union(v.literal("premium"), v.literal("ai_adaptive")),
    transactionId: v.string(),
    amount: v.number(),
    paymentTime: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Create subscription record with pending status
    await ctx.db.insert("subscriptions", {
      userId,
      planType: args.planType,
      amount: args.amount,
      currency: "INR",
      status: "pending" as const,
      startDate: Date.now(),
      endDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
      paymentId: args.transactionId,
    });

    return { success: true };
  },
});
