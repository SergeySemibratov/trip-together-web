import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const add = mutation({
  args: {
    tripId: v.id("trips"),
    title: v.string(),
    amount: v.number(),
    currency: v.optional(v.string()),
    paidBy: v.string(),
    participantIds: v.array(v.string()),
  },
  handler: async (ctx, a) => {
    if (a.participantIds.length === 0) throw new Error("No participants");
    const expenseId = await ctx.db.insert("expenses", {
      tripId: a.tripId,
      title: a.title,
      amount: a.amount,
      currency: a.currency ?? "€",
      paidBy: a.paidBy,
      createdAt: Date.now(),
    });
    const share = Math.round((a.amount / a.participantIds.length) * 100) / 100;
    for (const userId of a.participantIds) {
      await ctx.db.insert("expenseSplits", { expenseId, userId, share });
    }
    return expenseId;
  },
});

export const seedDemo = mutation({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    const existing = await ctx.db
      .query("expenses")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .take(1);
    if (existing.length) return;

    const members = await ctx.db.query("members").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();
    if (!members.length) return;

    const organizer = members.find((m) => m.role === "organizer") ?? members[0];
    const others = members.filter((m) => m._id !== organizer._id);

    const ins = async (title: string, amount: number, paidBy: string, participants: string[]) => {
      const eId = await ctx.db.insert("expenses", {
        tripId: a.tripId,
        title,
        amount,
        currency: "€",
        paidBy,
        createdAt: Date.now(),
      });
      const share = Math.round((amount / participants.length) * 100) / 100;
      for (const u of participants) await ctx.db.insert("expenseSplits", { expenseId: eId, userId: u, share });
    };

    const everyone = members.map((m) => m.userId);
    await ins("Train Tickets", 130, organizer.userId, everyone);
    if (others.length >= 1) await ins("Hotel (2 nights)", 280, others[0].userId, everyone);
    if (others.length >= 1) await ins("Dinner Night 1", 130, others[others.length - 1].userId, everyone.slice(0, Math.min(4, everyone.length)));
  },
});

export const summary = query({
  args: { tripId: v.id("trips"), userId: v.string() },
  handler: async (ctx, a) => {
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .order("desc")
      .take(100);

    const members = await ctx.db.query("members").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();

    // Build userId -> name map
    const nameByUser: Record<string, string> = {};
    for (const m of members) {
      const p = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", m.userId)).unique();
      nameByUser[m.userId] = p?.name ?? "Guest";
    }

    if (!expenses.length) {
      return { currency: "€", total: 0, perPerson: 0, youOwe: 0, youOwed: 0, expenses: [] as any[] };
    }

    const currency = expenses[0]?.currency ?? "€";
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const perPerson = members.length ? total / members.length : 0;

    const splitsByExpense: Record<string, { userId: string; share: number }[]> = {};
    for (const e of expenses) {
      const rows = await ctx.db.query("expenseSplits").withIndex("by_expense", (q) => q.eq("expenseId", e._id)).collect();
      splitsByExpense[e._id] = rows.map((r) => ({ userId: r.userId, share: r.share }));
    }

    const paid = expenses.filter((e) => e.paidBy === a.userId).reduce((s, e) => s + e.amount, 0);
    const owed = Object.values(splitsByExpense).flat().filter((x) => x.userId === a.userId).reduce((s, x) => s + x.share, 0);

    const balance = paid - owed;
    const youOwe = balance < 0 ? -balance : 0;
    const youOwed = balance > 0 ? balance : 0;

    const enriched = expenses.map((e) => {
      const splits = splitsByExpense[e._id] ?? [];
      const participants = splits.length;
      const splitLabel = participants === members.length ? "Everyone" : `${participants} people`;
      return {
        _id: e._id,
        title: e.title,
        amount: e.amount,
        currency: e.currency,
        paidByName: nameByUser[e.paidBy] ?? "Someone",
        splitLabel,
      };
    });

    return { currency, total, perPerson, youOwe, youOwed, expenses: enriched };
  },
});

// Net settlements across the group: who owes whom.
// Returns entries relative to the current user (You owe X, Y owes you).
export const settlements = query({
  args: { tripId: v.id("trips"), userId: v.string() },
  handler: async (ctx, a) => {
    const expenses = await ctx.db
      .query("expenses")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .collect();

    const members = await ctx.db.query("members").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();

    const nameByUser: Record<string, string> = {};
    for (const m of members) {
      const p = await ctx.db.query("profiles").withIndex("by_userId", (q) => q.eq("userId", m.userId)).unique();
      nameByUser[m.userId] = p?.name ?? "Guest";
    }

    // net balance per user: positive = others owe them; negative = they owe others
    const balance: Record<string, number> = {};
    for (const m of members) balance[m.userId] = 0;

    for (const e of expenses) {
      balance[e.paidBy] = (balance[e.paidBy] ?? 0) + e.amount;
      const splits = await ctx.db.query("expenseSplits").withIndex("by_expense", (q) => q.eq("expenseId", e._id)).collect();
      for (const s of splits) balance[s.userId] = (balance[s.userId] ?? 0) - s.share;
    }

    // Greedy settle: match largest creditor with largest debtor
    const creditors = Object.entries(balance).filter(([, v]) => v > 0.005).map(([u, v]) => ({ u, v }));
    const debtors = Object.entries(balance).filter(([, v]) => v < -0.005).map(([u, v]) => ({ u, v: -v }));
    creditors.sort((a, b) => b.v - a.v);
    debtors.sort((a, b) => b.v - a.v);

    const transfers: { fromUser: string; toUser: string; fromName: string; toName: string; amount: number }[] = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].v, creditors[j].v);
      if (pay > 0.005) {
        transfers.push({
          fromUser: debtors[i].u,
          toUser: creditors[j].u,
          fromName: nameByUser[debtors[i].u] ?? "Guest",
          toName: nameByUser[creditors[j].u] ?? "Guest",
          amount: Math.round(pay * 100) / 100,
        });
      }
      debtors[i].v -= pay;
      creditors[j].v -= pay;
      if (debtors[i].v < 0.005) i++;
      if (creditors[j].v < 0.005) j++;
    }

    // relative to user: what you owe, what others owe you
    const youOwe = transfers.filter((t) => t.fromUser === a.userId).map((t) => ({ name: t.toName, amount: t.amount }));
    const owedToYou = transfers.filter((t) => t.toUser === a.userId).map((t) => ({ name: t.fromName, amount: t.amount }));

    return { youOwe, owedToYou };
  },
});
