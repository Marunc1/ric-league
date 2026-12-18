<?php

require_once __DIR__ . '/private/util.php';
require_once __DIR__ . '/private/schema.php';

$lock = __DIR__ . '/private/installed.lock';
$configPath = __DIR__ . '/private/config.php';
$installed = is_file($lock) || is_file($configPath);

$error = '';
$done = false;
$values = array(
    'db_host' => 'localhost',
    'db_name' => '',
    'db_user' => '',
    'admin_user' => 'admin',
);

if ($installed) {
    $error = 'Instalarea a fost deja facuta. Sterge fisierul install.php de pe server.';
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $values['db_host'] = isset($_POST['db_host']) ? trim($_POST['db_host']) : 'localhost';
    $values['db_name'] = isset($_POST['db_name']) ? trim($_POST['db_name']) : '';
    $values['db_user'] = isset($_POST['db_user']) ? trim($_POST['db_user']) : '';
    $dbPass = isset($_POST['db_pass']) ? $_POST['db_pass'] : '';
    $values['admin_user'] = isset($_POST['admin_user']) ? trim($_POST['admin_user']) : '';
    $adminPass = isset($_POST['admin_pass']) ? $_POST['admin_pass'] : '';
    $adminPass2 = isset($_POST['admin_pass2']) ? $_POST['admin_pass2'] : '';

    if ($values['db_host'] === '' || $values['db_name'] === '' || $values['db_user'] === '' || $values['admin_user'] === '') {
        $error = 'Completeaza toate campurile obligatorii.';
    } elseif (strlen($adminPass) < 6) {
        $error = 'Parola de admin trebuie sa aiba cel putin 6 caractere.';
    } elseif ($adminPass !== $adminPass2) {
        $error = 'Parolele de admin nu coincid.';
    } else {
        try {
            $host = $values['db_host'];
            $port = 3306;
            if (substr_count($host, ':') === 1) {
                $parts = explode(':', $host, 2);
                $host = $parts[0];
                $port = (int)$parts[1];
            }
            $dsn = 'mysql:host=' . $host . ';port=' . $port . ';dbname=' . $values['db_name'] . ';charset=utf8mb4';
            $pdo = new PDO($dsn, $values['db_user'], $dbPass, array(
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ));
            $pdo->exec('SET NAMES utf8mb4');
            foreach (ric_schema_statements() as $sql) {
                $pdo->exec($sql);
            }
            ric_seed($pdo, $values['admin_user'], $adminPass);

            $config = array(
                'db_host' => $values['db_host'],
                'db_name' => $values['db_name'],
                'db_user' => $values['db_user'],
                'db_pass' => $dbPass,
                'jwt_secret' => bin2hex(random_bytes(32)),
            );
            $php = "<?php\nreturn " . var_export($config, true) . ";\n";
            $tmp = $configPath . '.tmp';
            if (file_put_contents($tmp, $php) === false) {
                throw new RuntimeException('Nu pot scrie private/config.php. Verifica permisiunile folderului private.');
            }
            chmod($tmp, 0640);
            if (!rename($tmp, $configPath)) {
                throw new RuntimeException('Nu pot finaliza private/config.php.');
            }
            file_put_contents($lock, date('c') . "\n");
            chmod($lock, 0640);
            $done = true;
        } catch (Exception $e) {
            $error = 'Conexiunea sau instalarea a esuat: ' . $e->getMessage();
        }
    }
}

function h($value) {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

header('Content-Type: text/html; charset=utf-8');
header('X-Robots-Tag: noindex');
?>
<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Instalare RIC League</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #070B12; color: #F5F7FB; }
    main { max-width: 32rem; margin: 2rem auto; padding: 1.5rem; background: #121A2A; border: 1px solid #2C3A54; border-radius: 1rem; }
    h1 { font-size: 1.6rem; margin: 0 0 0.5rem; }
    p { color: #D5DEEA; }
    label { display: block; margin: 0.8rem 0 0.25rem; font-weight: 650; }
    input { width: 100%; box-sizing: border-box; padding: 0.7rem 0.8rem; border-radius: 0.6rem; border: 1px solid #2C3A54; background: #070B12; color: #F5F7FB; }
    button { margin-top: 1rem; width: 100%; padding: 0.8rem; border: 0; border-radius: 0.7rem; background: #F0C14B; color: #070B12; font-weight: 750; cursor: pointer; }
    .err { background: rgba(255,92,122,0.12); border: 1px solid rgba(255,92,122,0.4); color: #ffd5dc; padding: 0.75rem; border-radius: 0.6rem; }
    a { color: #7AD7FF; }
  </style>
</head>
<body>
  <main>
    <h1>Instalare RIC League</h1>
    <?php if ($done): ?>
      <p>Baza de date a fost creata, iar contul de administrator este activ.</p>
      <p><strong>Sterge acum fisierul <code>install.php</code></strong> din File Manager. Pagina ramane blocata, dar fisierul nu trebuie sa ramana pe server.</p>
      <p><a href="/">Deschide site-ul</a> · <a href="/admin/login">Login admin</a></p>
    <?php elseif ($installed): ?>
      <p class="err"><?php echo h($error); ?></p>
    <?php else: ?>
      <p>Creeaza mai intai baza MySQL si utilizatorul in DirectAdmin, apoi completeaza datele aici.</p>
      <?php if ($error): ?><p class="err"><?php echo h($error); ?></p><?php endif; ?>
      <form method="post">
        <label for="db_host">Host MySQL</label>
        <input id="db_host" name="db_host" value="<?php echo h($values['db_host']); ?>" required>
        <label for="db_name">Nume baza de date</label>
        <input id="db_name" name="db_name" value="<?php echo h($values['db_name']); ?>" required>
        <label for="db_user">Utilizator MySQL</label>
        <input id="db_user" name="db_user" value="<?php echo h($values['db_user']); ?>" required>
        <label for="db_pass">Parola MySQL</label>
        <input id="db_pass" name="db_pass" type="password" autocomplete="new-password">
        <label for="admin_user">Utilizator admin</label>
        <input id="admin_user" name="admin_user" value="<?php echo h($values['admin_user']); ?>" required>
        <label for="admin_pass">Parola admin</label>
        <input id="admin_pass" name="admin_pass" type="password" minlength="6" autocomplete="new-password" required>
        <label for="admin_pass2">Repeta parola admin</label>
        <input id="admin_pass2" name="admin_pass2" type="password" minlength="6" autocomplete="new-password" required>
        <button type="submit">Instaleaza</button>
      </form>
    <?php endif; ?>
  </main>
</body>
</html>
