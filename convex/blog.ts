import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get published blog posts
export const getBlogPosts = query({
  args: {
    limit: v.optional(v.number()),
    tag: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("blogPosts")
      .withIndex("by_published", (q) => q.eq("isPublished", true))
      .order("desc");

    const posts = await query.take(args.limit || 10);
    
    if (args.tag) {
      return posts.filter(post => post.tags.includes(args.tag!));
    }

    return posts;
  },
});

// Get blog post by slug
export const getBlogPostBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const post = await ctx.db
      .query("blogPosts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .filter((q) => q.eq(q.field("isPublished"), true))
      .unique();

    return post;
  },
});

// Initialize sample blog posts
export const initializeBlogPosts = mutation({
  args: {},
  handler: async (ctx) => {
    const existingPosts = await ctx.db.query("blogPosts").collect();
    if (existingPosts.length > 0) return;

    const samplePosts = [
      {
        title: "How to Choose the Right Career Path in Class 10",
        slug: "choose-right-career-path-class-10",
        excerpt: "A comprehensive guide for Class 10 students to make informed decisions about their future career paths.",
        content: `
          <h2>Understanding Your Interests</h2>
          <p>Choosing the right career path is one of the most important decisions you'll make as a Class 10 student. Here's how to approach it systematically:</p>
          
          <h3>1. Self-Assessment</h3>
          <p>Start by understanding your interests, strengths, and values. Take psychometric tests to get objective insights about your personality and aptitudes.</p>
          
          <h3>2. Explore Stream Options</h3>
          <ul>
            <li><strong>Science Stream:</strong> Opens doors to engineering, medicine, research</li>
            <li><strong>Commerce Stream:</strong> Leads to business, finance, accounting careers</li>
            <li><strong>Arts/Humanities:</strong> Offers opportunities in literature, social sciences, arts</li>
          </ul>
          
          <h3>3. Research Career Options</h3>
          <p>Don't limit yourself to traditional careers. Explore emerging fields like data science, digital marketing, and sustainable technology.</p>
          
          <h3>4. Seek Guidance</h3>
          <p>Talk to career counselors, professionals in fields of interest, and use platforms like Career Compass for personalized guidance.</p>
        `,
        author: "Dr. Priya Sharma",
        tags: ["career-guidance", "class-10", "stream-selection"],
        publishedAt: Date.now() - 7 * 24 * 60 * 60 * 1000, // 7 days ago
        isPublished: true,
      },
      {
        title: "Top 10 Emerging Careers for Indian Students in 2024",
        slug: "top-10-emerging-careers-indian-students-2024",
        excerpt: "Discover the most promising career opportunities that are shaping the future job market in India.",
        content: `
          <h2>The Future of Work is Here</h2>
          <p>The job market is evolving rapidly, creating exciting new opportunities for students. Here are the top 10 emerging careers:</p>
          
          <h3>1. Data Scientist</h3>
          <p>Average Salary: ₹8-25 LPA. High demand across all industries for data-driven insights.</p>
          
          <h3>2. UX/UI Designer</h3>
          <p>Average Salary: ₹4-15 LPA. Creating user-friendly digital experiences.</p>
          
          <h3>3. Cybersecurity Specialist</h3>
          <p>Average Salary: ₹6-20 LPA. Protecting organizations from digital threats.</p>
          
          <h3>4. AI/ML Engineer</h3>
          <p>Average Salary: ₹10-30 LPA. Building intelligent systems and automation.</p>
          
          <h3>5. Digital Marketing Specialist</h3>
          <p>Average Salary: ₹3-12 LPA. Helping brands reach customers online.</p>
          
          <p>Continue reading to discover all 10 careers and how to prepare for them!</p>
        `,
        author: "Rajesh Kumar",
        tags: ["emerging-careers", "technology", "future-jobs"],
        publishedAt: Date.now() - 3 * 24 * 60 * 60 * 1000, // 3 days ago
        isPublished: true,
      },
      {
        title: "The Importance of Psychometric Testing in Career Planning",
        slug: "importance-psychometric-testing-career-planning",
        excerpt: "Learn how psychometric tests can provide valuable insights into your personality, aptitudes, and ideal career matches.",
        content: `
          <h2>What are Psychometric Tests?</h2>
          <p>Psychometric tests are scientific assessments designed to measure your mental capabilities, behavioral style, and personality traits.</p>
          
          <h3>Types of Psychometric Tests</h3>
          <ul>
            <li><strong>Aptitude Tests:</strong> Measure your natural abilities and potential</li>
            <li><strong>Personality Tests:</strong> Assess your behavioral preferences and traits</li>
            <li><strong>Interest Inventories:</strong> Identify your areas of interest and motivation</li>
          </ul>
          
          <h3>Benefits for Students</h3>
          <p>Psychometric testing helps students make informed decisions about their education and career paths by providing objective insights into their strengths and preferences.</p>
          
          <h3>How Career Compass Helps</h3>
          <p>Our platform offers comprehensive psychometric assessments tailored for Indian students, with detailed reports and career recommendations.</p>
        `,
        author: "Dr. Anjali Mehta",
        tags: ["psychometric-testing", "career-assessment", "student-guidance"],
        publishedAt: Date.now() - 1 * 24 * 60 * 60 * 1000, // 1 day ago
        isPublished: true,
      },
    ];

    for (const post of samplePosts) {
      await ctx.db.insert("blogPosts", post);
    }
  },
});
