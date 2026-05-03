-- Personal Work Tracker — MySQL schema (reference / manual install)
-- Database: work_tracker

CREATE DATABASE IF NOT EXISTS work_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE work_tracker;

CREATE TABLE IF NOT EXISTS app_user (
    id BIGINT NOT NULL AUTO_INCREMENT,
    username VARCHAR(128) NOT NULL,
    password_hash VARCHAR(80) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_app_user_username (username)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS work_entry (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NULL,
    date DATE NOT NULL,
    type VARCHAR(32) NOT NULL,
    leave_type VARCHAR(128) NULL,
    leave_category VARCHAR(16) NULL,
    notes VARCHAR(2000) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_work_entry_user_date (user_id, date),
    CONSTRAINT fk_work_entry_user FOREIGN KEY (user_id) REFERENCES app_user (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS task (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NULL,
    title VARCHAR(512) NOT NULL,
    description VARCHAR(4000) NULL,
    status VARCHAR(32) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_task_user FOREIGN KEY (user_id) REFERENCES app_user (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS holiday (
    id BIGINT NOT NULL AUTO_INCREMENT,
    holiday_date DATE NOT NULL,
    name VARCHAR(256) NOT NULL,
    type VARCHAR(32) NOT NULL,
    flexibility VARCHAR(32) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_holiday_date (holiday_date)
) ENGINE=InnoDB;

INSERT IGNORE INTO holiday (holiday_date, name, type, flexibility) VALUES
    ('2026-01-01', 'New Year', 'NATIONAL', 'MANDATORY'),
    ('2026-01-15', 'Pongal', 'FESTIVAL', 'MANDATORY'),
    ('2026-01-26', 'Republic Day', 'NATIONAL', 'MANDATORY'),
    ('2026-04-14', 'Tamil New Year', 'FESTIVAL', 'MANDATORY'),
    ('2026-05-01', 'Labour Day', 'NATIONAL', 'MANDATORY'),
    ('2026-05-28', 'Bakri Eid', 'FESTIVAL', 'MANDATORY'),
    ('2026-09-14', 'Ganpati/Vinayagar Poojai', 'FESTIVAL', 'MANDATORY'),
    ('2026-10-02', 'Gandhi Jayanti', 'NATIONAL', 'MANDATORY'),
    ('2026-10-20', 'Vijayadashmi/Dushera', 'FESTIVAL', 'MANDATORY'),
    ('2026-12-25', 'Christmas', 'FESTIVAL', 'MANDATORY');
