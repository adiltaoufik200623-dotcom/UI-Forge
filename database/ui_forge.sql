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

USE ui_forge;
CREATE TABLE IF NOT EXISTS oauth_accounts (
 provider VARCHAR(12) NOT NULL, subject_hash CHAR(64) PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL, avatar VARCHAR(1024), linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(user_id,provider), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
INSERT INTO oauth_accounts(provider,subject_hash,user_id)
 SELECT provider,provider_key,id FROM users WHERE provider_key IS NOT NULL
 ON DUPLICATE KEY UPDATE subject_hash=subject_hash;
CREATE TABLE IF NOT EXISTS plans (
 code VARCHAR(16) PRIMARY KEY, amount DECIMAL(10,2) NOT NULL, currency CHAR(3) NOT NULL, days_valid INT UNSIGNED
) ENGINE=InnoDB;
INSERT INTO plans VALUES ('free',0,'MAD',NULL),('premium',200,'MAD',30) ON DUPLICATE KEY UPDATE code=code;
CREATE TABLE IF NOT EXISTS payments (
 id CHAR(32) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, plan VARCHAR(16) NOT NULL,
 mode ENUM('sandbox','live') NOT NULL, method ENUM('card','paypal') NOT NULL,
 amount DECIMAL(10,2) NOT NULL, currency CHAR(3) NOT NULL, merchant VARCHAR(80) NOT NULL,
 order_ref VARCHAR(80) UNIQUE, capture_ref VARCHAR(80) UNIQUE, status VARCHAR(24) NOT NULL DEFAULT 'pending',
 item_id VARCHAR(96), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, paid_at DATETIME,
 INDEX(user_id,created_at), FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(plan) REFERENCES plans(code)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS subscriptions (
 payment_id CHAR(32) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
 starts_at DATETIME NOT NULL, expires_at DATETIME NOT NULL, auto_renew BOOLEAN DEFAULT FALSE,
 status VARCHAR(20) NOT NULL DEFAULT 'active', INDEX(user_id,expires_at),
 FOREIGN KEY(payment_id) REFERENCES payments(id), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS payment_events (
 event_id VARCHAR(128) PRIMARY KEY, payment_id CHAR(32) NOT NULL, kind VARCHAR(80) NOT NULL,
 received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(payment_id) REFERENCES payments(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS invoices (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, payment_id CHAR(32) UNIQUE NOT NULL,
 issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(payment_id) REFERENCES payments(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS downloads (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, item_id VARCHAR(96) NOT NULL,
 requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(user_id,requested_at), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
SET @ddl=IF(EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='ui_forge' AND table_name='components' AND column_name='premium'),'SELECT 1','ALTER TABLE components ADD premium BOOLEAN NOT NULL DEFAULT FALSE');
PREPARE upgrade_components FROM @ddl;
EXECUTE upgrade_components;
DEALLOCATE PREPARE upgrade_components;

CREATE TABLE IF NOT EXISTS profiles (
 user_id BIGINT UNSIGNED PRIMARY KEY, verified_at DATETIME, last_login DATETIME, avatar MEDIUMBLOB,
 state ENUM('active','suspended','deleted') DEFAULT 'active', gift_until DATETIME,
 FOREIGN KEY(user_id) REFERENCES users(id), INDEX(state,last_login)
) ENGINE=InnoDB;
INSERT INTO profiles(user_id,verified_at) SELECT id,created_at FROM users WHERE provider<>'email' ON DUPLICATE KEY UPDATE user_id=profiles.user_id;
CREATE TABLE IF NOT EXISTS roles (
 role_name ENUM('owner') PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 last_step BIGINT NOT NULL DEFAULT 0, recovery JSON NOT NULL, FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS sessions (
 id CHAR(64) PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL, device VARCHAR(160), last_seen DATETIME NOT NULL,
 expires_at DATETIME NOT NULL, remember_hash CHAR(64) UNIQUE, remember_until DATETIME, INDEX(user_id,last_seen), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS account_tokens (
 digest CHAR(64) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, purpose ENUM('verify','reset'), expires_at DATETIME NOT NULL,
 UNIQUE(user_id,purpose),FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS notifications (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL, message VARCHAR(500) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, seen BOOLEAN DEFAULT 0, event_key VARCHAR(160) UNIQUE,
 INDEX(user_id,seen,id), FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS admin_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, actor BIGINT UNSIGNED NOT NULL, action VARCHAR(64), target VARCHAR(100),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(actor) REFERENCES users(id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS contact_messages (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80), email VARCHAR(254), body TEXT,
 state ENUM('unread','read','resolved','archived') DEFAULT 'unread', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(state,id)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS settings (code VARCHAR(50) PRIMARY KEY, content JSON NOT NULL) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS category_options (
 category VARCHAR(100) PRIMARY KEY, position INT DEFAULT 0, archived BOOLEAN DEFAULT 0,
 FOREIGN KEY(category) REFERENCES categories(name) ON UPDATE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS resource_files (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,item_id VARCHAR(96) NOT NULL, revision INT UNSIGNED NOT NULL,
 data JSON NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(item_id,revision)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS coupons (
 code VARCHAR(32) PRIMARY KEY, kind ENUM('percent','fixed') NOT NULL, amount DECIMAL(8,2) NOT NULL,
 starts_at DATETIME NOT NULL, ends_at DATETIME NOT NULL, max_uses INT UNSIGNED NOT NULL, per_user INT UNSIGNED NOT NULL,
 enabled BOOLEAN DEFAULT 1, CHECK (ends_at>starts_at AND amount>0 AND max_uses>0 AND per_user>0)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS coupon_redemptions (
 payment_id CHAR(32) PRIMARY KEY, code VARCHAR(32) NOT NULL, user_id BIGINT UNSIGNED NOT NULL,
 FOREIGN KEY(payment_id) REFERENCES payments(id), FOREIGN KEY(code) REFERENCES coupons(code),
 FOREIGN KEY(user_id) REFERENCES users(id), INDEX(code,user_id)
) ENGINE=InnoDB;

SET @ui_previous_mode = @@SESSION.sql_mode;
SET SESSION sql_mode = 'STRICT_ALL_TABLES,NO_BACKSLASH_ESCAPES';
START TRANSACTION;

INSERT INTO categories (name) VALUES
('Agency'),
('Architecture'),
('Audio player'),
('Audio store'),
('Boutique hotel'),
('Business'),
('Buttons'),
('Cards'),
('Clean energy'),
('Coaching'),
('Coding course'),
('Coffee house'),
('Commerce'),
('Dashboards'),
('Design portfolio'),
('Digital florist'),
('E-commerce'),
('Editorial'),
('Education'),
('Energy'),
('Events'),
('Finance'),
('Footers'),
('Forms'),
('Fragrance shop'),
('Furniture'),
('Headers'),
('Healthcare'),
('Hospitality'),
('Japanese pavilion'),
('Keyboard configurator'),
('Lighting studio'),
('Media'),
('Music festival'),
('Navigation'),
('Nonprofit'),
('Page snippets'),
('Payment platform'),
('Photography studio'),
('Portfolio'),
('Productivity app'),
('Property finder'),
('Racing simulator'),
('Real estate'),
('Recipe journal'),
('Restaurant'),
('SaaS'),
('Science journal'),
('Space atlas'),
('Sports'),
('Surf supply'),
('Tools'),
('Travel'),
('Travel & stays'),
('Watch atelier'),
('Wellness')
ON DUPLICATE KEY UPDATE name=name;

INSERT INTO templates (id,name,category,summary,format,studio,premium,source_path,cover_path,metadata) VALUES
('3d-first-snow', 'First Snow', 'Japanese pavilion', 'Premium architecture study. Five views of a temple on water, with sound and snow.', '3d', 0, 1, 'Intro.jsx', 'stills/cover.webp', '{"number":"11"}'),
('3d-mono', 'Mono', 'Audio player', 'Spin vinyl records and play original synth loops at two speeds.', '3d', 0, 0, 'templates/mono/App.jsx', 'templates/mono/cover.webp', '{"number":"01"}'),
('3d-aube', 'Aube', 'Fragrance shop', 'Explore fragrances in 3D, pick a size and edit the shopping bag.', '3d', 0, 0, 'templates/aube/App.jsx', 'templates/aube/cover.webp', '{"number":"02"}'),
('3d-veloce', 'Veloce', 'Racing simulator', 'Change the livery, wheel speed and wing angle of a single-seater.', '3d', 0, 0, 'templates/veloce/App.jsx', 'templates/veloce/cover.webp', '{"number":"03"}'),
('3d-cabane', 'Cabane', 'Travel & stays', 'Explore an alpine retreat by season and estimate a stay.', '3d', 0, 0, 'templates/cabane/App.jsx', 'templates/cabane/cover.webp', '{"number":"04"}'),
('3d-shift', 'Shift', 'Keyboard configurator', 'Choose keycaps, lift the keys and export a build sheet.', '3d', 0, 0, 'templates/shift/App.jsx', 'templates/shift/cover.webp', '{"number":"05"}'),
('3d-flori', 'Flori', 'Digital florist', 'Build a bouquet and export a personalised postcard.', '3d', 0, 0, 'templates/flori/App.jsx', 'templates/flori/cover.webp', '{"number":"06"}'),
('3d-atlas', 'Kepler', 'Space atlas', 'Rotate three planets and compare orbital data.', '3d', 0, 0, 'templates/atlas/App.jsx', 'templates/atlas/cover.webp', '{"number":"07"}'),
('3d-akari', 'Orin', 'Lighting studio', 'Adjust the glow of three paper lanterns.', '3d', 0, 0, 'templates/akari/App.jsx', 'templates/akari/cover.webp', '{"number":"08"}'),
('3d-forma', 'Forma', 'Design portfolio', 'Explore three kinetic sculptures and change their rotation.', '3d', 0, 0, 'templates/forma/App.jsx', 'templates/forma/cover.webp', '{"number":"09"}'),
('3d-milo', 'Milo', 'Productivity app', 'Manage a local task list with a robot that reacts when you finish.', '3d', 0, 0, 'templates/milo/App.jsx', 'templates/milo/cover.webp', '{"number":"10"}'),
('3d-temps', 'Temps', 'Watch atelier', 'Choose a dial colour and case diameter on a running mechanical watch, then update the bag.', '3d', 1, 1, 'templates/temps/App.jsx', 'templates/temps/cover.webp', '{"number":"12","brief":"Relie le choix du cadran au matériau 3D et affiche l’heure locale sur les aiguilles. Propose deux tailles et un panier.","theme":"Porto","url":"https://themeforest.net/item/porto-responsive-wordpress-ecommerce-theme/9207399","preview":"https://preview.themeforest.net/item/porto-responsive-wordpress-ecommerce-theme/full_screen_preview/9207399","price":"$59","sales":"103.4K Sales"}'),
('3d-dune', 'Dune®', 'Surf supply', 'Configure a custom surfboard, compare lengths and build a multi-item bag.', '3d', 1, 1, 'templates/dune/App.jsx', 'templates/dune/cover.webp', '{"number":"13","brief":"Propose trois longueurs et trois finitions de planche de surf. Montre les ailerons au dos et recalcule le panier selon la taille.","theme":"Flatsome","url":"https://themeforest.net/item/flatsome-multipurpose-responsive-woocommerce-theme/5484319","preview":"https://preview.themeforest.net/item/flatsome-multipurpose-responsive-woocommerce-theme/full_screen_preview/5484319","price":"$59","sales":"271.8K Sales"}'),
('3d-arc', 'Arc Objects', 'Furniture', 'Style a lounge chair in three upholstery finishes and choose a walnut or ash frame.', '3d', 1, 1, 'templates/arc/App.jsx', 'templates/arc/cover.webp', '{"number":"14","brief":"Associe un sélecteur de tissu à deux essences de bois sur un fauteuil. Ajoute une fiche technique et un panier.","theme":"WoodMart","url":"https://themeforest.net/item/woodmart-woocommerce-wordpress-theme/20264492","preview":"https://preview.themeforest.net/item/woodmart-woocommerce-wordpress-theme/full_screen_preview/20264492","price":"$69","sales":"122.1K Sales"}'),
('3d-echo', 'Echo Lab', 'Audio store', 'Change a loudspeaker cabinet finish and switch between a single monitor and a stereo pair.', '3d', 1, 1, 'templates/echo/App.jsx', 'templates/echo/cover.webp', '{"number":"15","brief":"Affiche une enceinte ou une paire stéréo selon la variante choisie. Personnalise la finition et calcule le total.","theme":"XStore","url":"https://themeforest.net/item/xstore-responsive-woocommerce-theme/15780546","preview":"https://preview.themeforest.net/item/xstore-responsive-woocommerce-theme/full_screen_preview/15780546","price":"$59","sales":"55.7K Sales"}'),
('3d-moka', 'Moka Club', 'Coffee house', 'Create a coffee order by milk preference and cup size and calculate a local order total.', '3d', 1, 1, 'templates/moka/App.jsx', 'templates/moka/cover.webp', '{"number":"16","brief":"Associe la couleur du manchon au lait choisi et le prix à la taille du café. Permets de composer une commande.","theme":"Betheme","url":"https://themeforest.net/item/betheme-responsive-multipurpose-wordpress-theme/7758048","preview":"https://preview.themeforest.net/item/betheme-responsive-multipurpose-wordpress-theme/full_screen_preview/7758048","price":"$69","sales":"338.3K Sales"}'),
('3d-nova', 'Nova', 'Music festival', 'Change stage lighting and create a personal timetable for an electronic music festival.', '3d', 1, 1, 'templates/nova/App.jsx', 'templates/nova/cover.webp', '{"number":"17","brief":"Anime une sculpture de scène. Permets de modifier les lumières, sélectionner des concerts et filtrer le programme.","theme":"Salient","url":"https://themeforest.net/item/salient-responsive-multipurpose-theme/4363266","preview":"https://preview.themeforest.net/item/salient-responsive-multipurpose-theme/full_screen_preview/4363266","price":"$60","sales":"172.8K Sales"}'),
('3d-paloma', 'Paloma', 'Architecture', 'Explore three architectural studies with a material selector and an exploded axonometric view.', '3d', 1, 1, 'templates/paloma/App.jsx', 'templates/paloma/cover.webp', '{"number":"18","brief":"Présente trois études de matériaux avec une axonométrie manipulable. Ajoute un mode éclaté pour séparer les étages.","theme":"Bridge","url":"https://themeforest.net/item/bridge-creative-multipurpose-wordpress-theme/7315054","preview":"https://preview.themeforest.net/item/bridge-creative-multipurpose-wordpress-theme/full_screen_preview/7315054","price":"$69","sales":"225.1K Sales"}'),
('3d-bloc', 'Bloc', 'Property finder', 'Filter apartments by budget and rooms and light up the matching floor in 3D.', '3d', 1, 1, 'templates/bloc/App.jsx', 'templates/bloc/cover.webp', '{"number":"19","brief":"Filtre six logements par nombre de chambres et par loyer. Relie la sélection à un étage surligné dans la maquette.","theme":"Houzez","url":"https://themeforest.net/item/houzez-real-estate-wordpress-theme/15752549","preview":"https://preview.themeforest.net/item/houzez-real-estate-wordpress-theme/full_screen_preview/15752549","price":"$89","sales":"57.4K Sales"}'),
('3d-logic', 'Logic School', 'Coding course', 'Take a three-part React course and track correct answers with a 3D puzzle.', '3d', 1, 1, 'templates/logic/App.jsx', 'templates/logic/cover.webp', '{"number":"20","brief":"Propose trois questions sur React et colore une rangée du cube à chaque bonne réponse. Affiche un indice en cas de réussite.","theme":"Eduma","url":"https://themeforest.net/item/education-wordpress-theme-education-wp/14058034","preview":"https://preview.themeforest.net/item/education-wordpress-theme-education-wp/full_screen_preview/14058034","price":"$79","sales":"47.7K Sales"}'),
('3d-flux', 'FluxPay', 'Payment platform', 'Compare local and international payment fees on monthly volume and inspect the payment cards.', '3d', 1, 1, 'templates/flux/App.jsx', 'templates/flux/cover.webp', '{"number":"21","brief":"Compare les commissions de paiement locales et internationales. Calcule les frais et le montant net pour le volume sélectionné.","theme":"The7","url":"https://themeforest.net/item/the7-responsive-multipurpose-wordpress-theme/5556590","preview":"https://preview.themeforest.net/item/the7-responsive-multipurpose-wordpress-theme/full_screen_preview/5556590","price":"$69","sales":"337.7K Sales"}'),
('3d-volt', 'Ventis', 'Clean energy', 'Adjust wind speed and turbine count to estimate daily energy output on a model wind farm.', '3d', 1, 1, 'templates/volt/App.jsx', 'templates/volt/cover.webp', '{"number":"22","brief":"Fais varier le nombre et la vitesse des éoliennes. Affiche une estimation en MWh et explique les hypothèses de calcul.","theme":"Avada","url":"https://themeforest.net/item/avada-responsive-multipurpose-theme/2833226","preview":"https://preview.themeforest.net/item/avada-responsive-multipurpose-theme/full_screen_preview/2833226","price":"$69","sales":"1.079M Sales"}'),
('3d-riad', 'Dar Azur', 'Boutique hotel', 'Explore a palm courtyard and estimate a Marrakech stay from the suite, arrival date and length.', '3d', 1, 1, 'templates/riad/App.jsx', 'templates/riad/cover.webp', '{"number":"23","brief":"Crée une cour intérieure avec une ambiance jour et soir. Calcule le tarif du séjour et la date de départ sans envoyer de réservation.","theme":"Enfold","url":"https://themeforest.net/item/enfold-responsive-multipurpose-theme/4519990","preview":"https://preview.themeforest.net/item/enfold-responsive-multipurpose-theme/full_screen_preview/4519990","price":"$59","sales":"273.3K Sales"}'),
('3d-edit', 'The Orbit', 'Science journal', 'Navigate three short science articles and save them to a reading list.', '3d', 1, 1, 'templates/edit/App.jsx', 'templates/edit/cover.webp', '{"number":"24","brief":"Écris trois articles courts sur les satellites et propose une liste de lecture avec ajout et suppression.","theme":"Newspaper","url":"https://themeforest.net/item/newspaper/5489609","preview":"https://preview.themeforest.net/item/newspaper/full_screen_preview/5489609","price":"$59","sales":"158K Sales"}'),
('3d-frame', 'Focal', 'Photography studio', 'Explore three photo series through a vintage camera, filter the contact sheet and open a full-frame lightbox.', '3d', 1, 1, 'templates/frame/App.jsx', 'templates/frame/cover.webp', '{"number":"25","brief":"Construis un appareil photo vintage. Organise les six photographies en trois séries filtrables avec une visionneuse plein écran.","theme":"Uncode","url":"https://themeforest.net/item/uncode-creative-multiuse-wordpress-theme/13373220","preview":"https://preview.themeforest.net/item/uncode-creative-multiuse-wordpress-theme/full_screen_preview/13373220","price":"$59","sales":"139.6K Sales"}'),
('3d-zest', 'Zest', 'Recipe journal', 'Scale a pancake recipe to your table, tick off ingredients and follow the preparation steps.', '3d', 1, 1, 'templates/zest/App.jsx', 'templates/zest/cover.webp', '{"number":"26","brief":"Fais varier les quantités d’une recette selon le nombre de personnes. Ajoute une liste à cocher et des étapes de préparation.","theme":"Soledad","url":"https://themeforest.net/item/soledad-multiconcept-blogmagazine-wp-theme/12945398","preview":"https://preview.themeforest.net/item/soledad-multiconcept-blogmagazine-wp-theme/full_screen_preview/12945398","price":"$59","sales":"60.5K Sales"}'),
('web-loud', 'Loudly®', 'Agency', 'Identity, strategy and campaigns for brands that want to be remembered.', '2d', 0, 0, 'websites/loud/App.jsx', 'websites/covers/loud.webp', '{"number":"01","format":"burst","feature":"quote","photos":{"editor":"https://images.unsplash.com/photo-1531123897727-8f129e1688ce","working":"https://images.unsplash.com/photo-1552664730-d307ca884978","gallery":"https://images.unsplash.com/photo-1531058020387-3be344556be6"},"brief":"Sélectionner des services, additionner le devis et télécharger son détail."}'),
('web-relay', 'Relay HQ', 'SaaS', 'Give every client a shared view of milestones, decisions and progress. Start with a team of any size.', '2d', 0, 0, 'websites/relay/App.jsx', 'websites/covers/relay.webp', '{"number":"02","format":"panel","feature":"seats","photos":{"team":"https://images.unsplash.com/photo-1522071820081-009f0129c71c","office":"https://images.unsplash.com/photo-1521737711867-e3b97375f902","working":"https://images.unsplash.com/photo-1552664730-d307ca884978"},"brief":"Calculer le prix selon le nombre de membres, la formule et la facturation annuelle ou mensuelle."}'),
('web-olea', 'Olea Spa', 'Wellness', 'Unhurried treatments, warm oils and quiet rooms in the heart of the medina.', '2d', 0, 0, 'websites/olea/App.jsx', 'websites/covers/olea.webp', '{"number":"03","format":"full","feature":"book","photos":{"spa":"https://images.unsplash.com/photo-1544161515-4ab6ce6db874","stones":"https://images.unsplash.com/photo-1540555700478-4be289fbecef","flower":"https://images.unsplash.com/photo-1490750967868-88aa4486c946"},"brief":"Choisir une prestation, une date et une heure. Générer un rappel au format iCalendar sans confirmer de réservation."}'),
('web-ligne', 'Ligne Atelier', 'Architecture', 'We restore houses and design warm, open interiors for the way people live today.', '2d', 0, 0, 'websites/ligne/App.jsx', 'websites/covers/ligne.webp', '{"number":"04","format":"giant","feature":"folio","photos":{"room":"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0","interior":"https://images.unsplash.com/photo-1600210492493-0946911123ea","loft":"https://images.unsplash.com/photo-1600607688969-a5bfcd646154"},"brief":"Ouvrir les projets en grand avec légende, navigation et fermeture au clavier."}'),
('web-nadir', 'Nadir Studio', 'Education', 'Learn UI design by rebuilding a product from the first sketch to the final prototype.', '2d', 0, 0, 'websites/nadir/App.jsx', 'websites/covers/nadir.webp', '{"number":"05","format":"poster","feature":"learn","photos":{"portrait":"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d","desk":"https://images.unsplash.com/photo-1497366811353-6870744d04b2","code":"https://images.unsplash.com/photo-1515879218367-8466d910aaa4"},"brief":"Ouvrir les modules du cours et suivre les leçons terminées sur une barre de progression."}'),
('web-stridewear', 'Drop 08', 'E-commerce', 'Independent street essentials, selected for life between the track and the city.', '2d', 0, 0, 'websites/stridewear/App.jsx', 'websites/covers/stridewear.webp', '{"number":"06","format":"catalog","feature":"shop","photos":{"shoes":"https://images.unsplash.com/photo-1542291026-7eec264c27ff","clothes":"https://images.unsplash.com/photo-1529139574466-a303027c1d8b","bag":"https://images.unsplash.com/photo-1548036328-c9fa89d128fa"},"brief":"Ajouter des articles au panier, ajuster les quantités et exporter la sélection en DH."}'),
('web-marin', 'Marin House', 'Hospitality', 'Wake up to breakfast on the terrace. Stay for the long afternoons by the pool.', '2d', 0, 0, 'websites/marin/App.jsx', 'websites/covers/marin.webp', '{"number":"07","format":"full","feature":"stay","photos":{"hotel":"https://images.unsplash.com/photo-1566073771259-6a8506099945","pool":"https://images.unsplash.com/photo-1571896349842-33c89424de2d","room":"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0"},"brief":"Comparer les hébergements et calculer le séjour selon la durée et le nombre de chambres."}'),
('web-harbor', 'Harbor Homes', 'Real estate', 'Explore homes with sunlit rooms and outdoor space. See what fits your budget.', '2d', 0, 0, 'websites/harbor/App.jsx', 'websites/covers/harbor.webp', '{"number":"08","format":"split","feature":"property","photos":{"house":"https://images.unsplash.com/photo-1613490493576-7fde63acd811","home":"https://images.unsplash.com/photo-1600585154340-be6161a56a0c","wall":"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c"},"brief":"Filtrer les logements par budget et exporter les propriétés retenues."}'),
('web-field', 'Field Notes', 'Editorial', 'A collection of slow journeys through high passes, green valleys and open roads.', '2d', 0, 0, 'websites/field/App.jsx', 'websites/covers/field.webp', '{"number":"09","format":"editorial","feature":"articles","photos":{"outdoor":"https://images.unsplash.com/photo-1469474968028-56623f02e42e","travel":"https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1","print":"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee"},"brief":"Parcourir trois articles illustrés avec un index et une navigation séquentielle."}'),
('web-safran', 'Safran', 'Restaurant', 'Order a small plate or plan a shared dinner. Each dish follows the seasons.', '2d', 0, 0, 'websites/safran/App.jsx', 'websites/covers/safran.webp', '{"number":"10","format":"circle","feature":"menu","photos":{"pasta":"https://images.unsplash.com/photo-1473093295043-cdd812d0e601","bowl":"https://images.unsplash.com/photo-1512621776951-a57141f2eefd","bread":"https://images.unsplash.com/photo-1509440159596-0249088772ff"},"brief":"Composer une commande de restaurant en modifiant les quantités. Calculer et enregistrer son total."}'),
('web-ray', 'Ray Solar', 'Energy', 'See how a rooftop solar installation could change your monthly electricity bill.', '2d', 0, 0, 'websites/ray/App.jsx', 'websites/covers/ray.webp', '{"number":"11","format":"sky","feature":"solar","photos":{"sun":"https://images.unsplash.com/photo-1509391366360-2e959784a276","home":"https://images.unsplash.com/photo-1600585154340-be6161a56a0c","wind":"https://images.unsplash.com/photo-1466611653911-95081537e5b7"},"brief":"Comparer les économies et les durées de retour sur investissement de trois installations solaires fictives."}'),
('web-coach', 'The Practice', 'Coaching', 'Plan your next step with a private working session for founders and team leads.', '2d', 0, 0, 'websites/coach/App.jsx', 'websites/covers/coach.webp', '{"number":"12","format":"arch","feature":"book","photos":{"teacher":"https://images.unsplash.com/photo-1551836022-d5d88e9218df","meeting":"https://images.unsplash.com/photo-1556761175-b413da4baf72","office":"https://images.unsplash.com/photo-1521737711867-e3b97375f902"},"brief":"Choisir une prestation, une date et une heure. Générer un rappel au format iCalendar sans confirmer de réservation."}'),
('web-raw', 'Raw Type', 'Portfolio', 'Selected identities and campaigns by a multidisciplinary designer based in Rabat.', '2d', 0, 0, 'websites/raw/App.jsx', 'websites/covers/raw.webp', '{"number":"13","format":"mono","feature":"folio","photos":{"man":"https://images.unsplash.com/photo-1500648767791-00dcc994a43e","art":"https://images.unsplash.com/photo-1547891654-e66ed7ebb968","style":"https://images.unsplash.com/photo-1539109136881-3be0616acf4b"},"brief":"Ouvrir les projets en grand avec légende, navigation et fermeture au clavier."}'),
('web-serein', 'Serein', 'E-commerce', 'A simple shelf of considered essentials for a quiet morning routine.', '2d', 0, 0, 'websites/serein/App.jsx', 'websites/covers/serein.webp', '{"number":"14","format":"lean","feature":"shop","photos":{"cream":"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b","skincare":"https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8","perfume":"https://images.unsplash.com/photo-1541643600914-78b084683601"},"brief":"Ajouter des articles au panier, ajuster les quantités et exporter la sélection en DH."}'),
('web-loop', 'Loop Courts', 'Sports', 'Choose a surface, pick an hour and add a practice session to your calendar.', '2d', 0, 0, 'websites/loop/App.jsx', 'websites/covers/loop.webp', '{"number":"15","format":"phone","feature":"book","photos":{"tennis2":"https://images.unsplash.com/photo-1530915365347-e35b749a0381","ball":"https://images.unsplash.com/photo-1593766788306-28561086694e","run":"https://images.unsplash.com/photo-1552674605-db6ffd4facb5"},"brief":"Choisir une prestation, une date et une heure. Générer un rappel au format iCalendar sans confirmer de réservation."}'),
('web-tala', 'Tala Health', 'Healthcare', 'Meet our practice and prepare your visit. Choose a service and save a time reminder privately.', '2d', 0, 0, 'websites/tala/App.jsx', 'websites/covers/tala.webp', '{"number":"16","format":"split","feature":"book","photos":{"doctor":"https://images.unsplash.com/photo-1559839734-2b71ea197ec2","clinic":"https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d","dentist":"https://images.unsplash.com/photo-1606811971618-4486d14f3f99"},"brief":"Choisir une prestation, une date et une heure. Générer un rappel au format iCalendar sans confirmer de réservation."}'),
('web-campus', 'Campus Club', 'Education', 'Start your first web project with three short lessons on markup, styling and React.', '2d', 0, 0, 'websites/campus/App.jsx', 'websites/covers/campus.webp', '{"number":"17","format":"burst","feature":"learn","photos":{"student":"https://images.unsplash.com/photo-1523240795612-9a054b0db644","laptop":"https://images.unsplash.com/photo-1496181133206-80ce9b88a853","team":"https://images.unsplash.com/photo-1522071820081-009f0129c71c"},"brief":"Ouvrir les modules du cours et suivre les leçons terminées sur une barre de progression."}'),
('web-motion', 'Motion Club', 'Sports', 'Choose a training session that fits your week. Come solo or join the next running crew.', '2d', 0, 0, 'websites/motion/App.jsx', 'websites/covers/motion.webp', '{"number":"18","format":"slant","feature":"book","photos":{"trainer":"https://images.unsplash.com/photo-1517836357463-d25dfeac3438","fitness":"https://images.unsplash.com/photo-1534438327276-14e5300c3a48","run":"https://images.unsplash.com/photo-1552674605-db6ffd4facb5"},"brief":"Choisir une prestation, une date et une heure. Générer un rappel au format iCalendar sans confirmer de réservation."}'),
('web-dossier', 'Dossier', 'Business', 'Search a selection of open roles across product, design and engineering. Save your shortlist.', '2d', 0, 0, 'websites/dossier/App.jsx', 'websites/covers/dossier.webp', '{"number":"19","format":"editorial","feature":"jobs","photos":{"office":"https://images.unsplash.com/photo-1521737711867-e3b97375f902","team":"https://images.unsplash.com/photo-1522071820081-009f0129c71c","working":"https://images.unsplash.com/photo-1552664730-d307ca884978"},"brief":"Rechercher les offres par ville ou poste et télécharger une sélection."}'),
('web-ratio', 'Ratio', 'Finance', 'Estimate your monthly loan payment, total cost and interest before comparing offers.', '2d', 0, 0, 'websites/ratio/App.jsx', 'websites/covers/ratio.webp', '{"number":"20","format":"panel","feature":"loan","photos":{"bridge":"https://images.unsplash.com/photo-1486406146926-c627a92ad1ab","desk":"https://images.unsplash.com/photo-1497366811353-6870744d04b2","office":"https://images.unsplash.com/photo-1521737711867-e3b97375f902"},"brief":"Simuler la mensualité et les intérêts à taux fixe selon le capital, la durée et le type de crédit."}'),
('web-kin', 'Kin Works', 'Nonprofit', 'Explore the difference local support can make to schools, shared gardens and neighbourhood kitchens.', '2d', 0, 0, 'websites/kin/App.jsx', 'websites/covers/kin.webp', '{"number":"21","format":"full","feature":"impact","photos":{"help":"https://images.unsplash.com/photo-1559027615-cd4628902d4a","plant":"https://images.unsplash.com/photo-1416879595882-3373a0480b5b","community":"https://images.unsplash.com/photo-1488521787991-ed7bbaae773c"},"brief":"Afficher trois équivalences d’un montant de soutien avec des prix unitaires fictifs."}'),
('web-atlasguide', 'Slow Atlas', 'Travel', 'Choose a base in Morocco and budget for the next chapter of your trip.', '2d', 0, 0, 'websites/atlasguide/App.jsx', 'websites/covers/atlasguide.webp', '{"number":"22","format":"sky","feature":"stay","photos":{"outdoor":"https://images.unsplash.com/photo-1469474968028-56623f02e42e","maroc":"https://images.unsplash.com/photo-1539020140153-e479b8c22e70","sand":"https://images.unsplash.com/photo-1509316785289-025f5b846b35"},"brief":"Comparer les hébergements et calculer le séjour selon la durée et le nombre de chambres."}'),
('web-mille', 'Mille', 'Events', 'We are getting married. Join us for a garden ceremony, dinner and a night under the stars.', '2d', 0, 0, 'websites/mille/App.jsx', 'websites/covers/mille.webp', '{"number":"23","format":"arch","feature":"rsvp","photos":{"wedding":"https://images.unsplash.com/photo-1519741497674-611481863552","flower":"https://images.unsplash.com/photo-1490750967868-88aa4486c946","dinner":"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"},"brief":"Présenter le programme de mariage et créer un fichier de réponse local personnalisé."}'),
('web-sout', 'Sout FM', 'Events', 'Three stages of live sets and conversations in Casablanca. Save a programme for the night.', '2d', 0, 0, 'websites/sout/App.jsx', 'websites/covers/sout.webp', '{"number":"24","format":"poster","feature":"agenda","photos":{"event":"https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3","music":"https://images.unsplash.com/photo-1511379938547-c1f69419868d","podcast":"https://images.unsplash.com/photo-1478737270239-2f02b77fc618"},"brief":"Créer et filtrer un programme de concerts par sélection personnelle."}'),
('web-casaform', 'Casaform', 'Architecture', 'We design quiet places with tactile materials, from the first floor plan to furniture and lighting.', '2d', 0, 0, 'websites/casaform/App.jsx', 'websites/covers/casaform.webp', '{"number":"25","format":"lean","feature":"quote","photos":{"loft":"https://images.unsplash.com/photo-1600607688969-a5bfcd646154","room":"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0","studio":"https://images.unsplash.com/photo-1497366754035-f200968a6e72"},"brief":"Sélectionner des services, additionner le devis et télécharger son détail."}'),
('web-forma-law', 'Bennani & Co.', 'Business', 'Explore our services and prepare a list of documents for your first meeting.', '2d', 0, 0, 'websites/forma-law/App.jsx', 'websites/covers/forma-law.webp', '{"number":"26","format":"split","feature":"faq","photos":{"law":"https://images.unsplash.com/photo-1589829545856-d10d557cf95f","bridge":"https://images.unsplash.com/photo-1486406146926-c627a92ad1ab","meeting":"https://images.unsplash.com/photo-1556761175-b413da4baf72"},"brief":"Présenter les domaines du cabinet et exporter une liste indicative de documents par sujet."}'),
('web-grain', 'Grain Lab', 'Restaurant', 'A small morning menu of coffee, slow-fermented bread and fresh market bowls.', '2d', 0, 0, 'websites/grain/App.jsx', 'websites/covers/grain.webp', '{"number":"27","format":"circle","feature":"menu","photos":{"coffee":"https://images.unsplash.com/photo-1442512595331-e89e73853f31","bread":"https://images.unsplash.com/photo-1509440159596-0249088772ff","bowl":"https://images.unsplash.com/photo-1512621776951-a57141f2eefd"},"brief":"Composer une commande de restaurant en modifiant les quantités. Calculer et enregistrer son total."}'),
('web-haven', 'Haven', 'Wellness', 'Find a class, slow your breath and stretch into a new week.', '2d', 0, 0, 'websites/haven/App.jsx', 'websites/covers/haven.webp', '{"number":"28","format":"giant","feature":"book","photos":{"yoga":"https://images.unsplash.com/photo-1544367567-0f2fcb009e0b","stones":"https://images.unsplash.com/photo-1540555700478-4be289fbecef","outdoor":"https://images.unsplash.com/photo-1469474968028-56623f02e42e"},"brief":"Choisir une prestation, une date et une heure. Générer un rappel au format iCalendar sans confirmer de réservation."}'),
('web-stack', 'Stackbase', 'SaaS', 'Collect feedback and organise release notes with your whole team in one place.', '2d', 0, 0, 'websites/stack/App.jsx', 'websites/covers/stack.webp', '{"number":"29","format":"phone","feature":"seats","photos":{"app":"https://images.unsplash.com/photo-1551650975-87deedd944c3","code":"https://images.unsplash.com/photo-1515879218367-8466d910aaa4","desk":"https://images.unsplash.com/photo-1497366811353-6870744d04b2"},"brief":"Calculer le prix selon le nombre de membres, la formule et la facturation annuelle ou mensuelle."}'),
('web-selma', 'Selma Editions', 'Portfolio', 'A visual diary of the people, colours and objects that shape a city.', '2d', 0, 0, 'websites/selma/App.jsx', 'websites/covers/selma.webp', '{"number":"30","format":"slant","feature":"folio","photos":{"lady":"https://images.unsplash.com/photo-1534528741775-53994a69daeb","editor":"https://images.unsplash.com/photo-1531123897727-8f129e1688ce","garden":"https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5"},"brief":"Ouvrir les projets en grand avec légende, navigation et fermeture au clavier."}')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO components (id,name,category,summary,batch,source_path,cover_path,metadata) VALUES
('block-escapes', 'Alpine escapes', 'Cards', 'Construis un carrousel de séjours en montagne, avec navigation par glissement, flèches et points. Affiche la destination et le prix de chaque séjour. Garde les favoris indépendants.', 1, 'blocks/escapes.jsx', 'blocks/previews/escapes.webp', '{"bg":"#d7e1dd","assets":{"alps":"https://images.unsplash.com/photo-1470770841072-f978cf4d019e","lake":"https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1","cabin":"https://images.unsplash.com/photo-1510798831971-661eb04b3739"},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/carousel-demo.tsx"}'),
('block-spectrum', 'Spectrum player', 'Media', 'Crée un lecteur audio sombre. Synthétise trois boucles musicales locales via Web Audio. Ajoute lecture, pause, piste suivante, piste précédente, sourdine et une barre de recherche accessible.', 1, 'blocks/spectrum.jsx', 'blocks/previews/spectrum.webp', '{"bg":"radial-gradient(ellipse at 76% 18%, #924552,transparent 65%),linear-gradient(120deg,#202042,#332361)","assets":{"night":"https://images.unsplash.com/photo-1519681393784-d120267933ba","tokyo":"https://images.unsplash.com/photo-1540959733332-eab4deabeeaf","concert":"https://images.unsplash.com/photo-1506157786151-b8491531f063"},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/slider-demo.tsx"}'),
('block-stride', 'Stride product', 'Cards', 'Dessine une fiche de baskets avec photo, sélecteur de pointure EU au clavier, taille indisponible et panier local. Permets de retirer la pointure sélectionnée du panier.', 1, 'blocks/stride.jsx', 'blocks/previews/stride.webp', '{"bg":"#f4dfdc","assets":{"sneaker":"https://images.unsplash.com/photo-1542291026-7eec264c27ff"},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/radio-group-demo.tsx"}'),
('block-inbox', 'Studio inbox', 'Navigation', 'Propose un centre de notifications en onglets Toutes et Non lues. Synchronise le compteur avec les actions individuelles et la lecture groupée. Prévois un état vide.', 1, 'blocks/inbox.jsx', 'blocks/previews/inbox.webp', '{"bg":"#e1e5f8","assets":{"woman":"https://images.unsplash.com/photo-1494790108377-be9c29b29330","guy":"https://images.unsplash.com/photo-1500648767791-00dcc994a43e","girl":"https://images.unsplash.com/photo-1534528741775-53994a69daeb"},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/tabs-demo.tsx"}'),
('block-dates', 'Stay calendar', 'Forms', 'Crée un calendrier de réservation à plage de dates, sans dates passées. Calcule le nombre de nuits et le prix en DH même pendant un changement d’heure, avec réinitialisation.', 1, 'blocks/dates.jsx', 'blocks/previews/dates.webp', '{"bg":"#f3e9d9","assets":{},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/calendar-demo.tsx"}'),
('block-billing', 'Billing switch', 'Buttons', 'Développe une carte Premium avec un interrupteur mensuel ou annuel. Calcule une remise de 20 % pour l’année, le prix mensuel équivalent et le total facturé. Affiche un récapitulatif sans paiement.', 1, 'blocks/billing.jsx', 'blocks/previews/billing.webp', '{"bg":"linear-gradient(135deg,#e5f0d9,#bfd7ac)","assets":{},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/switch-demo.tsx"}'),
('block-verify', 'One-time code', 'Forms', 'Réalise une saisie de code à six chiffres en deux groupes, avec collage, erreur, succès et génération d’un nouveau code. Étiquette clairement la simulation locale.', 1, 'blocks/verify.jsx', 'blocks/previews/verify.webp', '{"bg":"#eff0f4","assets":{},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/input-otp-demo.tsx"}'),
('block-palette', 'Command palette', 'Navigation', 'Crée une palette de commandes navigable au clavier avec recherche filtrée. Permets de changer le thème, afficher la date, générer une couleur et basculer en mode compact. Affiche le résultat de la commande.', 1, 'blocks/palette.jsx', 'blocks/previews/palette.webp', '{"bg":"#20232d","assets":{},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/command-demo.tsx"}'),
('block-faq', 'Delivery FAQ', 'Navigation', 'Compose une FAQ éditoriale avec les rubriques produits, livraison et retours. Utilise un accordéon accessible au clavier, rétractable et limité à une réponse visible, avec indicateur rotatif.', 1, 'blocks/faq.jsx', 'blocks/previews/faq.webp', '{"bg":"#dfd9cd","assets":{},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/accordion-demo.tsx"}'),
('block-atlas', 'Atlas navigation', 'Navigation', 'Conçois un en-tête de voyage sur une grande photo. Ajoute un menu déroulant accessible pour changer la destination, un bouton favori par destination et une mise en page adaptée au téléphone.', 1, 'blocks/atlas.jsx', 'blocks/previews/atlas.webp', '{"bg":"#d6dbd2","assets":{"dunes":"https://images.unsplash.com/photo-1509316785289-025f5b846b35","green":"https://images.unsplash.com/photo-1441974231531-c6227db76b6e","mount":"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b"},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/dropdown-menu-demo.tsx"}'),
('block-gradient', 'Gradient studio', 'Tools', 'Crée un générateur de dégradés CSS avec deux couleurs, un angle ajustable, une commande aléatoire et un bouton de copie. Laisse le code sélectionnable en cas de refus du presse-papiers.', 2, 'blocks/gradient.jsx', 'blocks/previews/gradient.webp', '{"bg":"#17161f","assets":{},"reference":""}'),
('block-compare', 'Before & after', 'Media', 'Réalise un comparateur photo noir et blanc et couleur avec curseur tactile et clavier. Aligne les deux vues au pixel près et propose une réinitialisation à 50 %.', 2, 'blocks/compare.jsx', 'blocks/previews/compare.webp', '{"bg":"#e9e6dd","assets":{"paris":"https://images.unsplash.com/photo-1502602898657-3e91760cbb34"},"reference":""}'),
('block-upload', 'Image dropzone', 'Forms', 'Développe une zone de dépôt pour PNG, JPEG et WebP avec sélection au clavier, validation du format et de la taille, aperçu local et retrait. Ne transmets aucun fichier au serveur.', 2, 'blocks/upload.jsx', 'blocks/previews/upload.webp', '{"bg":"#dae8ff","assets":{},"reference":""}'),
('block-bag', 'Cart drawer', 'Cards', 'Crée un panier latéral accessible pour un casque audio avec ajout, quantité, suppression, total en DH et état vide. Le tiroir doit se fermer avec Échap et rendre le focus au déclencheur.', 2, 'blocks/bag.jsx', 'blocks/previews/bag.webp', '{"bg":"#ffe099","assets":{"orange":"https://images.unsplash.com/photo-1505740420928-5e560c06d30e"},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/sheet-demo.tsx"}'),
('block-team', 'Team permissions', 'Forms', 'Réalise un gestionnaire d’équipe avec avatars, ajout par e-mail dans un popover, contrôle des doublons, changement de rôle et suppression. Les changements sont locaux, aucun e-mail ne part.', 2, 'blocks/team.jsx', 'blocks/previews/team.webp', '{"bg":"#d7e6e7","assets":{"man":"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d","woman":"https://images.unsplash.com/photo-1494790108377-be9c29b29330","girl":"https://images.unsplash.com/photo-1534528741775-53994a69daeb"},"reference":"https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/popover-demo.tsx"}'),
('block-pass', 'Backstage 3D pass', 'Cards', 'Crée un badge de concert à deux faces en perspective CSS 3D. Incline-le au pointeur, retourne-le au clic, au toucher et au clavier. Affiche les informations pratiques au dos. Respecte la réduction des mouvements.', 2, 'blocks/pass.jsx', 'blocks/previews/pass.webp', '{"bg":"radial-gradient(ellipse at top,#493960,#16141c 74%)","assets":{"concert":"https://images.unsplash.com/photo-1506157786151-b8491531f063"},"reference":""}'),
('block-tasks', 'Sprint checklist', 'Tools', 'Développe une liste de tâches Scrum avec création, validation, suppression, filtre des tâches restantes et barre de progression calculée en direct. Prévois un état vide.', 2, 'blocks/tasks.jsx', 'blocks/previews/tasks.webp', '{"bg":"#e6e8ef","assets":{},"reference":""}'),
('block-focus', 'Focus timer', 'Tools', 'Crée un minuteur de concentration avec modes 25 minutes et pause de 5 minutes. Synchronise la progression circulaire sur une échéance réelle pour éviter la dérive. Propose pause, reprise et remise à zéro.', 2, 'blocks/focus.jsx', 'blocks/previews/focus.webp', '{"bg":"#e7d3b7","assets":{},"reference":""}'),
('block-seats', 'Cinema seats', 'Buttons', 'Crée un sélecteur de places de cinéma. Distingue places disponibles, réservées et sélectionnées. Calcule le prix à 65 DH par siège et affiche un récapitulatif modifiable, sans prélèvement.', 2, 'blocks/seats.jsx', 'blocks/previews/seats.webp', '{"bg":"#1d2435","assets":{},"reference":""}'),
('block-pulse', 'Traffic insights', 'Cards', 'Crée une carte de trafic à histogramme interactif. Permets de comparer deux semaines de données locales, de consulter une journée au survol, au toucher ou au clavier et de basculer entre visiteurs et visites.', 2, 'blocks/pulse.jsx', 'blocks/previews/pulse.webp', '{"bg":"#cce4ed","assets":{},"reference":""}'),
('block-peak', 'Summit header', 'Headers', 'Crée un en-tête responsive avec photo plein cadre, sélection de destination, navigation entre trois paysages et menu compact sur mobile.', 3, 'blocks/peak.jsx', 'blocks/previews/peak.webp', '{"bg":"#d7dfe7","assets":{"alps":"https://images.unsplash.com/photo-1470770841072-f978cf4d019e","night":"https://images.unsplash.com/photo-1519681393784-d120267933ba","green":"https://images.unsplash.com/photo-1441974231531-c6227db76b6e"},"reference":""}'),
('block-market', 'Market header', 'Headers', 'Construis un header e-commerce avec recherche instantanée, panier local, total en dirhams et suppression d’article.', 3, 'blocks/market.jsx', 'blocks/previews/market.webp', '{"bg":"#f7e6cb","assets":{"orange":"https://images.unsplash.com/photo-1505740420928-5e560c06d30e","sneaker":"https://images.unsplash.com/photo-1542291026-7eec264c27ff","speaker":"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1"},"reference":""}'),
('block-orbit-nav', 'Product mega menu', 'Navigation', 'Développe une navigation avec méga-menu, groupes de produits, accès par clavier, sélection de page et fermeture par Échap.', 3, 'blocks/orbit-nav.jsx', 'blocks/previews/orbit-nav.webp', '{"bg":"#d8d5fc","assets":{},"reference":""}'),
('block-dock', 'Floating navbar', 'Navigation', 'Crée une barre de navigation basse avec icônes, indicateur de section active, passage entre quatre vues et favoris par lieu.', 3, 'blocks/dock.jsx', 'blocks/previews/dock.webp', '{"bg":"#172231","assets":{"lake":"https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1","paris":"https://images.unsplash.com/photo-1502602898657-3e91760cbb34","tokyo":"https://images.unsplash.com/photo-1540959733332-eab4deabeeaf"},"reference":""}'),
('block-agency-footer', 'Studio footer', 'Footers', 'Conçois un pied de page pour une agence avec horloge locale, sélection de bureau, copie de l’adresse et lien mailto.', 3, 'blocks/agency-footer.jsx', 'blocks/previews/agency-footer.webp', '{"bg":"#c1b9ae","assets":{},"reference":""}'),
('block-shop-footer', 'Store footer', 'Footers', 'Crée un footer de boutique avec rubriques dépliables et sélection de pays qui adapte le seuil de livraison gratuite.', 3, 'blocks/shop-footer.jsx', 'blocks/previews/shop-footer.webp', '{"bg":"#ede3d7","assets":{},"reference":""}'),
('block-insights', 'Revenue dashboard', 'Dashboards', 'Crée un tableau de bord avec courbe SVG, indicateurs calculés, choix de période et détail accessible au clavier ou au pointeur.', 3, 'blocks/insights.jsx', 'blocks/previews/insights.webp', '{"bg":"#1b2130","assets":{},"reference":""}'),
('block-ledger', 'Orders dashboard', 'Dashboards', 'Construis un tableau de commandes filtrable avec recherche par client, statut de livraison, total calculé et export CSV des lignes visibles.', 3, 'blocks/ledger.jsx', 'blocks/previews/ledger.webp', '{"bg":"#dde6e6","assets":{},"reference":""}'),
('block-sprint', 'Project dashboard', 'Dashboards', 'Développe un tableau de bord de gestion de projets. Préserve les tâches de chaque projet et calcule les progrès à partir des cases cochées.', 3, 'blocks/sprint.jsx', 'blocks/previews/sprint.webp', '{"bg":"#ede8f8","assets":{"woman":"https://images.unsplash.com/photo-1494790108377-be9c29b29330","guy":"https://images.unsplash.com/photo-1500648767791-00dcc994a43e"},"reference":""}'),
('block-rail', 'Workspace sidebar', 'Navigation', 'Crée un tableau de bord avec barre latérale rétractable, vues de dossiers et actions pour marquer ou retirer des favoris.', 3, 'blocks/rail.jsx', 'blocks/previews/rail.webp', '{"bg":"#d1d7dc","assets":{},"reference":""}'),
('block-voucher', 'Discount code', 'Commerce', 'Appliquer un code de réduction et recalculer le total, avec erreur et annulation.', 4, 'blocks/voucher.jsx', 'blocks/previews/voucher.webp', '{"bg":"#deeee8","assets":{},"reference":""}'),
('block-delivery', 'Delivery selector', 'Commerce', 'Comparer trois modes de livraison et afficher le coût et le délai estimé.', 4, 'blocks/delivery.jsx', 'blocks/previews/delivery.webp', '{"bg":"#d2e8fa","assets":{},"reference":""}'),
('block-installments', 'Installment planner', 'Commerce', 'Calculer un échéancier sans frais, répartir les centimes et afficher les mensualités.', 4, 'blocks/installments.jsx', 'blocks/previews/installments.webp', '{"bg":"#dfe6f7","assets":{},"reference":""}'),
('block-feedback', 'Product rating', 'Commerce', 'Collecter une note et un commentaire local, puis proposer une modification.', 4, 'blocks/feedback.jsx', 'blocks/previews/feedback.webp', '{"bg":"#f4e4d5","assets":{},"reference":""}'),
('block-fit', 'Size guide', 'Commerce', 'Recommander une taille de haut à partir du tour de poitrine, convertir entre centimètres et pouces.', 4, 'blocks/fit.jsx', 'blocks/previews/fit.webp', '{"bg":"#242930","assets":{},"reference":""}'),
('block-compare-plans', 'Plan comparison', 'Commerce', 'Sélectionner une formule et afficher les options incluses selon un tableau de comparaison.', 4, 'blocks/compare-plans.jsx', 'blocks/previews/compare-plans.webp', '{"bg":"#ede9fc","assets":{},"reference":""}'),
('block-shipping-meter', 'Free shipping goal', 'Commerce', 'Calculer la livraison offerte à partir du montant de la commande avec un sélecteur de quantité.', 4, 'blocks/shipping-meter.jsx', 'blocks/previews/shipping-meter.webp', '{"bg":"#deeee8","assets":{"orange":"https://images.unsplash.com/photo-1505740420928-5e560c06d30e"},"reference":""}'),
('block-receipt', 'Tax invoice', 'Commerce', 'Éditer le nombre d’heures et le taux de taxe puis imprimer le détail HT et TTC.', 4, 'blocks/receipt.jsx', 'blocks/previews/receipt.webp', '{"bg":"#d2e8fa","assets":{},"reference":""}'),
('block-returns', 'Return request', 'Commerce', 'Choisir le motif du retour et le mode de remboursement puis afficher un récapitulatif local.', 4, 'blocks/returns.jsx', 'blocks/previews/returns.webp', '{"bg":"#f4dee7","assets":{"sneaker":"https://images.unsplash.com/photo-1542291026-7eec264c27ff"},"reference":""}'),
('block-stock', 'Stock by location', 'Commerce', 'Vérifier les stocks par pointure dans trois magasins et filtrer les ruptures.', 4, 'blocks/stock.jsx', 'blocks/previews/stock.webp', '{"bg":"#dfe6f7","assets":{},"reference":""}'),
('block-brief', 'Project intake', 'Forms', 'Préparer un brief par étapes avec type de site, budget et échéance.', 5, 'blocks/brief.jsx', 'blocks/previews/brief.webp', '{"bg":"#ede9fc","assets":{},"reference":""}'),
('block-address', 'Address form', 'Forms', 'Valider l’adresse de livraison et un code postal marocain à cinq chiffres avant de revoir le formulaire.', 5, 'blocks/address.jsx', 'blocks/previews/address.webp', '{"bg":"#deeee8","assets":{},"reference":""}'),
('block-consent', 'Cookie preferences', 'Forms', 'Enregistrer des préférences de cookies facultatifs localement avec refus par défaut et gestion du stockage indisponible.', 5, 'blocks/consent.jsx', 'blocks/previews/consent.webp', '{"bg":"#dfe6f7","assets":{},"reference":""}'),
('block-tags', 'Multi-select skills', 'Forms', 'Rechercher et associer jusqu’à quatre services puis retirer un élément.', 5, 'blocks/tags.jsx', 'blocks/previews/tags.webp', '{"bg":"#d2e8fa","assets":{},"reference":""}'),
('block-availability', 'Appointment slots', 'Forms', 'Sélectionner un créneau, éviter les horaires indisponibles et confirmer une sélection locale.', 5, 'blocks/availability.jsx', 'blocks/previews/availability.webp', '{"bg":"#f4dee7","assets":{},"reference":""}'),
('block-contact', 'Contact composer', 'Forms', 'Préparer un e-mail avec sujet et message encodés, sans envoi automatique.', 5, 'blocks/contact.jsx', 'blocks/previews/contact.webp', '{"bg":"#f4e4d5","assets":{},"reference":""}'),
('block-poll', 'Customer poll', 'Forms', 'Choisir une fonctionnalité, recalculer la répartition des votes de démonstration et annuler son choix.', 5, 'blocks/poll.jsx', 'blocks/previews/poll.webp', '{"bg":"#242930","assets":{},"reference":""}'),
('block-reminders', 'Notification settings', 'Forms', 'Gérer des abonnements aux alertes avec une sélection globale et un récapitulatif.', 5, 'blocks/reminders.jsx', 'blocks/previews/reminders.webp', '{"bg":"#ede9fc","assets":{},"reference":""}'),
('block-support', 'Support search', 'Forms', 'Chercher une réponse par mot-clé dans les questions et les réponses et prévoir la réinitialisation.', 5, 'blocks/support.jsx', 'blocks/previews/support.webp', '{"bg":"#d2e8fa","assets":{},"reference":""}'),
('block-onboard', 'Setup checklist', 'Forms', 'Guider la mise en ligne avec étapes successives, contrôles d’état et réinitialisation.', 5, 'blocks/onboard.jsx', 'blocks/previews/onboard.webp', '{"bg":"#deeee8","assets":{},"reference":""}'),
('block-hours', 'Time tracker', 'Tools', 'Chronométrer un projet et calculer les honoraires en direct à un tarif horaire réglable.', 6, 'blocks/hours.jsx', 'blocks/previews/hours.webp', '{"bg":"#242930","assets":{},"reference":""}'),
('block-budget', 'Budget tracker', 'Tools', 'Ajouter une dépense et indiquer le montant restant ou le dépassement du budget.', 6, 'blocks/budget.jsx', 'blocks/previews/budget.webp', '{"bg":"#deeee8","assets":{},"reference":""}'),
('block-timezone', 'Meeting planner', 'Tools', 'Comparer les heures locales de trois villes pour un créneau en UTC, en tenant compte des changements de date.', 6, 'blocks/timezone.jsx', 'blocks/previews/timezone.webp', '{"bg":"#dfe6f7","assets":{},"reference":""}'),
('block-contrast', 'Contrast checker', 'Tools', 'Calculer le rapport de contraste WCAG pour deux couleurs et indiquer les seuils AA et AAA pour le texte courant.', 6, 'blocks/contrast.jsx', 'blocks/previews/contrast.webp', '{"bg":"#ede9fc","assets":{},"reference":""}'),
('block-paginator', 'Client directory', 'Tools', 'Parcourir un annuaire paginé avec tri par nom et taille des pages configurable.', 6, 'blocks/paginator.jsx', 'blocks/previews/paginator.webp', '{"bg":"#d2e8fa","assets":{},"reference":""}'),
('block-timeline', 'Order timeline', 'Tools', 'Visualiser les étapes d’une expédition avec date, état courant et informations détaillées pour chaque étape.', 6, 'blocks/timeline.jsx', 'blocks/previews/timeline.webp', '{"bg":"#deeee8","assets":{},"reference":""}'),
('block-margin', 'Margin calculator', 'Tools', 'Comparer la marge et le bénéfice par produit avec les frais de transaction.', 6, 'blocks/margin.jsx', 'blocks/previews/margin.webp', '{"bg":"#f4e4d5","assets":{},"reference":""}'),
('block-approval', 'Review queue', 'Tools', 'Accepter ou renvoyer des demandes, faire évoluer le compteur et réinitialiser la file de démonstration.', 6, 'blocks/approval.jsx', 'blocks/previews/approval.webp', '{"bg":"#dfe6f7","assets":{},"reference":""}'),
('block-snippet', 'UTM link builder', 'Tools', 'Créer un lien de campagne HTTPS avec paramètres UTM encodés sans perdre les paramètres existants.', 6, 'blocks/snippet.jsx', 'blocks/previews/snippet.webp', '{"bg":"#d2e8fa","assets":{},"reference":""}'),
('block-export-table', 'Inventory export', 'Tools', 'Sélectionner un sous-ensemble du stock et exporter les références, quantités et valeurs en CSV.', 6, 'blocks/export-table.jsx', 'blocks/previews/export-table.webp', '{"bg":"#242930","assets":{},"reference":""}'),
('portfolio-panel', 'Portfolio dashboard', 'Cards', NULL, NULL, 'home/Dashboard.jsx', NULL, '{}'),
('0', 'Orbit button', 'Buttons', NULL, NULL, 'catalog.js', NULL, '{}'),
('1', 'Pulse analytics', 'Cards', NULL, NULL, 'catalog.js', NULL, '{}'),
('2', 'Glass navigation', 'Navigation', NULL, NULL, 'catalog.js', NULL, '{}'),
('3', 'Minimal login', 'Forms', NULL, NULL, 'catalog.js', NULL, '{}'),
('4', 'Studio portfolio', 'Page snippets', NULL, NULL, 'catalog.js', NULL, '{}'),
('5', 'Launch page', 'Page snippets', NULL, NULL, 'catalog.js', NULL, '{}')
ON DUPLICATE KEY UPDATE id=id;

COMMIT;
SET SESSION sql_mode = @ui_previous_mode;
