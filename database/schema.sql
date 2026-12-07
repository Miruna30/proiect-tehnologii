-- Schema AutoJurnal, Etapele 10 și 11
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS autojurnal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE autojurnal;

DROP TABLE IF EXISTS interventii;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Partea mașinii la care se lucrează
CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE interventii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  efectuata BOOLEAN NOT NULL DEFAULT FALSE,
  tip ENUM('revizie', 'reparatie', 'diagnoza', 'inspectie') NOT NULL DEFAULT 'revizie',
  masina VARCHAR(60) NOT NULL,
  data DATE NOT NULL,
  km INT UNSIGNED NOT NULL,
  cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_interventii_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_interventii_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_interventii_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES
  ('Motor'), ('Frânare'), ('Suspensie'), ('Electrică'), ('Caroserie');

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Mihai Ionescu', 'mihai@autojurnal.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
  (2, 'Elena Dobre', 'elena@autojurnal.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC');

-- Mașini și intervenții diferite pentru fiecare utilizator, ca separarea datelor să se vadă
INSERT INTO interventii (user_id, categorie_id, titlu, efectuata, tip, masina, data, km, cost) VALUES
  (1, 1, 'Schimb ulei și filtre', FALSE, 'revizie', 'VW Golf 7 · B 77 MRP', '2026-12-05', 152000, 650),
  (1, 2, 'Înlocuire plăcuțe frână față', TRUE, 'reparatie', 'VW Golf 7 · B 77 MRP', '2026-10-14', 149800, 420),
  (1, NULL, 'Inspecție tehnică periodică (ITP)', FALSE, 'inspectie', 'Dacia Logan · IF 12 ABC', '2027-01-20', 98000, 180),
  (1, 1, 'Diagnoză martor motor aprins', TRUE, 'diagnoza', 'Dacia Logan · IF 12 ABC', '2026-09-02', 96500, 150),
  (1, 1, 'Schimb kit distribuție', FALSE, 'reparatie', 'Dacia Logan · IF 12 ABC', '2027-03-10', 100000, 1800),
  (1, 1, 'Revizie anuală', TRUE, 'revizie', 'VW Golf 7 · B 77 MRP', '2026-03-18', 140200, 900),
  (2, 4, 'Înlocuire baterie', TRUE, 'reparatie', 'Toyota Yaris · B 210 YRS', '2026-01-25', 61300, 540),
  (2, 1, 'Revizie 60.000 km', TRUE, 'revizie', 'Toyota Yaris · B 210 YRS', '2025-11-10', 60100, 780),
  (2, 3, 'Schimb anvelope de iarnă', FALSE, 'revizie', 'Toyota Yaris · B 210 YRS', '2026-12-15', 62400, 120);
