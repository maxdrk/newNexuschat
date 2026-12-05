CREATE USER IF NOT EXISTS 'nexusWrite'@'%' IDENTIFIED BY 'change-moi';
CREATE USER IF NOT EXISTS 'neuxsRead'@'%' IDENTIFIED BY 'change-moi-aussi';

GRANT SELECT, INSERT, UPDATE, DELETE
    ON nexuschat.* TO 'nexusWrite'@'%';

GRANT SELECT
    ON nexuschat.* TO 'nexusRead'@'%';

FLUSH PRIVILEGES;