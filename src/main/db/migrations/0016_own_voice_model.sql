-- Until now "Understanding requests" used the model picked for writing resumes. It has its own from here on, so whoever
-- relied on that keeps the model they had.
INSERT INTO `settings` (`key`, `value_json`)
SELECT 'model_voice', `value_json` FROM `settings` WHERE `key` = 'model_resume' AND `value_json` <> 'null'
ON CONFLICT (`key`) DO UPDATE SET `value_json` = excluded.`value_json` WHERE `settings`.`value_json` = 'null';
