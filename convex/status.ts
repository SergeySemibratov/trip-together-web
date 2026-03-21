import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const set = mutation({
  args: { tripId: v.id("trips"), userId: v.string(), status: v.string() },
  handler: async (ctx, a) => {
    const existing = await ctx.db
      .query("liveStatus")
      .withIndex("by_trip_user", (q) => q.eq("tripId", a.tripId).eq("userId", a.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { status: a.status, updatedAt: Date.now() });
      return;
    }
    await ctx.db.insert("liveStatus", {
      tripId: a.tripId,
      userId: a.userId,
      status: a.status,
      updatedAt: Date.now(),
    });
  },
});
