import { query } from "./_generated/server";
import { v } from "convex/values";

type Event = {
  id: string;
  type: "activity" | "expense" | "member" | "status" | "quickVote" | "activityVote";
  ts: number;
  actorName: string;
  message: string;
};

export const list = query({
  args: { tripId: v.id("trips"), limit: v.optional(v.number()) },
  handler: async (ctx, a) => {
    const limit = a.limit ?? 12;

    const members = await ctx.db.query("members").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();
    const nameByUser: Record<string, string> = {};
    for (const m of members) {
      const p = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", m.userId)).unique();
      nameByUser[m.userId] = p?.name ?? "Someone";
    }

    const events: Event[] = [];

    // Activities added
    const activities = await ctx.db
      .query("activities")
      .withIndex("by_trip_startsAt", (q) => q.eq("tripId", a.tripId))
      .collect();
    for (const act of activities) {
      events.push({
        id: `activity-${act._id}`,
        type: "activity",
        ts: act.createdAt,
        actorName: nameByUser[act.createdBy] ?? "Someone",
        message: `added "${act.title}" to the itinerary`,
      });
    }

    // Members joined
    for (const m of members) {
      events.push({
        id: `member-${m._id}`,
        type: "member",
        ts: m.joinedAt,
        actorName: nameByUser[m.userId] ?? "Someone",
        message: m.role === "organizer" ? "created the trip" : "joined the trip",
      });
    }

    // Live status changes
    const statuses = await ctx.db.query("liveStatus").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();
    for (const s of statuses) {
      const label = s.status === "ready" ? "Ready to Move" : s.status === "wait" ? "Okay to Wait" : "Need a Break";
      events.push({
        id: `status-${s._id}`,
        type: "status",
        ts: s.updatedAt,
        actorName: nameByUser[s.userId] ?? "Someone",
        message: `set status to "${label}"`,
      });
    }

    // Expenses
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .collect();
    for (const e of expenses) {
      events.push({
        id: `expense-${e._id}`,
        type: "expense",
        ts: e.createdAt,
        actorName: nameByUser[e.paidBy] ?? "Someone",
        message: `paid ${e.currency}${Math.round(e.amount)} for ${e.title}`,
      });
    }

    // Quick poll votes (Yes/No polls)
    const quickPolls = await ctx.db
      .query("polls")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .collect();
    for (const p of quickPolls) {
      const options = await ctx.db.query("pollOptions").withIndex("by_poll", (q) => q.eq("pollId", p._id)).collect();
      const optLabel: Record<string, string> = {};
      for (const o of options) optLabel[o._id] = o.label;

      const votes = await ctx.db.query("pollVotes").withIndex("by_poll", (q) => q.eq("pollId", p._id)).collect();
      for (const v0 of votes) {
        // Only surface votes from real members (skip seed data)
        if (!nameByUser[v0.userId]) continue;
        events.push({
          id: `qv-${v0._id}`,
          type: "quickVote",
          ts: v0.createdAt,
          actorName: nameByUser[v0.userId] ?? "Someone",
          message: `voted "${optLabel[v0.optionId] ?? "?"}" on "${p.question}"`,
        });
      }
    }

    // Activity poll votes
    const aPolls = await ctx.db.query("activityPolls").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();
    for (const p of aPolls) {
      const options = await ctx.db.query("activityPollOptions").withIndex("by_poll", (q) => q.eq("pollId", p._id)).collect();
      const optLabel: Record<string, string> = {};
      for (const o of options) optLabel[o._id] = o.label;

      const votes = await ctx.db.query("activityPollVotes").withIndex("by_poll", (q) => q.eq("pollId", p._id)).collect();
      for (const v0 of votes) {
        if (!nameByUser[v0.userId]) continue;
        events.push({
          id: `av-${v0._id}`,
          type: "activityVote",
          ts: v0.createdAt,
          actorName: nameByUser[v0.userId] ?? "Someone",
          message: `voted "${optLabel[v0.optionId] ?? "?"}" for tomorrow's activity`,
        });
      }
    }

    events.sort((x, y) => y.ts - x.ts);
    return events.slice(0, limit);
  },
});
