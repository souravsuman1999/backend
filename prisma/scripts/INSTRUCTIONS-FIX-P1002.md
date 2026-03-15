# Fix P1002 advisory lock timeout (Supabase)

When `prisma migrate deploy` times out with "advisory lock", apply migrations manually and then tell Prisma they're applied.

## Step 1: Run SQL in Supabase

1. Open **Supabase Dashboard** → your project → **SQL Editor**.
2. Open the file **`apply-pending-migrations-manually.sql`** in this folder.
3. Copy its **entire contents** and paste into the SQL Editor.
4. Click **Run**. You should see "Success. No rows returned."

## Step 2: Mark migrations as applied (terminal)

From the **backend** folder run:

```bash
cd backend

# Mark pending migration as already applied
npx prisma migrate resolve --applied 20260315100000_add_profile_evaluations
```

## Step 3: Verify

```bash
npx prisma migrate status
```

You should see: "Database schema is up to date."

Then start your backend: `npm run dev`
