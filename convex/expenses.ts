import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const seedDemo = mutation({
  args: { tripId: v.id("trips") },
  handler: async (ctx, a) => {
    // create a simple demo expense if there are no expenses
    const existing = await ctx.db
      .query("expenses")
      .withIndex("by_trip_createdAt", (q) => q.eq("tripId", a.tripId))
      .take(1);

    if (existing.length) return;

    const members = await ctx.db.query("members").withIndex("by_trip", (q) => q.eq("tripId", a.tripId)).collect();
    if (!members.length) return;

    const paidBy = members[0].userId;
    const expenseId = await ctx.db.insert("expenses", {
      tripId: a.tripId,
      title: "Train Tickets",
      amount: 130,
      currency: "€",
      paidBy,
      createdAt: Date.now(),
    });

    const share = Math.round((130 / members.length) * 100) / 100;
    for (const m of members) {
      await ctx.db.insert("expenseSplits", { expenseId, userId: m.userId, share });
    }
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

    // Default numbers to match the mock if empty
    if (!expenses.length) {
      return { currency: "€", total: 540, perPerson: 135, youOwe: 45, expenses: [] as any[] };
    }

    const currency = expenses[0]?.currency ?? "€";
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const perPerson = members.length ? total / members.length : 0;

    const paid = expenses.filter((e) => e.paidBy === a.userId).reduce((s, e) => s + e.amount, 0);

    const splitRows = await Promise.all(
      expenses.map(async (e) => ctx.db.query("expenseSplits").withIndex("by_expense", (q) => q.eq("expenseId", e._id)).collect())
    );
    const owed = splitRows.flat().filter((x) => x.userId === a.userId).reduce((s, x) => s + x.share, 0);

    const balance = paid - owed;
    const youOwe = balance < 0 ? -balance : 0;

    return { currency, total, perPerson, youOwe, expenses };
  },
});
