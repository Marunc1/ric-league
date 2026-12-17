<?php

if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)) {
    http_response_code(403);
    exit;
}

function b64url_encode($raw) {
    return rtrim(strtr(base64_encode($raw), '+/', '-_'), '=');
}

function b64url_decode($data) {
    $data = strtr($data, '-_', '+/');
    $pad = strlen($data) % 4;
    if ($pad) {
        $data .= str_repeat('=', 4 - $pad);
    }
    return base64_decode($data, true);
}

function jwt_encode($payload, $secret) {
    $now = time();
    $payload['iat'] = $now;
    $payload['exp'] = $now + 86400;
    $header = b64url_encode(json_encode(array('alg' => 'HS256', 'typ' => 'JWT')));
    $body = b64url_encode(json_encode($payload));
    $sig = b64url_encode(hash_hmac('sha256', $header . '.' . $body, $secret, true));
    return $header . '.' . $body . '.' . $sig;
}

function jwt_decode($token, $secret) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }
    $headerJson = b64url_decode($parts[0]);
    $payloadJson = b64url_decode($parts[1]);
    if ($headerJson === false || $payloadJson === false) {
        return null;
    }
    $header = json_decode($headerJson, true);
    $payload = json_decode($payloadJson, true);
    if (!is_array($header) || !is_array($payload)) {
        return null;
    }
    if (!isset($header['alg']) || $header['alg'] !== 'HS256') {
        return null;
    }
    $expected = b64url_encode(hash_hmac('sha256', $parts[0] . '.' . $parts[1], $secret, true));
    if (!hash_equals($expected, $parts[2])) {
        return null;
    }
    if (isset($payload['exp']) && time() >= (int)$payload['exp']) {
        return null;
    }
    return $payload;
}
