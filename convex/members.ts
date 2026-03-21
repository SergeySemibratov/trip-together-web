import { query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    const members = await ctx.db.query("members").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();
    const profiles = await Promise.all(
      members.map(async (m) => {
        const p = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", m.userId)).unique();
        return { userId: m.userId, role: m.role, name: p?.name ?? "Guest" };
      })
    );
    return profiles;
  },
});
