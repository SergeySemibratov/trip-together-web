import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

function makeCode(len = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

async function ensureProfile(ctx: any, userId: string, name: string) {
  const existing = await ctx.db.query("profiles").withIndex("by_userId", (q: any) => q.eq("userId", userId)).unique();
  if (existing) return;
  await ctx.db.insert("profiles", { userId, name, createdAt: Date.now() });
}

function todayAt(h: number, m: number) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

export const create = mutation({
  args: {
    userId: v.string(),
    userName: v.string(),
    name: v.string(),
    destination: v.string(),
    startDate: v.string(),
    endDate: v.string(),
    currency: v.string(),
  },
  handler: async (ctx, a) => {
    await ensureProfile(ctx, a.userId, a.userName);

    const tripId = await ctx.db.insert("trips", {
      name: a.name,
      destination: a.destination,
      startDate: a.startDate,
      endDate: a.endDate,
      currency: a.currency,
      createdBy: a.userId,
      createdAt: Date.now(),
    });

    await ctx.db.insert("members", {
      tripId,
      userId: a.userId,
      role: "organizer",
      joinedAt: Date.now(),
    });

    // Demo members to match mock
    const tomId = `demo_tom_${makeCode(6)}`;
    const emmaId = `demo_emma_${makeCode(6)}`;
    await ensureProfile(ctx, tomId, "Ron");
    await ensureProfile(ctx, emmaId, "Hermione");

    await ctx.db.insert("members", { tripId, userId: tomId, role: "member", joinedAt: Date.now() });
    await ctx.db.insert("members", { tripId, userId: emmaId, role: "member", joinedAt: Date.now() });

    // Invite code / link
    const inviteCode = makeCode(6);
    await ctx.db.insert("invites", { tripId, code: inviteCode, createdAt: Date.now() });

    // Seed activities (mock times)
    const eiffel = await ctx.db.insert("activities", {
      tripId,
      title: "Eiffel Tower",
      startsAt: todayAt(15, 0),
      location: "Champ de Mars",
      status: "confirmed",
      createdBy: a.userId,
      createdAt: Date.now(),
    });

    await ctx.db.insert("activities", {
      tripId,
      title: "Dinner at Le Bistro",
      startsAt: todayAt(17, 30),
      location: "Le Bistro",
      status: "pending",
      createdBy: a.userId,
      createdAt: Date.now(),
    });

    // All members have confirmed Eiffel Tower (matches its seeded "confirmed" status)
    for (const uId of [a.userId, tomId, emmaId]) {
      await ctx.db.insert("activityConfirmations", {
        activityId: eiffel,
        userId: uId,
        createdAt: Date.now(),
      });
    }

    // Seed live statuses
    await ctx.db.insert("liveStatus", { tripId, userId: a.userId, status: "ready", updatedAt: Date.now() });
    await ctx.db.insert("liveStatus", { tripId, userId: tomId, status: "wait", updatedAt: Date.now() });
    await ctx.db.insert("liveStatus", { tripId, userId: emmaId, status: "break", updatedAt: Date.now() });

    // Seed activity poll with counts like mock
    const pollId = await ctx.db.insert("activityPolls", { tripId, question: "What should we do tomorrow?", createdAt: Date.now() });
    const opt1 = await ctx.db.insert("activityPollOptions", { pollId, label: "Louvre Museum" });
    const opt2 = await ctx.db.insert("activityPollOptions", { pollId, label: "Seine River Cruise" });
    const opt3 = await ctx.db.insert("activityPollOptions", { pollId, label: "Montmartre Tour" });

    // Insert dummy votes to match counts: 13 / 33 / 12
    const mkVotes = async (opt: any, n: number) => {
      for (let i = 0; i < n; i++) {
        await ctx.db.insert("activityPollVotes", {
          pollId,
          userId: `seed_${opt}_${i}_${makeCode(4)}`,
          optionId: opt,
          createdAt: Date.now(),
        });
      }
    };
    await mkVotes(opt1, 13);
    await mkVotes(opt2, 33);
    await mkVotes(opt3, 12);

    // Seed quick poll (25 sec) so the screen looks like the mock
    const qPollId = await ctx.db.insert("polls", {
      tripId,
      type: "quick",
      question: "Leave now for the station?",
      endsAt: Date.now() + 25_000,
      createdBy: a.userId,
      createdAt: Date.now(),
    });
    await ctx.db.insert("pollOptions", { pollId: qPollId, label: "Yes" });
    await ctx.db.insert("pollOptions", { pollId: qPollId, label: "No" });

    // Seed expenses to match the prototype
    const everyone = [a.userId, tomId, emmaId];
    const mkExpense = async (title: string, amount: number, paidBy: string, participants: string[]) => {
      const eId = await ctx.db.insert("expenses", {
        tripId,
        title,
        amount,
        currency: a.currency === "EUR" ? "€" : "$",
        paidBy,
        createdAt: Date.now(),
      });
      const share = Math.round((amount / participants.length) * 100) / 100;
      for (const u of participants) await ctx.db.insert("expenseSplits", { expenseId: eId, userId: u, share });
    };
    await mkExpense("Train Tickets", 130, a.userId, everyone);
    await mkExpense("Hotel (2 nights)", 280, emmaId, everyone);
    await mkExpense("Dinner Night 1", 130, tomId, [a.userId, tomId]);

    return { tripId, inviteCode };
  },
});

export const joinByCode = mutation({
  args: { userId: v.string(), userName: v.string(), code: v.string() },
  handler: async (ctx, a) => {
    await ensureProfile(ctx, a.userId, a.userName);

    const inv = await ctx.db.query("invites").withIndex("by_code", (q) => q.eq("code", a.code)).unique();
    if (!inv) throw new Error("Invalid invite code");
    if (inv.expiresAt && inv.expiresAt < Date.now()) throw new Error("Invite expired");

    const existing = await ctx.db
      .query("members")
      .withIndex("by_trip_user", (q) => q.eq("tripId", inv.tripId).eq("userId", a.userId))
      .unique();

    if (!existing) {
      await ctx.db.insert("members", { tripId: inv.tripId, userId: a.userId, role: "member", joinedAt: Date.now() });
    }
    return { tripId: inv.tripId };
  },
});

export const previewByCode = query({
  args: { code: v.string() },
  handler: async (ctx, a) => {
    const inv = await ctx.db.query("invites").withIndex("by_code", (q) => q.eq("code", a.code)).unique();
    if (!inv) return null;
    if (inv.expiresAt && inv.expiresAt < Date.now()) return null;
    const trip = await ctx.db.get(inv.tripId);
    if (!trip) return null;
    const memberRows = await ctx.db.query("members").withIndex("by_trip", (q) => q.eq("tripId", inv.tripId)).collect();
    return {
      tripId: inv.tripId,
      name: trip.name,
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
      memberCount: memberRows.length,
    };
  },
});

export const getInviteForTrip = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    const inv = await ctx.db
      .query("invites")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .order("desc")
      .first();
    return inv ? { code: inv.code } : null;
  },
});

export const getTrip = query({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    return await ctx.db.get(a.tripId);
  },
});
