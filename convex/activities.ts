import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: { tripId: v.id("trips"), userId: v.optional(v.string()) },
  handler: async (ctx, a) => {
    const activities = await ctx.db
      .query("activities")
      .withIndex("by_trip_startsAt", (q) => q.eq("tripId", a.tripId))
      .collect();

    const members = await ctx.db
      .query("members")
      .withIndex("by_trip", (q) => q.eq("tripId", a.tripId))
      .collect();
    const memberCount = members.length;

    return await Promise.all(
      activities.map(async (act) => {
        const confirms = await ctx.db
          .query("activityConfirmations")
          .withIndex("by_activity", (q) => q.eq("activityId", act._id))
          .collect();
        return {
          ...act,
          confirmedCount: confirms.length,
          memberCount,
          userConfirmed: a.userId ? confirms.some((c) => c.userId === a.userId) : false,
        };
      })
    );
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

export const toggleConfirm = mutation({
  args: { activityId: v.id("activities"), userId: v.string() },
  handler: async (ctx, a) => {
    const activity = await ctx.db.get(a.activityId);
    if (!activity) throw new Error("Activity not found");

    const existing = await ctx.db
      .query("activityConfirmations")
      .withIndex("by_activity_user", (q) => q.eq("activityId", a.activityId).eq("userId", a.userId))
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
    } else {
      await ctx.db.insert("activityConfirmations", {
        activityId: a.activityId,
        userId: a.userId,
        createdAt: Date.now(),
      });
    }

    const confirms = await ctx.db
      .query("activityConfirmations")
      .withIndex("by_activity", (q) => q.eq("activityId", a.activityId))
      .collect();
    const members = await ctx.db
      .query("members")
      .withIndex("by_trip", (q) => q.eq("tripId", activity.tripId))
      .collect();

    const nextStatus = members.length > 0 && confirms.length > members.length / 2 ? "confirmed" : "pending";
    if (activity.status !== "canceled" && activity.status !== nextStatus) {
      await ctx.db.patch(a.activityId, { status: nextStatus });
    }
  },
});
