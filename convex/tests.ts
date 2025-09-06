import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get available tests for user
export const getAvailableTests = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const tests = await ctx.db
      .query("tests")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    // Filter tests based on subscription tier
    const availableTests = tests.filter((test) => {
      if (test.type === "free") return true;
      if (test.type === "premium" && profile?.subscriptionTier !== "free") return true;
      if (test.type === "ai_adaptive" && profile?.subscriptionTier === "ai_adaptive") return true;
      return false;
    });

    return availableTests;
  },
});

// Get test by ID
export const getTestById = query({
  args: { testId: v.id("tests") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const test = await ctx.db.get(args.testId);
    if (!test) throw new Error("Test not found");

    // Check if user has access to this test
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const hasAccess = 
      test.type === "free" ||
      (test.type === "premium" && profile?.subscriptionTier !== "free") ||
      (test.type === "ai_adaptive" && profile?.subscriptionTier === "ai_adaptive");

    if (!hasAccess) {
      throw new Error("Insufficient subscription tier");
    }

    return test;
  },
});

// Start test attempt
export const startTestAttempt = mutation({
  args: { testId: v.id("tests") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if user already has an in-progress attempt
    const existingAttempt = await ctx.db
      .query("testAttempts")
      .withIndex("by_user_and_test", (q) => q.eq("userId", userId).eq("testId", args.testId))
      .filter((q) => q.eq(q.field("status"), "in_progress"))
      .unique();

    if (existingAttempt) {
      return existingAttempt._id;
    }

    // Create new attempt
    const attemptId = await ctx.db.insert("testAttempts", {
      userId,
      testId: args.testId,
      answers: [],
      score: 0,
      completedAt: 0,
      timeSpent: 0,
      status: "in_progress",
    });

    return attemptId;
  },
});

// Submit test answer
export const submitTestAnswer = mutation({
  args: {
    attemptId: v.id("testAttempts"),
    questionId: v.string(),
    selectedOption: v.number(),
    timeTaken: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const attempt = await ctx.db.get(args.attemptId);
    if (!attempt || attempt.userId !== userId) {
      throw new Error("Invalid attempt");
    }

    // Update or add answer
    const existingAnswerIndex = attempt.answers.findIndex(
      (answer) => answer.questionId === args.questionId
    );

    const newAnswer = {
      questionId: args.questionId,
      selectedOption: args.selectedOption,
      timeTaken: args.timeTaken,
    };

    let updatedAnswers;
    if (existingAnswerIndex >= 0) {
      updatedAnswers = [...attempt.answers];
      updatedAnswers[existingAnswerIndex] = newAnswer;
    } else {
      updatedAnswers = [...attempt.answers, newAnswer];
    }

    await ctx.db.patch(args.attemptId, {
      answers: updatedAnswers,
    });

    return { success: true };
  },
});

// Complete test attempt
export const completeTestAttempt = mutation({
  args: {
    attemptId: v.id("testAttempts"),
    totalTimeSpent: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const attempt = await ctx.db.get(args.attemptId);
    if (!attempt || attempt.userId !== userId) {
      throw new Error("Invalid attempt");
    }

    const test = await ctx.db.get(attempt.testId);
    if (!test) throw new Error("Test not found");

    // Calculate score
    let totalScore = 0;
    const categoryScores: Record<string, number> = {};

    attempt.answers.forEach((answer) => {
      const question = test.questions.find((q) => q.id === answer.questionId);
      if (question) {
        const score = question.weight * (answer.selectedOption + 1);
        totalScore += score;
        
        if (!categoryScores[question.category]) {
          categoryScores[question.category] = 0;
        }
        categoryScores[question.category] += score;
      }
    });

    // Update attempt
    await ctx.db.patch(args.attemptId, {
      score: totalScore,
      completedAt: Date.now(),
      timeSpent: args.totalTimeSpent,
      status: "completed",
    });

    // Generate career recommendations
    await generateCareerRecommendations(ctx, args.attemptId, userId, categoryScores, totalScore);

    // Award completion badge and points
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (profile) {
      const pointsEarned = test.type === "free" ? 50 : test.type === "premium" ? 100 : 200;
      await ctx.db.patch(profile._id, {
        totalPoints: profile.totalPoints + pointsEarned,
      });

      // Award first test completion badge
      const completedTests = await ctx.db
        .query("testAttempts")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .filter((q) => q.eq(q.field("status"), "completed"))
        .collect();

      if (completedTests.length === 1) {
        await awardBadge(ctx, userId, "first-test-completed");
      }
    }

    return { success: true, score: totalScore };
  },
});

