-- MIRA Database Schema
-- Run this once to create the database and table.
-- SQLAlchemy (app.py) will also auto-create the table on first run,
-- but this file is useful for manual setup or CI/CD pipelines.

CREATE DATABASE IF NOT EXISTS mira_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mira_db;

CREATE TABLE IF NOT EXISTS patients (
  id           INT            NOT NULL AUTO_INCREMENT,
  full_name    VARCHAR(150)   NOT NULL,
  date_of_birth DATE          NOT NULL,
  email        VARCHAR(255)   NOT NULL,
  glucose      DOUBLE         NOT NULL,
  haemoglobin  DOUBLE         NOT NULL,
  cholesterol  DOUBLE         NOT NULL,
  remarks      TEXT           NULL,
  created_at   DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
