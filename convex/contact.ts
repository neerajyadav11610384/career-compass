import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Submit contact form
export const submitContactForm = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    subject: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const submissionId = await ctx.db.insert("contactSubmissions", {
      name: args.name,
      email: args.email,
      phone: args.phone,
      subject: args.subject,
      message: args.message,
      status: "new",
      submittedAt: Date.now(),
    });

    return { success: true, submissionId };
  },
});

// Get contact submissions (admin only)
export const getContactSubmissions = query({
  args: {
    status: v.optional(v.union(v.literal("new"), v.literal("in_progress"), v.literal("resolved"))),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      const submissions = await ctx.db
        .query("contactSubmissions")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .collect();
      return submissions;
    } else {
      const submissions = await ctx.db
        .query("contactSubmissions")
        .order("desc")
        .collect();
      return submissions;
    }
  },
});
