import { mutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Migration: Copy data from 'user' table to 'users' table
 * This is a one-time migration to fix the table name mismatch.
 * Run this once via the Convex dashboard or CLI after ensuring all code uses 'users'.
 */
export const migrateUserToUsers = mutation({
  args: {},
  returns: v.object({
    migrated: v.number(),
    errors: v.array(v.string()),
  }),
  handler: async (ctx) => {
    const errors: string[] = [];
    let migrated = 0;

    try {
      // Query the old 'user' table (now temporarily in schema for migration)
      const oldUsers = await ctx.db.query("user").collect();

      if (!oldUsers || oldUsers.length === 0) {
        return {
          migrated: 0,
          errors: ["No data found in 'user' table. Migration may have already been completed."],
        };
      }

      for (const oldUser of oldUsers) {
        try {
          // Check if user already exists in 'users' table by clerkId
          const existingUser = await ctx.db
            .query("users")
            .withIndex("by_clerk", (q) => q.eq("clerkId", oldUser.clerkId || ""))
            .first();

          if (existingUser) {
            errors.push(`User with clerkId ${oldUser.clerkId} already exists in 'users' table. Skipping.`);
            continue;
          }

          // Insert into 'users' table
          await ctx.db.insert("users", {
            clerkId: oldUser.clerkId || "",
            email: oldUser.email || "",
            name: oldUser.name,
            avatarUrl: oldUser.avatarUrl,
            subscription: oldUser.subscription || "free",
            createdAt: oldUser.createdAt || oldUser._creationTime || Date.now(),
            updatedAt: oldUser.updatedAt || Date.now(),
          });

          migrated++;
        } catch (error) {
          errors.push(`Failed to migrate user ${oldUser._id}: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
      }

      return {
        migrated,
        errors,
      };
    } catch (error) {
      return {
        migrated: 0,
        errors: [
          `Failed to query 'user' table: ${error instanceof Error ? error.message : "Unknown error"}. ` +
          "This might mean the table doesn't exist or has already been migrated.",
        ],
      };
    }
  },
});

