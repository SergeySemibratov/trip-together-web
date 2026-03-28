import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listForTrip = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    const members = await ctx.db.query("members").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();
    const statuses = await ctx.db.query("liveStatus").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();
    const statusMap: Record<string, string> = {};
    for (const s of statuses) statusMap[s.userId] = s.status;

    return await Promise.all(
      members.map(async (m) => {
        const p = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", m.userId)).unique();
        return { userId: m.userId, name: p?.name ?? "Guest", status: statusMap[m.userId] ?? null };
      })
    );
  },
});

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
