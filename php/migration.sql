-- Run this on Hostland MySQL via phpMyAdmin or SSH
-- Step 1: Add phone verification columns to masters table
ALTER TABLE masters
  ADD COLUMN phone_verified TINYINT(1) NOT NULL DEFAULT 0 AFTER phone,
  ADD COLUMN phone_verified_at DATETIME NULL AFTER phone_verified;

-- Step 2: Create phone verifications tracking table
CREATE TABLE phone_verifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  master_id VARCHAR(36) NULL,
  phone VARCHAR(20) NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  sent_count INT NOT NULL DEFAULT 1,
  last_sent_at DATETIME NOT NULL,
  ip_address VARCHAR(45),
  verified_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_phone (phone),
  INDEX idx_master_id (master_id),
  INDEX idx_ip (ip_address),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