// Generate career recommendations based on test results
async function generateCareerRecommendations(
  ctx: any,
  attemptId: string,
  userId: string,
  categoryScores: Record<string, number>,
  totalScore: number
) {
  // Mock career recommendations based on category scores
  const recommendations = [];
  
  // Determine personality type based on scores
  let personalityType = "Explorer";
  if (categoryScores.analytical > categoryScores.creative) {
    personalityType = "Analyst";
  } else if (categoryScores.social > categoryScores.technical) {
    personalityType = "Helper";
  } else if (categoryScores.leadership > categoryScores.detail_oriented) {
    personalityType = "Leader";
  }

  // Generate career suggestions based on highest scoring categories
  const topCategories = Object.entries(categoryScores)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3);

  const careerMappings: Record<string, any[]> = {
    analytical: [
      {
        careerPath: "Data Scientist",
        compatibilityScore: 92,
        description: "Analyze complex data to help organizations make informed decisions",
        requiredSkills: ["Python", "Statistics", "Machine Learning", "SQL"],
        educationPath: "B.Tech/B.Sc in Computer Science, Statistics, or Mathematics",
        averageSalary: "₹8-25 LPA",
        jobProspects: "Excellent - High demand across industries"
      },
      {
        careerPath: "Software Engineer",
        compatibilityScore: 88,
        description: "Design and develop software applications and systems",
        requiredSkills: ["Programming", "Problem Solving", "System Design"],
        educationPath: "B.Tech in Computer Science or related field",
        averageSalary: "₹6-30 LPA",
        jobProspects: "Excellent - Growing tech industry"
      }
    ],
    creative: [
      {
        careerPath: "UX/UI Designer",
        compatibilityScore: 90,
        description: "Create user-friendly and visually appealing digital experiences",
        requiredSkills: ["Design Thinking", "Figma", "User Research", "Prototyping"],
        educationPath: "B.Des, B.F.A, or relevant certification courses",
        averageSalary: "₹4-15 LPA",
        jobProspects: "Good - Increasing focus on user experience"
      }
    ],
    social: [
      {
        careerPath: "Clinical Psychologist",
        compatibilityScore: 85,
        description: "Help people overcome mental health challenges and improve well-being",
        requiredSkills: ["Empathy", "Communication", "Counseling", "Research"],
        educationPath: "B.A Psychology + M.A Psychology + Clinical Training",
        averageSalary: "₹3-12 LPA",
        jobProspects: "Growing - Increased mental health awareness"
      }
    ]
  };

  // Add recommendations based on top categories
  topCategories.forEach(([category, score]) => {
    if (careerMappings[category]) {
      recommendations.push(...careerMappings[category]);
    }
  });

  // Ensure we have at least 3 recommendations
  if (recommendations.length < 3) {
    recommendations.push({
      careerPath: "Management Consultant",
      compatibilityScore: 75,
      description: "Help organizations solve complex business problems",
      requiredSkills: ["Problem Solving", "Communication", "Analysis", "Leadership"],
      educationPath: "Any Bachelor's degree + MBA preferred",
      averageSalary: "₹8-25 LPA",
      jobProspects: "Good - Demand from growing businesses"
    });
  }

  const strengths = [];
  const areasOfImprovement = [];

  // Determine strengths and areas for improvement
  if (categoryScores.analytical > 70) strengths.push("Analytical Thinking");
  if (categoryScores.creative > 70) strengths.push("Creative Problem Solving");
  if (categoryScores.social > 70) strengths.push("Interpersonal Skills");
  if (categoryScores.leadership > 70) strengths.push("Leadership Potential");

  if (categoryScores.analytical < 50) areasOfImprovement.push("Logical Reasoning");
  if (categoryScores.communication < 50) areasOfImprovement.push("Communication Skills");
  if (categoryScores.technical < 50) areasOfImprovement.push("Technical Skills");

  await ctx.db.insert("careerRecommendations", {
    attemptId,
    userId,
    recommendations: recommendations.slice(0, 5),
    personalityType,
    strengths,
    areasOfImprovement,
  });
}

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
}

// Get user's test history
export const getUserTestHistory = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const attempts = await ctx.db
      .query("testAttempts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "completed"))
      .order("desc")
      .collect();

    const historyWithTests = await Promise.all(
      attempts.map(async (attempt) => {
        const test = await ctx.db.get(attempt.testId);
        const recommendations = await ctx.db
          .query("careerRecommendations")
          .withIndex("by_attempt", (q) => q.eq("attemptId", attempt._id))
          .unique();

        return {
          ...attempt,
          testTitle: test?.title,
          testType: test?.type,
          recommendations,
        };
      })
    );

    return historyWithTests;
  },
});
