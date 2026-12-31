CREATE TABLE IF NOT EXISTS mobile_catalog (
 id VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 kind ENUM('template','component') NOT NULL,
 title VARCHAR(128) NOT NULL,
 category VARCHAR(128) NOT NULL,
 premium BOOLEAN NOT NULL,
 visible BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS mobile_library (
 user_id BIGINT UNSIGNED NOT NULL,
 item VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 folder VARCHAR(30) NOT NULL,
 style_json JSON NULL,
 PRIMARY KEY(user_id,item,folder),
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY(item) REFERENCES mobile_catalog(id),
 CHECK ((folder='Desktop') = (style_json IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS mobile_codes (
 digest CHAR(64) PRIMARY KEY,
 device CHAR(64) NOT NULL,
 provider ENUM('google','github') NOT NULL,
 user_id BIGINT UNSIGNED NULL,
 expires_at DATETIME NOT NULL,
 INDEX(expires_at),
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;
