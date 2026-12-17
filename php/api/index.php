<?php

require_once __DIR__ . '/../private/bootstrap.php';

$method = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';
$uri = isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/';
$path = parse_url($uri, PHP_URL_PATH);
$path = preg_replace('#^/api#', '', $path);
$path = '/' . trim($path, '/');
if ($path === '/') {
    $path = '/';
}
$body = ric_json_body();

try {
    ric_dispatch($method, $path, $body);
} catch (Throwable $e) {
    error_log('RIC API: ' . $e->getMessage());
    ric_json(array('error' => 'Eroare server'), 500);
}

function ric_dispatch($method, $path, $body) {
    if ($method === 'POST' && $path === '/auth/admin/login') {
        $username = isset($body['username']) ? $body['username'] : '';
        $password = isset($body['password']) ? $body['password'] : '';
        $admin = ric_one('SELECT * FROM admins WHERE username = ?', array($username));
        if (!$admin || !password_verify($password, $admin['password'])) {
            ric_json(array('error' => 'Credentiale invalide'), 401);
        }
        $token = jwt_encode(array('id' => $admin['id'], 'role' => 'admin'), ric_config()['jwt_secret']);
        ric_json(array('token' => $token, 'username' => $admin['username']), 200);
    }

    if ($method === 'POST' && $path === '/auth/cafe/register') {
        $name = isset($body['name']) ? trim($body['name']) : '';
        $city = isset($body['city']) ? trim($body['city']) : '';
        $regionId = isset($body['region_id']) ? $body['region_id'] : '';
        $email = isset($body['email']) ? trim($body['email']) : '';
        $password = isset($body['password']) ? $body['password'] : '';
        if ($name === '' || $city === '' || $regionId === '' || $email === '' || $password === '') {
            ric_json(array('error' => 'Campuri obligatorii lipsa'), 400);
        }
        if (ric_one('SELECT id FROM cafes WHERE email = ?', array($email))) {
            ric_json(array('error' => 'Email deja folosit'), 400);
        }
        $id = ric_uuid();
        $slug = ric_slugify($name);
        $capacity = !empty($body['capacity']) ? (int)$body['capacity'] : 30;
        ric_exec(
            'INSERT INTO cafes (id, name, slug, city, region_id, address, phone, email, password, capacity) VALUES (?,?,?,?,?,?,?,?,?,?)',
            array(
                $id, $name, $slug, $city, $regionId,
                isset($body['address']) ? $body['address'] : '',
                isset($body['phone']) ? $body['phone'] : '',
                $email,
                password_hash($password, PASSWORD_BCRYPT),
                $capacity,
            )
        );
        $token = jwt_encode(array('id' => $id, 'role' => 'cafe'), ric_config()['jwt_secret']);
        ric_json(array('token' => $token, 'cafe' => array(
            'id' => $id, 'name' => $name, 'slug' => $slug, 'city' => $city, 'email' => $email,
        )), 200);
    }

    if ($method === 'POST' && $path === '/auth/cafe/login') {
        $email = isset($body['email']) ? $body['email'] : '';
        $password = isset($body['password']) ? $body['password'] : '';
        $cafe = ric_one('SELECT * FROM cafes WHERE email = ?', array($email));
        if (!$cafe || !password_verify($password, $cafe['password'])) {
            ric_json(array('error' => 'Credentiale invalide'), 401);
        }
        $token = jwt_encode(array('id' => $cafe['id'], 'role' => 'cafe'), ric_config()['jwt_secret']);
        ric_json(array('token' => $token, 'cafe' => array(
            'id' => $cafe['id'],
            'name' => $cafe['name'],
            'slug' => $cafe['slug'],
            'city' => $cafe['city'],
            'email' => $cafe['email'],
        )), 200);
    }

    if ($method === 'GET' && $path === '/regions') {
        ric_json(ric_all('SELECT * FROM regions ORDER BY name'), 200);
    }

    if ($method === 'GET' && $path === '/cafes') {
        ric_json(ric_all(
            "SELECT c.*, r.name AS region_name,
                (SELECT COUNT(*) FROM teams WHERE cafe_id = c.id AND status = 'approved') AS team_count,
                (SELECT COUNT(*) FROM players WHERE cafe_id = c.id) AS player_count
             FROM cafes c LEFT JOIN regions r ON c.region_id = r.id ORDER BY c.name"
        ), 200);
    }

    if ($method === 'GET' && preg_match('#^/cafes/([^/]+)$#', $path, $m)) {
        $cafe = ric_one(
            "SELECT c.*, r.name AS region_name,
                (SELECT COUNT(*) FROM teams WHERE cafe_id = c.id AND status = 'approved') AS team_count,
                (SELECT COUNT(*) FROM players WHERE cafe_id = c.id) AS player_count
             FROM cafes c LEFT JOIN regions r ON c.region_id = r.id WHERE c.slug = ?",
            array($m[1])
        );
        if (!$cafe) {
            ric_json(array('error' => 'Cafe negasita'), 404);
        }
        $cafe['teams'] = ric_all("SELECT * FROM teams WHERE cafe_id = ? AND status = 'approved'", array($cafe['id']));
        $cafe['players'] = ric_all('SELECT * FROM players WHERE cafe_id = ?', array($cafe['id']));
        $cafe['upcoming_events'] = ric_all("SELECT * FROM schedule WHERE cafe_id = ? AND status = 'upcoming' ORDER BY date LIMIT 5", array($cafe['id']));
        ric_json($cafe, 200);
    }

    if ($method === 'PUT' && preg_match('#^/cafes/([^/]+)/toggle$#', $path, $m)) {
        ric_require_role('admin');
        ric_exec('UPDATE cafes SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = ?', array($m[1]));
        ric_json(array('success' => true), 200);
    }

    if ($method === 'POST' && $path === '/teams') {
        $auth = ric_require_role('cafe');
        $name = isset($body['name']) ? trim($body['name']) : '';
        $captainName = isset($body['captainName']) ? trim($body['captainName']) : '';
        $captainEmail = isset($body['captainEmail']) ? trim($body['captainEmail']) : '';
        if ($name === '' || $captainName === '' || $captainEmail === '') {
            ric_json(array('error' => 'Campuri obligatorii lipsa'), 400);
        }
        $cafe = ric_one('SELECT * FROM cafes WHERE id = ?', array($auth['id']));
        if (!$cafe) {
            ric_json(array('error' => 'Cafe negasita'), 404);
        }
        $id = ric_uuid();
        $slug = ric_slugify($name);
        $pdo = ric_db();
        $pdo->beginTransaction();
        ric_exec(
            'INSERT INTO teams (id, name, slug, cafe_id, city, captain_name, captain_email, coach_name, coach_email) VALUES (?,?,?,?,?,?,?,?,?)',
            array(
                $id, $name, $slug, $auth['id'], $cafe['city'], $captainName, $captainEmail,
                isset($body['coachName']) ? $body['coachName'] : '',
                isset($body['coachEmail']) ? $body['coachEmail'] : '',
            )
        );
        $roles = array('top', 'jungle', 'mid', 'adc', 'support');
        if (!empty($body['players']) && is_array($body['players'])) {
            $ins = $pdo->prepare('INSERT INTO players (id, summoner_name, riot_id, team_id, cafe_id, role, main_role, rank) VALUES (?,?,?,?,?,?,?,?)');
            $i = 0;
            foreach ($body['players'] as $player) {
                $role = !empty($player['role']) ? $player['role'] : (isset($roles[$i]) ? $roles[$i] : null);
                $ins->execute(array(
                    ric_uuid(),
                    isset($player['summonerName']) ? $player['summonerName'] : '',
                    isset($player['riotId']) ? $player['riotId'] : '',
                    $id,
                    $auth['id'],
                    $role,
                    $role ? $role : '',
                    !empty($player['rank']) ? $player['rank'] : 'Unranked',
                ));
                $i++;
            }
        }
        $pdo->commit();
        ric_json(array('id' => $id, 'name' => $name, 'slug' => $slug), 200);
    }

    if ($method === 'GET' && $path === '/teams') {
        $sql = 'SELECT t.*, c.name AS cafe_name, c.slug AS cafe_slug, c.city AS cafe_city, c.logo_url AS cafe_logo
                FROM teams t JOIN cafes c ON t.cafe_id = c.id WHERE 1=1';
        $params = array();
        if (!empty($_GET['cafe_id'])) {
            $sql .= ' AND t.cafe_id = ?';
            $params[] = $_GET['cafe_id'];
        }
        if (!empty($_GET['status'])) {
            $sql .= ' AND t.status = ?';
            $params[] = $_GET['status'];
        }
        if (!empty($_GET['city'])) {
            $sql .= ' AND t.city = ?';
            $params[] = $_GET['city'];
        }
        $sql .= ' ORDER BY t.points DESC, t.name';
        ric_json(ric_all($sql, $params), 200);
    }

    if ($method === 'GET' && preg_match('#^/teams/([^/]+)$#', $path, $m)) {
        $team = ric_one(
            'SELECT t.*, c.name AS cafe_name, c.slug AS cafe_slug, c.logo_url AS cafe_logo, c.city AS cafe_city
             FROM teams t JOIN cafes c ON t.cafe_id = c.id WHERE t.slug = ?',
            array($m[1])
        );
        if (!$team) {
            ric_json(array('error' => 'Echipa negasita'), 404);
        }
        $team['roster'] = ric_all('SELECT * FROM players WHERE team_id = ? ORDER BY role', array($team['id']));
        $team['recent_matches'] = ric_all(
            'SELECT m.*, t1.name AS team1_name, t2.name AS team2_name
             FROM matches m
             LEFT JOIN teams t1 ON m.team1_id = t1.id
             LEFT JOIN teams t2 ON m.team2_id = t2.id
             WHERE (m.team1_id = ? OR m.team2_id = ?) AND m.status = \'completed\'
             ORDER BY m.completed_at DESC LIMIT 10',
            array($team['id'], $team['id'])
        );
        ric_json($team, 200);
    }

    if ($method === 'PUT' && preg_match('#^/teams/([^/]+)/status$#', $path, $m)) {
        ric_require_role('admin');
        $status = isset($body['status']) ? $body['status'] : '';
        ric_exec('UPDATE teams SET status = ? WHERE id = ?', array($status, $m[1]));
        ric_json(array('success' => true), 200);
    }

    if ($method === 'GET' && $path === '/players') {
        $sql = 'SELECT p.*, t.name AS team_name, t.slug AS team_slug, c.name AS cafe_name, c.slug AS cafe_slug, c.city AS cafe_city
                FROM players p
                LEFT JOIN teams t ON p.team_id = t.id
                LEFT JOIN cafes c ON p.cafe_id = c.id WHERE 1=1';
        $params = array();
        if (!empty($_GET['team_id'])) {
            $sql .= ' AND p.team_id = ?';
            $params[] = $_GET['team_id'];
        }
        if (!empty($_GET['cafe_id'])) {
            $sql .= ' AND p.cafe_id = ?';
            $params[] = $_GET['cafe_id'];
        }
        if (!empty($_GET['role'])) {
            $sql .= ' AND p.role = ?';
            $params[] = $_GET['role'];
        }
        $sql .= ' ORDER BY p.mvp_points DESC, p.wins DESC';
        ric_json(ric_all($sql, $params), 200);
    }

    if ($method === 'GET' && preg_match('#^/players/([^/]+)$#', $path, $m)) {
        $player = ric_one(
            'SELECT p.*, t.name AS team_name, t.slug AS team_slug, c.name AS cafe_name, c.slug AS cafe_slug, c.city AS cafe_city
             FROM players p
             LEFT JOIN teams t ON p.team_id = t.id
             LEFT JOIN cafes c ON p.cafe_id = c.id
             WHERE p.id = ?',
            array($m[1])
        );
        if (!$player) {
            ric_json(array('error' => 'Jucator negasit'), 404);
        }
        $player['match_history'] = ric_all(
            'SELECT m.*, t1.name AS team1_name, t2.name AS team2_name
             FROM matches m
             LEFT JOIN teams t1 ON m.team1_id = t1.id
             LEFT JOIN teams t2 ON m.team2_id = t2.id
             WHERE (m.team1_id = ? OR m.team2_id = ?) AND m.status = \'completed\'
             ORDER BY m.completed_at DESC LIMIT 20',
            array($player['team_id'], $player['team_id'])
        );
        $player['awards'] = ric_all('SELECT * FROM hall_of_fame WHERE player_id = ?', array($player['id']));
        ric_json($player, 200);
    }

    if ($method === 'PUT' && preg_match('#^/players/([^/]+)$#', $path, $m)) {
        ric_require_role('admin');
        $sets = array();
        $params = array();
        if (array_key_exists('rank', $body)) {
            $sets[] = 'rank = ?';
            $params[] = $body['rank'];
        }
        if (array_key_exists('riot_id', $body)) {
            $sets[] = 'riot_id = ?';
            $params[] = $body['riot_id'];
        }
        if (array_key_exists('mvp_points', $body)) {
            $sets[] = 'mvp_points = ?';
            $params[] = $body['mvp_points'];
        }
        if ($sets) {
            $params[] = $m[1];
            ric_exec('UPDATE players SET ' . implode(', ', $sets) . ' WHERE id = ?', $params);
        }
        ric_json(array('success' => true), 200);
    }

    if ($method === 'GET' && $path === '/stages') {
        ric_json(ric_all('SELECT * FROM tournament_stages ORDER BY stage_order'), 200);
    }

    if ($method === 'POST' && $path === '/stages') {
        ric_require_role('admin');
        $id = ric_uuid();
        $name = isset($body['name']) ? $body['name'] : '';
        $type = isset($body['type']) ? $body['type'] : '';
        $order = !empty($body['stageOrder']) ? (int)$body['stageOrder'] : 1;
        ric_exec('INSERT INTO tournament_stages (id, name, type, stage_order) VALUES (?,?,?,?)', array($id, $name, $type, $order));
        ric_json(array('id' => $id, 'name' => $name), 200);
    }

    if ($method === 'PUT' && preg_match('#^/stages/([^/]+)/activate$#', $path, $m)) {
        ric_require_role('admin');
        ric_exec("UPDATE tournament_stages SET status = 'active' WHERE id = ?", array($m[1]));
        ric_json(array('success' => true), 200);
    }

    if ($method === 'POST' && preg_match('#^/stages/([^/]+)/generate-bracket$#', $path, $m)) {
        ric_require_role('admin');
        $stage = ric_one('SELECT * FROM tournament_stages WHERE id = ?', array($m[1]));
        if (!$stage) {
            ric_json(array('error' => 'Stage negasit'), 404);
        }
        $approved = ric_all("SELECT id FROM teams WHERE status = 'approved' ORDER BY RAND()");
        if (count($approved) < 2) {
            ric_json(array('error' => 'Echipe insuficiente'), 400);
        }
        $pdo = ric_db();
        $pdo->beginTransaction();
        ric_exec('DELETE FROM matches WHERE stage_id = ?', array($stage['id']));
        $round = 1;
        $current = array();
        foreach ($approved as $team) {
            $current[] = $team['id'];
        }
        while (count($current) >= 2) {
            $count = count($current);
            for ($i = 0; $i < $count; $i += 2) {
                $t1 = $current[$i];
                $t2 = isset($current[$i + 1]) ? $current[$i + 1] : null;
                $mid = ric_uuid();
                $index = (int)($i / 2);
                if ($t2) {
                    ric_exec(
                        'INSERT INTO matches (id, stage_id, round, match_index, team1_id, team2_id, status, bracket_round, bracket_position) VALUES (?,?,?,?,?,?,?,?,?)',
                        array($mid, $stage['id'], $round, $index, $t1, $t2, 'pending', $round, $index)
                    );
                } else {
                    ric_exec(
                        "INSERT INTO matches (id, stage_id, round, match_index, team1_id, status, winner_id, bracket_round, bracket_position) VALUES (?,?,?,?,?,'walkover',?,?,?)",
                        array($mid, $stage['id'], $round, $index, $t1, $t1, $round, $index)
                    );
                }
            }
            $winners = ric_all('SELECT winner_id FROM matches WHERE stage_id = ? AND bracket_round = ? AND winner_id IS NOT NULL', array($stage['id'], $round));
            $current = array();
            foreach ($winners as $winner) {
                $current[] = $winner['winner_id'];
            }
            $round++;
        }
        $pdo->commit();
        ric_json(array('rounds' => $round - 1, 'teams' => count($approved)), 200);
    }

    if ($method === 'GET' && $path === '/matches') {
        $sql = 'SELECT m.*, t1.name AS team1_name, t1.slug AS team1_slug, t2.name AS team2_name, t2.slug AS team2_slug,
                       c1.name AS cafe1_name, c2.name AS cafe2_name
                FROM matches m
                LEFT JOIN teams t1 ON m.team1_id = t1.id
                LEFT JOIN teams t2 ON m.team2_id = t2.id
                LEFT JOIN cafes c1 ON t1.cafe_id = c1.id
                LEFT JOIN cafes c2 ON t2.cafe_id = c2.id
                WHERE 1=1';
        $params = array();
        if (!empty($_GET['stage_id'])) {
            $sql .= ' AND m.stage_id = ?';
            $params[] = $_GET['stage_id'];
        }
        if (!empty($_GET['status'])) {
            $sql .= ' AND m.status = ?';
            $params[] = $_GET['status'];
        }
        $sql .= ' ORDER BY m.scheduled_at DESC, m.bracket_round';
        ric_json(ric_all($sql, $params), 200);
    }

    if ($method === 'PUT' && preg_match('#^/matches/([^/]+)/start$#', $path, $m)) {
        ric_require_role('admin');
        $match = ric_one('SELECT * FROM matches WHERE id = ?', array($m[1]));
        if (!$match) {
            ric_json(array('error' => 'Meci negasit'), 404);
        }
        ric_exec("UPDATE matches SET status = 'live' WHERE id = ?", array($m[1]));
        ric_json(array('success' => true), 200);
    }

    if ($method === 'PUT' && preg_match('#^/matches/([^/]+)/score$#', $path, $m)) {
        ric_require_role('admin');
        $match = ric_one('SELECT * FROM matches WHERE id = ?', array($m[1]));
        if (!$match) {
            ric_json(array('error' => 'Meci negasit'), 404);
        }
        $s1 = isset($body['team1Score']) ? (int)$body['team1Score'] : 0;
        $s2 = isset($body['team2Score']) ? (int)$body['team2Score'] : 0;
        $winnerId = null;
        if ($s1 > $s2) {
            $winnerId = $match['team1_id'];
        } elseif ($s2 > $s1) {
            $winnerId = $match['team2_id'];
        }
        ric_exec(
            "UPDATE matches SET team1_score = ?, team2_score = ?, winner_id = ?, status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE id = ?",
            array($s1, $s2, $winnerId, $m[1])
        );
        if ($winnerId) {
            ric_exec('UPDATE teams SET wins = wins + 1 WHERE id = ?', array($winnerId));
            $loserId = $winnerId === $match['team1_id'] ? $match['team2_id'] : $match['team1_id'];
            if ($loserId) {
                ric_exec('UPDATE teams SET losses = losses + 1 WHERE id = ?', array($loserId));
            }
        }
        if (!empty($match['group_id'])) {
            ric_update_group_standings($match['group_id']);
        }
        ric_json(array('success' => true, 'winnerId' => $winnerId), 200);
    }

    if ($method === 'GET' && preg_match('#^/bracket/([^/]+)$#', $path, $m)) {
        $stage = ric_one('SELECT * FROM tournament_stages WHERE id = ?', array($m[1]));
        if (!$stage) {
            ric_json(array('error' => 'Stage negasit'), 404);
        }
        $matches = ric_all(
            'SELECT m.*, t1.name AS team1_name, t2.name AS team2_name
             FROM matches m
             LEFT JOIN teams t1 ON m.team1_id = t1.id
             LEFT JOIN teams t2 ON m.team2_id = t2.id
             WHERE m.stage_id = ?
             ORDER BY m.bracket_round, m.bracket_position',
            array($m[1])
        );
        $rounds = array();
        foreach ($matches as $match) {
            $round = $match['bracket_round'] !== null ? (int)$match['bracket_round'] : 0;
            if (!isset($rounds[$round])) {
                $rounds[$round] = array();
            }
            $rounds[$round][] = $match;
        }
        ric_json(array('stage' => $stage, 'rounds' => (object)$rounds), 200);
    }

    if ($method === 'GET' && $path === '/standings') {
        ric_json(ric_all(
            "SELECT t.*, c.name AS cafe_name, c.slug AS cafe_slug
             FROM teams t JOIN cafes c ON t.cafe_id = c.id
             WHERE t.status = 'approved'
             ORDER BY t.points DESC, t.wins DESC, t.losses ASC"
        ), 200);
    }

    if ($method === 'GET' && $path === '/news') {
        ric_json(ric_all('SELECT * FROM news ORDER BY is_featured DESC, created_at DESC'), 200);
    }

    if ($method === 'POST' && $path === '/news') {
        ric_require_role('admin');
        $id = ric_uuid();
        ric_exec(
            'INSERT INTO news (id, title, content, image_url, is_featured) VALUES (?,?,?,?,?)',
            array(
                $id,
                isset($body['title']) ? $body['title'] : '',
                isset($body['content']) ? $body['content'] : '',
                isset($body['image_url']) ? $body['image_url'] : '',
                !empty($body['is_featured']) ? 1 : 0,
            )
        );
        ric_json(array('id' => $id), 200);
    }

    if ($method === 'GET' && $path === '/schedule') {
        ric_json(ric_all(
            'SELECT s.*, c.name AS cafe_name, c.slug AS cafe_slug
             FROM schedule s LEFT JOIN cafes c ON s.cafe_id = c.id
             ORDER BY s.date, s.`time`'
        ), 200);
    }

    if ($method === 'POST' && $path === '/schedule') {
        ric_require_role('admin');
        $id = ric_uuid();
        ric_exec(
            'INSERT INTO schedule (id, event_name, event_type, stage_id, city, cafe_id, date, `time`) VALUES (?,?,?,?,?,?,?,?)',
            array(
                $id,
                isset($body['event_name']) ? $body['event_name'] : '',
                !empty($body['event_type']) ? $body['event_type'] : 'local',
                !empty($body['stage_id']) ? $body['stage_id'] : null,
                isset($body['city']) ? $body['city'] : '',
                !empty($body['cafe_id']) ? $body['cafe_id'] : null,
                isset($body['date']) ? $body['date'] : '',
                isset($body['time']) ? $body['time'] : '',
            )
        );
        ric_json(array('id' => $id), 200);
    }

    if ($method === 'GET' && $path === '/hall-of-fame') {
        $sql = 'SELECT h.*, t.name AS team_name, t.slug AS team_slug, p.summoner_name
                FROM hall_of_fame h
                LEFT JOIN teams t ON h.team_id = t.id
                LEFT JOIN players p ON h.player_id = p.id
                WHERE 1=1';
        $params = array();
        if (isset($_GET['season']) && $_GET['season'] !== '') {
            $sql .= ' AND h.season = ?';
            $params[] = $_GET['season'];
        }
        $sql .= ' ORDER BY h.season DESC, h.award';
        ric_json(ric_all($sql, $params), 200);
    }

    if ($method === 'POST' && $path === '/hall-of-fame') {
        ric_require_role('admin');
        $id = ric_uuid();
        ric_exec(
            'INSERT INTO hall_of_fame (id, season, team_id, player_id, award, description) VALUES (?,?,?,?,?,?)',
            array(
                $id,
                !empty($body['season']) ? (int)$body['season'] : 1,
                !empty($body['team_id']) ? $body['team_id'] : null,
                !empty($body['player_id']) ? $body['player_id'] : null,
                isset($body['award']) ? $body['award'] : '',
                isset($body['description']) ? $body['description'] : '',
            )
        );
        ric_json(array('id' => $id), 200);
    }

    if ($method === 'GET' && $path === '/tournament/info') {
        ric_json(ric_info(), 200);
    }

    if ($method === 'PUT' && $path === '/tournament/info') {
        ric_require_role('admin');
        $upsert = ric_db()->prepare('INSERT INTO tournament_info (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)');
        foreach ($body as $key => $value) {
            if ($key === '') {
                continue;
            }
            $upsert->execute(array($key, (string)$value));
        }
        ric_json(ric_info(), 200);
    }

    if ($method === 'GET' && $path === '/stats') {
        $cafes = (int)ric_db()->query("SELECT COUNT(*) FROM cafes WHERE is_active = 1")->fetchColumn();
        $teams = (int)ric_db()->query("SELECT COUNT(*) FROM teams WHERE status = 'approved'")->fetchColumn();
        $players = (int)ric_db()->query('SELECT COUNT(*) FROM players')->fetchColumn();
        $matches = (int)ric_db()->query("SELECT COUNT(*) FROM matches WHERE status IN ('completed','walkover')")->fetchColumn();
        $live = (int)ric_db()->query("SELECT COUNT(*) FROM matches WHERE status = 'live'")->fetchColumn();
        $cities = (int)ric_db()->query('SELECT COUNT(DISTINCT city) FROM cafes WHERE is_active = 1')->fetchColumn();
        ric_json(array(
            'cafes' => $cafes,
            'teams' => $teams,
            'players' => $players,
            'matches' => $matches,
            'liveMatches' => $live,
            'cities' => $cities,
            'tournament' => ric_info(),
        ), 200);
    }

    ric_json(array('error' => 'Negasit'), 404);
}
