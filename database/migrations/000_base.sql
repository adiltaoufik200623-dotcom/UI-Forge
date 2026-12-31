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
