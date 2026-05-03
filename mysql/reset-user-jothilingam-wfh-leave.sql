-- Reset WFH and LEAVE counts to 0 for user Jothilingam (case-insensitive username).
-- Removes only work_entry rows with type WFH or LEAVE; OFFICE / HOLIDAY rows are kept.
-- Dashboard leave “consumed” is derived from LEAVE entries — after this run, all categories show full availability.

USE work_tracker;

-- Prefers PRIMARY KEY (id) in the outer DELETE so MySQL Workbench Safe Updates (Error 1175) accepts it.
DELETE FROM work_entry
WHERE id IN (
  SELECT wid FROM (
    SELECT we.id AS wid
    FROM work_entry we
    INNER JOIN app_user u ON we.user_id = u.id
    WHERE LOWER(u.username) = 'jothilingam'
      AND we.type IN ('WFH', 'LEAVE')
  ) AS t
);

-- If your client still blocks deletes, run before this script:
--   SET SESSION sql_safe_updates = 0;
