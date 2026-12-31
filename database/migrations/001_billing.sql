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
