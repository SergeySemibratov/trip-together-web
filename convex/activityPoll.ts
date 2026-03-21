import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    const poll = await ctx.db.query("activityPolls").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).order("desc").first();
    if (!poll) return null;

    const options = await ctx.db.query("activityPollOptions").withIndex("by_poll", (q) => q.eq("pollId", poll._id)).collect();
    const votes = await ctx.db.query("activityPollVotes").withIndex("by_poll", (q) => q.eq("pollId", poll._id)).collect();

    const counts: Record<string, number> = {};
    for (const v0 of votes) counts[v0.optionId] = (counts[v0.optionId] ?? 0) + 1;

    return {
      pollId: poll._id,
      question: poll.question,
      options: options.map((o) => ({
        optionId: o._id,
        label: o.label,
        count: counts[o._id] ?? 0,
      })),
    };
  },
});

export const vote = mutation({
  args: { tripId: v.id("trips"), userId: v.string(), optionId: v.id("activityPollOptions") },
  handler: async (ctx, a) => {
    const poll = await ctx.db.query("activityPolls").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).order("desc").first();
    if (!poll) throw new Error("No poll found");
    const existing = await ctx.db
      .query("activityPollVotes")
      .withIndex("by_poll_user", (q) => q.eq("pollId", poll._id).eq("userId", a.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { optionId: a.optionId, createdAt: Date.now() });
      return;
    }
    await ctx.db.insert("activityPollVotes", { pollId: poll._id, userId: a.userId, optionId: a.optionId, createdAt: Date.now() });
  },
});
