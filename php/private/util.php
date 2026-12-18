<?php

if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)) {
    http_response_code(403);
    exit;
}

function ric_uuid() {
    $bytes = random_bytes(16);
    $bytes[6] = chr(ord($bytes[6]) & 0x0f | 0x40);
    $bytes[8] = chr(ord($bytes[8]) & 0x3f | 0x80);
    $hex = bin2hex($bytes);
    return substr($hex, 0, 8) . '-' . substr($hex, 8, 4) . '-' . substr($hex, 12, 4) . '-' . substr($hex, 16, 4) . '-' . substr($hex, 20, 12);
}

function ric_slugify($text) {
    $text = (string)$text;
    if (class_exists('Normalizer')) {
        $text = normalizer_normalize($text, Normalizer::FORM_D);
        $text = preg_replace('/\p{Mn}/u', '', $text);
    } elseif (function_exists('iconv')) {
        $converted = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
        if ($converted !== false) {
            $text = $converted;
        }
    }
    $text = strtolower($text);
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    return trim($text, '-');
}

function ric_json_body() {
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return array();
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : array();
}

function ric_json($data, $code) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function ric_lang() {
    if (isset($_COOKIE['ric_lang']) && ($_COOKIE['ric_lang'] === 'en' || $_COOKIE['ric_lang'] === 'ro')) {
        return $_COOKIE['ric_lang'];
    }
    if (!empty($_SERVER['HTTP_ACCEPT_LANGUAGE'])) {
        $first = strtolower(trim(explode(';', explode(',', $_SERVER['HTTP_ACCEPT_LANGUAGE'])[0])[0]));
        if (strpos($first, 'en') === 0) {
            return 'en';
        }
    }
    return 'ro';
}

function ric_fail($code, $status) {
    $messages = array(
        'not_installed' => array('ro' => 'Aplicatia nu este instalata', 'en' => 'The site is not installed yet'),
        'bad_config' => array('ro' => 'Configuratie incompleta', 'en' => 'Incomplete configuration'),
        'invalid_credentials' => array('ro' => 'Credentiale invalide', 'en' => 'Invalid credentials'),
        'missing_fields' => array('ro' => 'Campuri obligatorii lipsa', 'en' => 'Required fields are missing'),
        'email_taken' => array('ro' => 'Email deja folosit', 'en' => 'Email is already used'),
        'cafe_missing' => array('ro' => 'Cafe negasita', 'en' => 'Cafe not found'),
        'token_required' => array('ro' => 'Token necesar', 'en' => 'Token required'),
        'token_invalid' => array('ro' => 'Token invalid', 'en' => 'Invalid token'),
        'forbidden' => array('ro' => 'Acces interzis', 'en' => 'Access denied'),
        'team_missing' => array('ro' => 'Echipa negasita', 'en' => 'Team not found'),
        'player_missing' => array('ro' => 'Jucator negasit', 'en' => 'Player not found'),
        'stage_missing' => array('ro' => 'Stage negasit', 'en' => 'Stage not found'),
        'not_enough_teams' => array('ro' => 'Echipe insuficiente', 'en' => 'Not enough teams'),
        'match_missing' => array('ro' => 'Meci negasit', 'en' => 'Match not found'),
        'server_error' => array('ro' => 'Eroare server', 'en' => 'Server error'),
        'not_found' => array('ro' => 'Negasit', 'en' => 'Not found'),
    );
    $lang = ric_lang();
    $text = isset($messages[$code][$lang]) ? $messages[$code][$lang] : $code;
    ric_json(array('error' => $text, 'code' => $code), $status);
}

function ric_int_columns() {
    return array(
        'capacity', 'is_active', 'is_official_venue', 'championships',
        'team_count', 'player_count', 'wins', 'losses', 'draws', 'points',
        'is_substitute', 'mvp_points', 'matches_played', 'seasons_played',
        'stage_order', 'round', 'match_index', 'team1_score', 'team2_score',
        'bracket_round', 'bracket_position', 'is_featured', 'season',
    );
}

function ric_normalize($row) {
    if (!is_array($row)) {
        return $row;
    }
    $ints = array_flip(ric_int_columns());
    foreach ($row as $key => $value) {
        if ($value === null || !isset($ints[$key])) {
            continue;
        }
        if (is_bool($value)) {
            $row[$key] = $value ? 1 : 0;
            continue;
        }
        if (is_numeric($value)) {
            $row[$key] = (int)$value;
        }
    }
    return $row;
}

function ric_normalize_list($rows) {
    $out = array();
    foreach ($rows as $row) {
        $out[] = ric_normalize($row);
    }
    return $out;
}

function ric_bearer() {
    $header = '';
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        $header = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $headers = getallheaders();
        if (is_array($headers)) {
            foreach ($headers as $name => $value) {
                if (strcasecmp($name, 'Authorization') === 0) {
                    $header = $value;
                    break;
                }
            }
        }
    }
    if (stripos($header, 'Bearer ') === 0) {
        return trim(substr($header, 7));
    }
    return '';
}
