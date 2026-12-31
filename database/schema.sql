-- UI Forge · MySQL 8.0 · Installation additive, sans données personnelles.
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS ui_forge CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;
USE ui_forge;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NULL,
    provider VARCHAR(12) NOT NULL,
    provider_key CHAR(64) NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS auth_limits (
    bucket CHAR(64) PRIMARY KEY,
    attempts INT UNSIGNED NOT NULL,
    expires BIGINT UNSIGNED NOT NULL,
    INDEX idx_limits_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS favorites (
    user_id BIGINT UNSIGNED NOT NULL,
    item_id VARCHAR(96) NOT NULL,
    PRIMARY KEY (user_id, item_id),
    CONSTRAINT fk_favorite_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS categories (
    name VARCHAR(100) PRIMARY KEY
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS templates (
    id VARCHAR(96) PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    category VARCHAR(100) NOT NULL,
    summary TEXT NOT NULL,
    format ENUM('2d','3d') NOT NULL,
    studio BOOLEAN NOT NULL DEFAULT FALSE,
    premium BOOLEAN NOT NULL DEFAULT FALSE,
    source_path VARCHAR(255) NOT NULL,
    cover_path VARCHAR(255) NOT NULL,
    metadata JSON NOT NULL,
    CONSTRAINT fk_template_category FOREIGN KEY (category) REFERENCES categories(name) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS components (
    id VARCHAR(96) PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    category VARCHAR(100) NOT NULL,
    summary TEXT NULL,
    batch TINYINT UNSIGNED NULL,
    source_path VARCHAR(255) NOT NULL,
    cover_path VARCHAR(255) NULL,
    metadata JSON NOT NULL,
    CONSTRAINT fk_component_category FOREIGN KEY (category) REFERENCES categories(name) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

USE ui_forge;
CREATE TABLE IF NOT EXISTS oauth_accounts (
 provider VARCHAR(12) NOT NULL, subject_hash CHAR(64) PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, avatar VARCHAR(1024), linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(user_id,provider), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
INSERT INTO oauth_accounts(provider,subject_hash,user_id)
 SELECT provider,provider_key,id FROM users WHERE provider_key IS NOT NULL
 ON DUPLICATE KEY UPDATE subject_hash=subject_hash;
CREATE TABLE IF NOT EXISTS plans (
 code VARCHAR(16) PRIMARY KEY, amount DECIMAL(10,2) NOT NULL, currency CHAR(3) NOT NULL, days_valid INT UNSIGNED
) ENGINE=InnoDB;
INSERT INTO plans VALUES ('free',0,'MAD',NULL),('premium',200,'MAD',30) ON DUPLICATE KEY UPDATE code=code;
CREATE TABLE IF NOT EXISTS payments (
 id CHAR(32) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, plan VARCHAR(16) NOT NULL,
 mode ENUM('sandbox','live') NOT NULL, method ENUM('card','paypal') NOT NULL,
 amount DECIMAL(10,2) NOT NULL, currency CHAR(3) NOT NULL, merchant VARCHAR(80) NOT NULL,
 order_ref VARCHAR(80) UNIQUE, capture_ref VARCHAR(80) UNIQUE, status VARCHAR(24) NOT NULL DEFAULT 'pending',
 item_id VARCHAR(96), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, paid_at DATETIME,
 INDEX(user_id,created_at), FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(plan) REFERENCES plans(code)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS subscriptions (
 payment_id CHAR(32) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 starts_at DATETIME NOT NULL, expires_at DATETIME NOT NULL, auto_renew BOOLEAN DEFAULT FALSE,
 status VARCHAR(20) NOT NULL DEFAULT 'active', INDEX(user_id,expires_at),
 FOREIGN KEY(payment_id) REFERENCES payments(id), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS payment_events (
 event_id VARCHAR(128) PRIMARY KEY, payment_id CHAR(32) NOT NULL, kind VARCHAR(80) NOT NULL,
 received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(payment_id) REFERENCES payments(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS invoices (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, payment_id CHAR(32) UNIQUE NOT NULL,
 issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(payment_id) REFERENCES payments(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS downloads (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, item_id VARCHAR(96) NOT NULL,
 requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(user_id,requested_at), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
SET @ddl=IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='ui_forge' AND table_name='components' AND column_name='premium'),'SELECT 1','ALTER TABLE components ADD premium BOOLEAN NOT NULL DEFAULT FALSE');
PREPARE upgrade_components FROM @ddl;
EXECUTE upgrade_components;
DEALLOCATE PREPARE upgrade_components;

CREATE TABLE IF NOT EXISTS profiles (
 user_id BIGINT UNSIGNED PRIMARY KEY, verified_at DATETIME, last_login DATETIME, avatar MEDIUMBLOB,
 state ENUM('active','suspended','deleted') DEFAULT 'active', gift_until DATETIME,
 FOREIGN KEY(user_id) REFERENCES users(id), INDEX(state,last_login)
) ENGINE=InnoDB;
INSERT INTO profiles(user_id,verified_at) SELECT id,created_at FROM users WHERE provider<>'email' ON DUPLICATE KEY UPDATE user_id=profiles.user_id;
CREATE TABLE IF NOT EXISTS roles (
 role_name ENUM('owner') PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 last_step BIGINT NOT NULL DEFAULT 0, recovery JSON NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS sessions (
 id CHAR(64) PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL, device VARCHAR(160), last_seen DATETIME NOT NULL,
 expires_at DATETIME NOT NULL, remember_hash CHAR(64) UNIQUE, remember_until DATETIME, INDEX(user_id,last_seen), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS account_tokens (
 digest CHAR(64) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, purpose ENUM('verify','reset'), expires_at DATETIME NOT NULL,
 UNIQUE(user_id,purpose),FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS notifications (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL, message VARCHAR(500) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, seen BOOLEAN DEFAULT 0, event_key VARCHAR(160) UNIQUE,
 INDEX(user_id,seen,id), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS admin_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, actor BIGINT UNSIGNED NOT NULL, action VARCHAR(64), target VARCHAR(100),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(actor) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS contact_messages (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80), email VARCHAR(254), body TEXT,
 state ENUM('unread','read','resolved','archived') DEFAULT 'unread', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(state,id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS settings (code VARCHAR(50) PRIMARY KEY, content JSON NOT NULL) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS category_options (
 category VARCHAR(100) PRIMARY KEY, position INT DEFAULT 0, archived BOOLEAN DEFAULT 0,
 FOREIGN KEY(category) REFERENCES categories(name) ON UPDATE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS resource_files (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,item_id VARCHAR(96) NOT NULL, revision INT UNSIGNED NOT NULL,
 data JSON NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(item_id,revision)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS coupons (
 code VARCHAR(32) PRIMARY KEY, kind ENUM('percent','fixed') NOT NULL, amount DECIMAL(8,2) NOT NULL,
 starts_at DATETIME NOT NULL, ends_at DATETIME NOT NULL, max_uses INT UNSIGNED NOT NULL, per_user INT UNSIGNED NOT NULL,
 enabled BOOLEAN DEFAULT 1, CHECK (ends_at>starts_at AND amount>0 AND max_uses>0 AND per_user>0)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS coupon_redemptions (
 payment_id CHAR(32) PRIMARY KEY, code VARCHAR(32) NOT NULL, user_id BIGINT UNSIGNED NOT NULL,
 FOREIGN KEY(payment_id) REFERENCES payments(id), FOREIGN KEY(code) REFERENCES coupons(code),
 FOREIGN KEY(user_id) REFERENCES users(id), INDEX(code,user_id)
) ENGINE=InnoDB;
