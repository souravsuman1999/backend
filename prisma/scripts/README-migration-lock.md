# Fix: Migration advisory lock timeout (P1002)

If you see:

```
Error: P1002 - The database server was reached but timed out.
Context: Timed out trying to acquire a postgres advisory lock (SELECT pg_advisory_lock(72707369)). Elapsed: 10000ms.
```

## Steps

### 1. Release the lock (Supabase)

1. Open **Supabase Dashboard** → your project → **SQL Editor**.
2. Run the script **`release-migration-lock.sql`** in this folder (copy its contents into the editor and run).
3. If no rows are returned, run this instead to terminate all idle connections to your database:
   ```sql
   SELECT pg_terminate_backend(pid)
   FROM pg_stat_activity
   WHERE datname = current_database()
     AND state = 'idle'
     AND pid <> pg_backend_pid();
   ```

### 2. Wake Supabase (if project was paused)

On the free tier, Supabase can pause after inactivity. Open the project in the dashboard or run any query so the database is active, then retry migrations.

### 3. Retry migration

```bash
cd backend
npx prisma migrate deploy
```

### 4. Optional: longer connection timeout

If the DB is slow to respond, add a connection timeout to `DATABASE_URL` in `.env`:

```
DATABASE_URL="postgresql://...?connect_timeout=30"
```

Then run `prisma migrate deploy` again.
