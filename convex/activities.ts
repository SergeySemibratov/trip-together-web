import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    return await ctx.db
      .query("activities")
      .withIndex("by_trip_startsAt", (q) => q.eq("tripId", a.tripId))
      .collect();
  },
});

export const add = mutation({
  args: {
    tripId: v.id("trips"),
    userId: v.string(),
    title: v.string(),
    startsAt: v.number(),
    location: v.optional(v.string()),
  },
  handler: async (ctx, a) => {
    await ctx.db.insert("activities", {
      tripId: a.tripId,
      title: a.title,
      startsAt: a.startsAt,
      location: a.location,
      status: "pending",
      createdBy: a.userId,
      createdAt: Date.now(),
    });
  },
});
