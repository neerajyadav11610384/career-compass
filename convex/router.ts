import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

// Initialize data endpoint
http.route({
  path: "/initialize",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    try {
      await ctx.runMutation(api.initialization.initializeAllData, {});
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Failed to initialize data" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }),
});

export default http;
