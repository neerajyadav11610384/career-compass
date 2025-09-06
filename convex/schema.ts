import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // User profiles with role-based access
  userProfiles: defineTable({
    userId: v.id("users"),
    role: v.union(v.literal("student"), v.literal("group_head"), v.literal("admin")),
    fullName: v.string(),
    grade: v.optional(v.string()), // Class 6-12 for students
    school: v.optional(v.string()),
    phone: v.optional(v.string()),
    subscriptionTier: v.union(v.literal("free"), v.literal("premium"), v.literal("ai_adaptive")),
    subscriptionExpiry: v.optional(v.number()),
    streakCount: v.number(),
    lastLoginDate: v.optional(v.number()),
    totalPoints: v.number(),
    badges: v.array(v.string()),
  }).index("by_user", ["userId"])
    .index("by_role", ["role"])
    .index("by_school", ["school"]),

  // Psychometric tests
  tests: defineTable({
    title: v.string(),
    description: v.string(),
    type: v.union(v.literal("free"), v.literal("premium"), v.literal("ai_adaptive")),
    questions: v.array(v.object({
      id: v.string(),
      question: v.string(),
      options: v.array(v.string()),
      category: v.string(), // personality, aptitude, interest
      weight: v.number(),
    })),
    duration: v.number(), // in minutes
    isActive: v.boolean(),
  }).index("by_type", ["type"])
    .index("by_active", ["isActive"]),

  // Test attempts and results
  testAttempts: defineTable({
    userId: v.id("users"),
    testId: v.id("tests"),
    answers: v.array(v.object({
      questionId: v.string(),
      selectedOption: v.number(),
      timeTaken: v.number(), // seconds
    })),
    score: v.number(),
    completedAt: v.number(),
    timeSpent: v.number(), // total time in minutes
    status: v.union(v.literal("completed"), v.literal("in_progress"), v.literal("abandoned")),
  }).index("by_user", ["userId"])
    .index("by_test", ["testId"])
    .index("by_user_and_test", ["userId", "testId"]),

  // Career recommendations
  careerRecommendations: defineTable({
    attemptId: v.id("testAttempts"),
    userId: v.id("users"),
    recommendations: v.array(v.object({
      careerPath: v.string(),
      compatibilityScore: v.number(),
      description: v.string(),
      requiredSkills: v.array(v.string()),
      educationPath: v.string(),
      averageSalary: v.string(),
      jobProspects: v.string(),
    })),
    personalityType: v.string(),
    strengths: v.array(v.string()),
    areasOfImprovement: v.array(v.string()),
    detailedReport: v.optional(v.string()), // For premium users
  }).index("by_user", ["userId"])
    .index("by_attempt", ["attemptId"]),

  // Gamification - Badges
  badges: defineTable({
    name: v.string(),
    description: v.string(),
    icon: v.string(),
    criteria: v.string(),
    points: v.number(),
    rarity: v.union(v.literal("common"), v.literal("rare"), v.literal("epic"), v.literal("legendary")),
  }),

  // User achievements
  userAchievements: defineTable({
    userId: v.id("users"),
    badgeId: v.id("badges"),
    earnedAt: v.number(),
    points: v.number(),
  }).index("by_user", ["userId"])
    .index("by_badge", ["badgeId"]),

  // Leaderboard entries
  leaderboard: defineTable({
    userId: v.id("users"),
    school: v.optional(v.string()),
    totalPoints: v.number(),
    testsCompleted: v.number(),
    streakCount: v.number(),
    rank: v.number(),
    period: v.union(v.literal("weekly"), v.literal("monthly"), v.literal("all_time")),
  }).index("by_school", ["school"])
    .index("by_period", ["period"])
    .index("by_rank", ["rank"]),

  // Subscription payments
  subscriptions: defineTable({
    userId: v.id("users"),
    planType: v.union(v.literal("premium"), v.literal("ai_adaptive")),
    amount: v.number(),
    currency: v.string(),
    status: v.union(v.literal("active"), v.literal("expired"), v.literal("cancelled"), v.literal("pending")),
    startDate: v.number(),
    endDate: v.number(),
    paymentId: v.string(),
  }).index("by_user", ["userId"])
    .index("by_status", ["status"]),

  // Contact form submissions
  contactSubmissions: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    subject: v.string(),
    message: v.string(),
    status: v.union(v.literal("new"), v.literal("in_progress"), v.literal("resolved")),
    submittedAt: v.number(),
  }).index("by_status", ["status"]),

  // Blog posts
  blogPosts: defineTable({
    title: v.string(),
    slug: v.string(),
    excerpt: v.string(),
    content: v.string(),
    author: v.string(),
    tags: v.array(v.string()),
    publishedAt: v.number(),
    isPublished: v.boolean(),
    featuredImage: v.optional(v.string()),
  }).index("by_published", ["isPublished"])
    .index("by_slug", ["slug"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
