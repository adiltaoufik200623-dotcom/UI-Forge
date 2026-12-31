CREATE TABLE IF NOT EXISTS ml_search (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
 platform ENUM('web','mobile') NOT NULL,
 category VARCHAR(16) NOT NULL, scores JSON NOT NULL,
 latency_ms DECIMAL(10,3) NOT NULL, version VARCHAR(32) NOT NULL,
 empty_result BOOLEAN NOT NULL, selected VARCHAR(16), selected_item VARCHAR(96), helpful BOOLEAN,
 INDEX(created_at,platform), INDEX(category,created_at)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS ml_mapping (
 platform ENUM('web','mobile') NOT NULL, item VARCHAR(96) NOT NULL,
 category ENUM('bouton','carte','formulaire','modale','navigation','tableau') NOT NULL,
 enabled BOOLEAN NOT NULL DEFAULT TRUE,
 PRIMARY KEY(platform,item), INDEX(platform,category,enabled)
) ENGINE=InnoDB;
