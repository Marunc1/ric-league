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
