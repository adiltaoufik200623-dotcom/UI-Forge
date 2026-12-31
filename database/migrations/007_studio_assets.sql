CREATE TABLE IF NOT EXISTS ai_assets (
 id CHAR(32) PRIMARY KEY, project CHAR(32) NOT NULL, revision INT UNSIGNED NOT NULL,
 name VARCHAR(96) NOT NULL, bytes INT UNSIGNED NOT NULL,
 UNIQUE(project,revision,name), FOREIGN KEY(project,revision) REFERENCES ai_versions(project,revision) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
