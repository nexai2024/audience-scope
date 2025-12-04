# Database Migration: user → users

## Problem
The database has data in a `user` (singular) table, but the schema and all code use `users` (plural). This causes the application to not find any user data.

## Solution
A migration script has been created to copy data from the `user` table to the `users` table.

## Steps to Migrate

### 1. Verify the Migration Script
The migration function is located at: `convex/functions/migrations.ts`
- Function name: `migrateUserToUsers`

### 2. Run the Migration

**Option A: Using Convex Dashboard**
1. Open your Convex dashboard: https://dashboard.convex.dev
2. Go to the Functions tab
3. Find `migrations.migrateUserToUsers`
4. Click "Run" or "Execute"
5. Check the results - it will show how many users were migrated and any errors

**Option B: Using Convex CLI**
```bash
npx convex run functions/migrations:migrateUserToUsers
```

### 3. Verify Migration Success
After running the migration:
- Check that data now exists in the `users` table in your Convex dashboard
- Verify that the application can now find users
- Check the migration results for any errors (it will report duplicate users or other issues)

### 4. Clean Up (After Migration is Complete)
Once you've verified the migration worked:

1. **Remove the temporary `user` table from schema:**
   - Open `convex/schema.ts`
   - Remove the temporary `user` table definition (lines with the comment "Temporary: Old table name")
   - Keep only the `users` table

2. **Delete old `user` table data (Optional):**
   - You can delete the old `user` table entries from the Convex dashboard once you've confirmed all data is in `users`
   - Or leave it for safety and delete it later

3. **Delete migration file (Optional):**
   - After migration is complete and verified, you can delete `convex/functions/migrations.ts`

## Notes
- The migration checks for existing users by `clerkId` to avoid duplicates
- If a user already exists in `users`, it will skip that record and report it as an error
- All users are copied with their full data structure
- Default values are applied for missing fields (e.g., `subscription: "free"`)


