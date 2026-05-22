-- Создаём базу данных
CREATE DATABASE airline_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Создаём пользователя
CREATE USER 'airline_user'@'localhost' IDENTIFIED BY 'airline_password';

-- Даём права пользователю
GRANT ALL PRIVILEGES ON airline_db.* TO 'airline_user'@'localhost';

-- Применяем изменения
FLUSH PRIVILEGES;

-- Проверяем
SHOW DATABASES;

 -- все таблицы
USE airline_db;
SHOW TABLES;

-- обновить таблицу с пользователями
SELECT * FROM api_profile;

-- Сгенерировать карты для существующих пользователей
UPDATE api_profile SET card_number = CONCAT('4', LPAD(FLOOR(RAND() * 999999999999999), 15, '0')) WHERE card_number IS NULL;

SET SQL_SAFE_UPDATES = 0;
UPDATE api_profile 
SET username = (SELECT username FROM auth_user WHERE auth_user.id = api_profile.user_id)
WHERE username IS NULL OR username = '';

UPDATE api_profile p
JOIN auth_user u ON u.id = p.user_id
SET p.email = u.email
WHERE p.email IS NULL OR p.email = '';

UPDATE api_tour SET category = 'city' WHERE category IS NULL;

-- все туры
USE airline_db;
SELECT * FROM api_tour;

-- пароль хэш
USE airline_db;
SELECT id, username, password FROM auth_user;

-- таблица рейсов
USE airline_db;
SELECT * FROM api_flightdjango_admin_log

USE airline_db;
SELECT id, username, email, is_staff, is_active FROM auth_user WHERE username = 'support';

USE airline_db;
SELECT * FROM api_supportmessage;

USE airline_db;
SELECT * FROM api_booking WHERE id = 1;
SELECT * FROM api_booking WHERE user_id = 2;



