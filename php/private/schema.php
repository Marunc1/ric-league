<?php

if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)) {
    http_response_code(403);
    exit;
}

require_once __DIR__ . '/util.php';

function ric_schema_statements() {
    $engine = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    return array(
        "CREATE TABLE IF NOT EXISTS admins (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            username VARCHAR(190) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) $engine",

        "CREATE TABLE IF NOT EXISTS regions (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            cities MEDIUMTEXT NOT NULL
        ) $engine",

        "CREATE TABLE IF NOT EXISTS cafes (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            name VARCHAR(190) NOT NULL,
            slug VARCHAR(190) NOT NULL UNIQUE,
            city VARCHAR(190) NOT NULL,
            region_id VARCHAR(36) NOT NULL,
            address VARCHAR(255) NULL,
            phone VARCHAR(64) NULL,
            email VARCHAR(190) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            logo_url VARCHAR(512) NULL,
            capacity INT NOT NULL DEFAULT 30,
            is_active TINYINT NOT NULL DEFAULT 1,
            is_official_venue TINYINT NOT NULL DEFAULT 0,
            championships INT NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_cafes_region FOREIGN KEY (region_id) REFERENCES regions(id)
        ) $engine",

        "CREATE TABLE IF NOT EXISTS teams (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            name VARCHAR(190) NOT NULL,
            slug VARCHAR(190) NOT NULL UNIQUE,
            logo_url VARCHAR(512) NULL,
            cafe_id VARCHAR(36) NOT NULL,
            city VARCHAR(190) NOT NULL,
            coach_name VARCHAR(190) NOT NULL DEFAULT '',
            coach_email VARCHAR(190) NOT NULL DEFAULT '',
            captain_name VARCHAR(190) NOT NULL,
            captain_email VARCHAR(190) NOT NULL,
            status ENUM('pending','approved','rejected','disqualified') NOT NULL DEFAULT 'pending',
            wins INT NOT NULL DEFAULT 0,
            losses INT NOT NULL DEFAULT 0,
            draws INT NOT NULL DEFAULT 0,
            points INT NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_teams_cafe FOREIGN KEY (cafe_id) REFERENCES cafes(id)
        ) $engine",

        "CREATE TABLE IF NOT EXISTS players (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            summoner_name VARCHAR(190) NOT NULL,
            riot_id VARCHAR(190) NOT NULL DEFAULT '',
            team_id VARCHAR(36) NULL,
            cafe_id VARCHAR(36) NULL,
            role ENUM('top','jungle','mid','adc','support') NULL,
            rank VARCHAR(64) NOT NULL DEFAULT 'Unranked',
            main_role VARCHAR(64) NOT NULL DEFAULT '',
            is_substitute TINYINT NOT NULL DEFAULT 0,
            mvp_points INT NOT NULL DEFAULT 0,
            matches_played INT NOT NULL DEFAULT 0,
            wins INT NOT NULL DEFAULT 0,
            losses INT NOT NULL DEFAULT 0,
            seasons_played INT NOT NULL DEFAULT 1,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_players_team FOREIGN KEY (team_id) REFERENCES teams(id),
            CONSTRAINT fk_players_cafe FOREIGN KEY (cafe_id) REFERENCES cafes(id)
        ) $engine",

        "CREATE TABLE IF NOT EXISTS tournament_stages (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            name VARCHAR(190) NOT NULL,
            type ENUM('local_qualifier','regional_qualifier','finals','hall_of_fame') NOT NULL,
            stage_order INT NOT NULL,
            status ENUM('pending','active','completed') NOT NULL DEFAULT 'pending',
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) $engine",

        "CREATE TABLE IF NOT EXISTS `groups` (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            stage_id VARCHAR(36) NOT NULL,
            name VARCHAR(190) NOT NULL,
            CONSTRAINT fk_groups_stage FOREIGN KEY (stage_id) REFERENCES tournament_stages(id)
        ) $engine",

        "CREATE TABLE IF NOT EXISTS group_teams (
            group_id VARCHAR(36) NOT NULL,
            team_id VARCHAR(36) NOT NULL,
            wins INT NOT NULL DEFAULT 0,
            losses INT NOT NULL DEFAULT 0,
            draws INT NOT NULL DEFAULT 0,
            points INT NOT NULL DEFAULT 0,
            PRIMARY KEY (group_id, team_id),
            CONSTRAINT fk_gt_group FOREIGN KEY (group_id) REFERENCES `groups`(id),
            CONSTRAINT fk_gt_team FOREIGN KEY (team_id) REFERENCES teams(id)
        ) $engine",

        "CREATE TABLE IF NOT EXISTS matches (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            stage_id VARCHAR(36) NULL,
            group_id VARCHAR(36) NULL,
            round INT NULL,
            match_index INT NULL,
            team1_id VARCHAR(36) NULL,
            team2_id VARCHAR(36) NULL,
            team1_score INT NOT NULL DEFAULT 0,
            team2_score INT NOT NULL DEFAULT 0,
            winner_id VARCHAR(36) NULL,
            status ENUM('pending','live','completed','walkover') NOT NULL DEFAULT 'pending',
            scheduled_at DATETIME NULL,
            completed_at DATETIME NULL,
            bracket_round INT NULL,
            bracket_position INT NULL,
            CONSTRAINT fk_matches_stage FOREIGN KEY (stage_id) REFERENCES tournament_stages(id),
            CONSTRAINT fk_matches_group FOREIGN KEY (group_id) REFERENCES `groups`(id),
            CONSTRAINT fk_matches_t1 FOREIGN KEY (team1_id) REFERENCES teams(id),
            CONSTRAINT fk_matches_t2 FOREIGN KEY (team2_id) REFERENCES teams(id),
            CONSTRAINT fk_matches_winner FOREIGN KEY (winner_id) REFERENCES teams(id)
        ) $engine",

        "CREATE TABLE IF NOT EXISTS news (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            content MEDIUMTEXT NOT NULL,
            image_url VARCHAR(512) NOT NULL DEFAULT '',
            author VARCHAR(190) NOT NULL DEFAULT 'Loolish Media Group',
            is_featured TINYINT NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) $engine",

        "CREATE TABLE IF NOT EXISTS schedule (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            event_name VARCHAR(255) NOT NULL,
            event_type ENUM('local','regional','finals') NULL,
            stage_id VARCHAR(36) NULL,
            city VARCHAR(190) NULL,
            cafe_id VARCHAR(36) NULL,
            date VARCHAR(32) NOT NULL,
            `time` VARCHAR(32) NOT NULL DEFAULT '',
            status ENUM('upcoming','live','completed') NOT NULL DEFAULT 'upcoming',
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_schedule_stage FOREIGN KEY (stage_id) REFERENCES tournament_stages(id),
            CONSTRAINT fk_schedule_cafe FOREIGN KEY (cafe_id) REFERENCES cafes(id)
        ) $engine",

        "CREATE TABLE IF NOT EXISTS hall_of_fame (
            id VARCHAR(36) NOT NULL PRIMARY KEY,
            season INT NOT NULL,
            team_id VARCHAR(36) NULL,
            player_id VARCHAR(36) NULL,
            award VARCHAR(190) NOT NULL,
            description TEXT NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_hof_team FOREIGN KEY (team_id) REFERENCES teams(id),
            CONSTRAINT fk_hof_player FOREIGN KEY (player_id) REFERENCES players(id)
        ) $engine",

        "CREATE TABLE IF NOT EXISTS tournament_info (
            `key` VARCHAR(64) NOT NULL PRIMARY KEY,
            value TEXT NULL
        ) $engine",

        "CREATE TABLE IF NOT EXISTS schema_migrations (
            version INT NOT NULL PRIMARY KEY,
            applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) $engine",
    );
}

