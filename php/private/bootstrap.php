<?php

if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)) {
    http_response_code(403);
    exit;
}

require_once __DIR__ . '/util.php';
require_once __DIR__ . '/jwt.php';

ini_set('display_errors', '0');
error_reporting(E_ALL);

function ric_config_path() {
    return __DIR__ . '/config.php';
}

function ric_config() {
    static $config = null;
    if ($config !== null) {
        return $config;
    }
    $path = ric_config_path();
    if (!is_file($path)) {
        ric_json(array('error' => 'Aplicatia nu este instalata'), 503);
    }
    $loaded = require $path;
    if (!is_array($loaded) || empty($loaded['jwt_secret'])) {
        ric_json(array('error' => 'Configuratie incompleta'), 500);
    }
    $config = $loaded;
    return $config;
}

function ric_pdo_from($cfg) {
    $host = isset($cfg['db_host']) ? $cfg['db_host'] : 'localhost';
    $port = 3306;
    if (substr_count($host, ':') === 1) {
        $parts = explode(':', $host, 2);
        $host = $parts[0];
        $port = (int)$parts[1];
    }
    $dsn = 'mysql:host=' . $host . ';port=' . $port . ';dbname=' . $cfg['db_name'] . ';charset=utf8mb4';
    return new PDO($dsn, $cfg['db_user'], $cfg['db_pass'], array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ));
}

function ric_db() {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = ric_pdo_from(ric_config());
    }
    return $pdo;
}

function ric_all($sql, $params = array()) {
    $stmt = ric_db()->prepare($sql);
    $stmt->execute($params);
    return ric_normalize_list($stmt->fetchAll());
}

function ric_one($sql, $params = array()) {
    $stmt = ric_db()->prepare($sql);
    $stmt->execute($params);
    $row = $stmt->fetch();
    return $row ? ric_normalize($row) : null;
}

function ric_exec($sql, $params = array()) {
    $stmt = ric_db()->prepare($sql);
    $stmt->execute($params);
    return $stmt;
}

function ric_require_role($role) {
    $token = ric_bearer();
    if ($token === '') {
        ric_json(array('error' => 'Token necesar'), 401);
    }
    $payload = jwt_decode($token, ric_config()['jwt_secret']);
    if (!is_array($payload) || empty($payload['role']) || empty($payload['id'])) {
        ric_json(array('error' => 'Token invalid'), 401);
    }
    if ($payload['role'] !== $role) {
        ric_json(array('error' => 'Acces interzis'), 403);
    }
    return $payload;
}

function ric_info() {
    $rows = ric_all('SELECT `key`, value FROM tournament_info');
    $out = array();
    foreach ($rows as $row) {
        $out[$row['key']] = $row['value'];
    }
    return $out;
}

function ric_update_group_standings($groupId) {
    $matches = ric_all("SELECT * FROM matches WHERE group_id = ? AND status IN ('completed','walkover')", array($groupId));
    $members = ric_all('SELECT team_id FROM group_teams WHERE group_id = ?', array($groupId));
    $stats = array();
    foreach ($members as $member) {
        $stats[$member['team_id']] = array('w' => 0, 'l' => 0, 'd' => 0, 'p' => 0);
    }
    foreach ($matches as $match) {
        if (empty($match['winner_id'])) {
            if (isset($stats[$match['team1_id']])) {
                $stats[$match['team1_id']]['d']++;
                $stats[$match['team1_id']]['p']++;
            }
            if (isset($stats[$match['team2_id']])) {
                $stats[$match['team2_id']]['d']++;
                $stats[$match['team2_id']]['p']++;
            }
        } else {
            $winner = $match['winner_id'];
            $loser = $winner === $match['team1_id'] ? $match['team2_id'] : $match['team1_id'];
            if (isset($stats[$winner])) {
                $stats[$winner]['w']++;
                $stats[$winner]['p'] += 3;
            }
            if (isset($stats[$loser])) {
                $stats[$loser]['l']++;
            }
        }
    }
    $upd = ric_db()->prepare('UPDATE group_teams SET wins = ?, losses = ?, draws = ?, points = ? WHERE group_id = ? AND team_id = ?');
    foreach ($stats as $teamId => $stat) {
        $upd->execute(array($stat['w'], $stat['l'], $stat['d'], $stat['p'], $groupId, $teamId));
    }
}
