ALTER TABLE ai_usage ADD COLUMN access_tier ENUM('free','premium','owner') NOT NULL DEFAULT 'free', ADD INDEX agent_consumption(user_id,access_tier,status);
