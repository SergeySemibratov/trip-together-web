import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Trip Together schema (guest user demo). Designed to support realtime.
export default defineSchema({
  profiles: defineTable({
    userId: v.string(),
    name: v.string(),
    createdAt: v.number(),
  }).index("by_userId", ["userId"]),

  trips: defineTable({
    name: v.string(),
    destination: v.string(),
    startDate: v.string(), // YYYY-MM-DD
    endDate: v.string(),
    currency: v.string(),
    createdBy: v.string(),
    createdAt: v.number(),
  }).index("by_createdBy", ["createdBy"]),

  members: defineTable({
    tripId: v.id("trips"),
    userId: v.string(),
    role: v.string(), // organizer | member
    joinedAt: v.number(),
  })
    .index("by_trip_user", ["tripId", "userId"])
    .index("by_trip", ["tripId"]),

  invites: defineTable({
    tripId: v.id("trips"),
    code: v.string(),
    expiresAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_trip_createdAt", ["tripId", "createdAt"]),

  activities: defineTable({
    tripId: v.id("trips"),
    title: v.string(),
    startsAt: v.number(),
    location: v.optional(v.string()),
    status: v.string(), // pending | confirmed | canceled
    createdBy: v.string(),
    createdAt: v.number(),
  }).index("by_trip_startsAt", ["tripId", "startsAt"]),

  activityConfirmations: defineTable({
    activityId: v.id("activities"),
    userId: v.string(),
    createdAt: v.number(),
  })
    .index("by_activity_user", ["activityId", "userId"])
    .index("by_activity", ["activityId"]),

  liveStatus: defineTable({
    tripId: v.id("trips"),
    userId: v.string(),
    status: v.string(), // ready | wait | break
    updatedAt: v.number(),
  })
    .index("by_trip_user", ["tripId", "userId"])
    .index("by_trip", ["tripId"]),

  // Quick poll (Yes/No)
  polls: defineTable({
    tripId: v.id("trips"),
    type: v.string(), // quick | activity
    question: v.string(),
    endsAt: v.optional(v.number()),
    createdBy: v.string(),
    createdAt: v.number(),
  }).index("by_trip_createdAt", ["tripId", "createdAt"]),

  pollOptions: defineTable({
    pollId: v.id("polls"),
    label: v.string(),
  }).index("by_poll", ["pollId"]),

  pollVotes: defineTable({
    pollId: v.id("polls"),
    userId: v.string(),
    optionId: v.id("pollOptions"),
    createdAt: v.number(),
  })
    .index("by_poll_user", ["pollId", "userId"])
    .index("by_poll", ["pollId"]),

  // Activity poll (tomorrow activity)
  activityPolls: defineTable({
    tripId: v.id("trips"),
    question: v.string(),
    createdAt: v.number(),
  }).index("by_trip", ["tripId"]),

  activityPollOptions: defineTable({
    pollId: v.id("activityPolls"),
    label: v.string(),
  }).index("by_poll", ["pollId"]),

  activityPollVotes: defineTable({
    pollId: v.id("activityPolls"),
    userId: v.string(),
    optionId: v.id("activityPollOptions"),
    createdAt: v.number(),
  }).index("by_poll_user", ["pollId", "userId"]).index("by_poll", ["pollId"]),

  expenses: defineTable({
    tripId: v.id("trips"),
    title: v.string(),
    amount: v.number(),
    currency: v.string(),
    paidBy: v.string(),
    createdAt: v.number(),
  }).index("by_trip_createdAt", ["tripId", "createdAt"]),

  expenseSplits: defineTable({
    expenseId: v.id("expenses"),
    userId: v.string(),
    share: v.number(),
  }).index("by_expense", ["expenseId"]),
});
