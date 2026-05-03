USE work_tracker;

-- Default user (password: BCrypt hash — must match app.auth.password-hash in application.yml for sign-in)
INSERT INTO app_user (id, username, password_hash) VALUES
  (1, 'Jothilingam', '$2a$10$2nbTb883FmBxtgE9SD1rmettwvTa5.YsQicf/i1xNpjdVp9.DU07a')
ON DUPLICATE KEY UPDATE username = username;

-- Sample work entries (scoped to user id 1)
INSERT INTO work_entry (user_id, date, type, leave_type, leave_category, notes) VALUES
  (1, '2026-01-02', 'OFFICE', NULL, NULL, 'Back from holiday'),
  (1, '2026-01-03', 'WFH', NULL, NULL, 'Home setup'),
  (1, '2026-01-06', 'LEAVE', 'Annual', 'EL', 'Long weekend'),
  (1, '2026-01-07', 'LEAVE', 'Annual', 'EL', NULL),
  (1, '2026-01-08', 'HOLIDAY', NULL, NULL, 'Public holiday'),
  (1, '2026-02-10', 'WFH', NULL, NULL, NULL),
  (1, '2026-02-14', 'OFFICE', NULL, NULL, 'Team day'),
  (1, '2026-03-05', 'LEAVE', 'Sick', 'SL', NULL);

INSERT INTO task (user_id, title, description, status) VALUES
  (1, 'Plan quarterly goals', 'Draft OKRs for Q1', 'TODO'),
  (1, 'Review calendar module', 'UX pass on modals', 'IN_PROGRESS'),
  (1, 'Ship dashboard charts', 'Pie + bar wired to API', 'DONE');