function ric_seed(PDO $pdo, $adminUser, $adminPass) {
    $regions = (int)$pdo->query('SELECT COUNT(*) FROM regions')->fetchColumn();
    if ($regions === 0) {
        $ins = $pdo->prepare('INSERT INTO regions (id, name, cities) VALUES (?, ?, ?)');
        $map = array(
            'Nord' => array('Cluj-Napoca','Oradea','Baia Mare','Satu Mare','Bistrița','Suceava','Botoșani','Piatra Neamț','Iași','Bacău'),
            'Sud' => array('București','Craiova','Pitești','Ploiești','Giurgiu','Alexandria','Târgu Jiu','Drobeta-Turnu Severin','Fetești','Slobozia'),
            'Est' => array('Constanța','Galați','Brăila','Buzău','Focșani','Tulcea','Mangalia','Huși','Bârlad','Vaslui'),
            'Vest' => array('Timișoara','Arad','Lugoj','Reghin','Alba Iulia','Sibiu','Brașov','Târgu Mureș','Miercurea Ciuc','Dej'),
        );
        foreach ($map as $name => $cities) {
            $ins->execute(array(ric_uuid(), $name, json_encode($cities, JSON_UNESCAPED_UNICODE)));
        }
    }

    $info = (int)$pdo->query('SELECT COUNT(*) FROM tournament_info')->fetchColumn();
    if ($info === 0) {
        $ins = $pdo->prepare('INSERT INTO tournament_info (`key`, value) VALUES (?, ?)');
        $rows = array(
            'name' => 'RIC League',
            'full_name' => 'Romanian Internet Cafe League',
            'organizer' => 'Loolish Media Group',
            'motto' => 'Every City. One Champion.',
            'status' => 'registration',
            'season' => '1',
            'final_city' => 'Timișoara',
            'final_venue' => 'RIC Arena Timișoara',
            'max_teams_per_cafe' => '3',
        );
        foreach ($rows as $key => $value) {
            $ins->execute(array($key, $value));
        }
    }

    $hash = password_hash($adminPass, PASSWORD_BCRYPT);
    $find = $pdo->prepare('SELECT id FROM admins WHERE username = ?');
    $find->execute(array($adminUser));
    $existing = $find->fetch();
    if ($existing) {
        $upd = $pdo->prepare('UPDATE admins SET password = ? WHERE id = ?');
        $upd->execute(array($hash, $existing['id']));
    } else {
        $add = $pdo->prepare('INSERT INTO admins (id, username, password) VALUES (?, ?, ?)');
        $add->execute(array(ric_uuid(), $adminUser, $hash));
    }
}
