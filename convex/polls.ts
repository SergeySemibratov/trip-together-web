import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const ensureQuick = mutation({
  args: { tripId: v.id("trips"), userId: v.string() },
  handler: async (ctx, a) => {
    const polls = await ctx.db
      .query("polls")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .order("desc")
      .take(20);

    const latest = polls.find((p) => p.type === "quick") ?? null;
    const now = Date.now();
    if (latest && latest.endsAt && latest.endsAt > now) return latest._id;

    const pollId = await ctx.db.insert("polls", {
      tripId: a.tripId,
      type: "quick",
      question: "Leave now for the station?",
      endsAt: now + 25_000,
      createdBy: a.userId,
      createdAt: now,
    });
    await ctx.db.insert("pollOptions", { pollId, label: "Yes" });
    await ctx.db.insert("pollOptions", { pollId, label: "No" });
    return pollId;
  },
});

export const vote = mutation({
  args: { pollId: v.id("polls"), userId: v.string(), optionId: v.id("pollOptions") },
  handler: async (ctx, a) => {
    const existing = await ctx.db
      .query("pollVotes")
      .withIndex("by_poll_user", (q) => q.eq("pollId", a.pollId).eq("userId", a.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { optionId: a.optionId, createdAt: Date.now() });
      return;
    }
    await ctx.db.insert("pollVotes", { pollId: a.pollId, userId: a.userId, optionId: a.optionId, createdAt: Date.now() });
  },
});

export const getLatestQuick = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    const polls = await ctx.db
      .query("polls")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .order("desc")
      .take(50);

    const poll = polls.find((p) => p.type === "quick") ?? null;
    if (!poll) return null;

    const options = await ctx.db.query("pollOptions").withIndex("by_poll", (q) => q.eq("pollId", poll._id)).collect();
    const votes = await ctx.db.query("pollVotes").withIndex("by_poll", (q) => q.eq("pollId", poll._id)).collect();

    const counts: Record<string, number> = {};
    for (const v0 of votes) counts[v0.optionId] = (counts[v0.optionId] ?? 0) + 1;

    const userVotes: Record<string, string> = {};
    for (const v0 of votes) userVotes[v0.userId] = v0.optionId;

    return { poll, options, counts, userVotes };
  },
});
