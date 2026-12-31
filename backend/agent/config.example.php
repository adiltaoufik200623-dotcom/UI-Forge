<?php
// Copy to backend/agent/config.local.php, or use configure-studio.command.
// Only use a separate, unbilled Free Tier project. Paid services are disabled.
return [
 'GEMINI_API_KEY'=>'','GEMINI_MODEL'=>'gemini-3.1-flash-lite',
 'EMBEDDING_MODEL'=>'paraphrase-multilingual-MiniLM-L12-v2-int8',
 'AI_ENABLED'=>false,'AI_FREE_TIER_CONFIRMED'=>false,'AI_BUDGET_MAD'=>0,
 'AI_MAX_OUTPUT_TOKENS'=>6144,'AI_REQUEST_TIMEOUT'=>75,'AI_DAILY_LIMIT'=>100,
 'AI_MAX_FILES'=>4,
];
