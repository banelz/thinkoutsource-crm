-- ThinkOutsource BPO CRM - Database Schema
-- Run: mysql -u root thinkoutsource_crm < server/schema.sql

CREATE DATABASE IF NOT EXISTS thinkoutsource_crm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE thinkoutsource_crm;

-- Users table (both admins and agents)
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','agent') NOT NULL DEFAULT 'agent',
  department VARCHAR(100) DEFAULT 'General',
  phone VARCHAR(30),
  avatar_url VARCHAR(500),
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  company VARCHAR(150),
  email VARCHAR(150),
  phone VARCHAR(30),
  location VARCHAR(150),
  campaign VARCHAR(100),
  status ENUM('new','contacted','qualified','proposal','converted','lost','follow-up') NOT NULL DEFAULT 'new',
  priority ENUM('high','medium','low') NOT NULL DEFAULT 'medium',
  score INT DEFAULT 50,
  value VARCHAR(30),
  assigned_to INT UNSIGNED,
  created_by INT UNSIGNED,
  payment_plan INT DEFAULT NULL,
  payments_made INT DEFAULT 0,
  next_debit_date DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Notes table
CREATE TABLE IF NOT EXISTS notes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lead_id INT UNSIGNED NOT NULL,
  author_id INT UNSIGNED NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Call logs table
CREATE TABLE IF NOT EXISTS call_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lead_id INT UNSIGNED NOT NULL,
  agent_id INT UNSIGNED NOT NULL,
  duration_secs INT DEFAULT 0,
  outcome ENUM('answered','no-answer','voicemail','converted','follow-up','not-interested') NOT NULL DEFAULT 'answered',
  notes TEXT,
  called_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Agent monthly targets
CREATE TABLE IF NOT EXISTS agent_targets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  agent_id INT UNSIGNED NOT NULL,
  month CHAR(7) NOT NULL COMMENT 'YYYY-MM format',
  calls_target INT NOT NULL DEFAULT 200,
  conversions_target INT NOT NULL DEFAULT 20,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_agent_month (agent_id, month),
  FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_leads_assigned ON leads(assigned_to);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_call_logs_agent ON call_logs(agent_id);
CREATE INDEX idx_call_logs_lead ON call_logs(lead_id);
CREATE INDEX idx_call_logs_called_at ON call_logs(called_at);

-- Campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Campaign Agents mapping
CREATE TABLE IF NOT EXISTS campaign_agents (
  campaign_id INT UNSIGNED NOT NULL,
  agent_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (campaign_id, agent_id),
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Admin requests table
CREATE TABLE IF NOT EXISTS admin_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  reason TEXT,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
