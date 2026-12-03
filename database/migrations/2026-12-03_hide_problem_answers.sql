-- Run once in the Supabase SQL editor (Dashboard > SQL Editor > New query).
-- Before this, anyone with the public anon key (it ships in the frontend) could
-- read every practice problem's solution and expected output straight from the
-- REST API. The backend uses the service key, so the site keeps working.
DROP POLICY IF EXISTS "Public read practice problems" ON practice_problems;
