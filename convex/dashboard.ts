import { query } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    const now = Date.now();

    const activities = await ctx.db
      .query("activities")
      .withIndex("by_trip_startsAt", (q) => q.eq("tripId", a.tripId))
      .collect();

    const sorted = activities.sort((x, y) => x.startsAt - y.startsAt);
    const nextUp = sorted.find((x) => x.startsAt >= now) ?? null;

    const statuses = await ctx.db
      .query("liveStatus")
      .withIndex("by_trip", (q) => q.eq("tripId", a.tripId))
      .collect();

    const counts: Record<string, number> = { ready: 0, wait: 0, break: 0 };
    for (const s of statuses) counts[s.status] = (counts[s.status] ?? 0) + 1;

    return { nextUp, activities: sorted, counts };
  },
});
