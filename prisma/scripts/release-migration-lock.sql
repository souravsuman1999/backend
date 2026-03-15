-- Run this in Supabase SQL Editor if "advisory lock" timeout (P1002) happens.
-- Prisma uses advisory lock ID 72707369. Idle connections holding it block new migrations.

-- Option 1: Terminate only connections holding Prisma's advisory lock
SELECT pg_terminate_backend(psa.pid) AS terminated
FROM pg_locks AS pl
INNER JOIN pg_stat_activity AS psa ON psa.pid = pl.pid
WHERE psa.state = 'idle'
  AND pl.locktype = 'advisory'
  AND pl.objid = 72707369;

-- Option 2 (if Option 1 returns no rows): Terminate all idle connections to this DB
-- Uncomment the next line and run it, then retry: npx prisma migrate deploy
-- SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = current_database() AND state = 'idle' AND pid <> pg_backend_pid();
