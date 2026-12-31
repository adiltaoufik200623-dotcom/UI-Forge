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
