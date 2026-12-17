<?php

require_once __DIR__ . '/private/util.php';
require_once __DIR__ . '/private/bootstrap.php';

$allow = __DIR__ . '/private/reset.allow';
$enabled = is_file($allow);
$error = '';
$done = false;
$username = 'admin';

if (!$enabled) {
    http_response_code(403);
}

if ($enabled && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = isset($_POST['admin_user']) ? trim($_POST['admin_user']) : '';
    $password = isset($_POST['admin_pass']) ? $_POST['admin_pass'] : '';
    $confirm = isset($_POST['admin_pass2']) ? $_POST['admin_pass2'] : '';
    if ($username === '') {
        $error = ric_lang() === 'en' ? 'Username is required.' : 'Utilizatorul este obligatoriu.';
    } elseif (strlen($password) < 6) {
        $error = ric_lang() === 'en' ? 'Password must be at least 6 characters.' : 'Parola trebuie sa aiba cel putin 6 caractere.';
    } elseif ($password !== $confirm) {
        $error = ric_lang() === 'en' ? 'The passwords do not match.' : 'Parolele nu coincid.';
    } else {
        try {
            $hash = password_hash($password, PASSWORD_BCRYPT);
            $pdo = ric_db();
            $current = $pdo->query('SELECT id FROM admins ORDER BY created_at ASC LIMIT 1')->fetch();
            if ($current) {
                $stmt = $pdo->prepare('UPDATE admins SET username = ?, password = ? WHERE id = ?');
                $stmt->execute(array($username, $hash, $current['id']));
            } else {
                $stmt = $pdo->prepare('INSERT INTO admins (id, username, password) VALUES (?, ?, ?)');
                $stmt->execute(array(ric_uuid(), $username, $hash));
            }
            if (!unlink($allow)) {
                throw new RuntimeException('reset.allow');
            }
            $done = true;
        } catch (Exception $e) {
            $error = ric_lang() === 'en'
                ? 'The reset failed. Check that private/reset.allow can be deleted.'
                : 'Resetarea a esuat. Verifica daca private/reset.allow poate fi sters.';
        }
    }
}

function h($value) {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

$en = ric_lang() === 'en';
header('Content-Type: text/html; charset=utf-8');
header('X-Robots-Tag: noindex');
?>
<!DOCTYPE html>
<html lang="<?php echo $en ? 'en' : 'ro'; ?>">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?php echo $en ? 'Reset admin' : 'Resetare admin'; ?></title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #070B12; color: #F5F7FB; }
    main { max-width: 32rem; margin: 2rem auto; padding: 1.5rem; background: #121A2A; border: 1px solid #2C3A54; border-radius: 1rem; }
    h1 { font-size: 1.6rem; margin: 0 0 0.5rem; }
    p, label { color: #D5DEEA; }
    label { display: block; margin: 0.8rem 0 0.25rem; font-weight: 650; }
    input { width: 100%; box-sizing: border-box; padding: 0.7rem 0.8rem; border-radius: 0.6rem; border: 1px solid #2C3A54; background: #070B12; color: #F5F7FB; }
    button { margin-top: 1rem; width: 100%; padding: 0.8rem; border: 0; border-radius: 0.7rem; background: #F0C14B; color: #070B12; font-weight: 750; cursor: pointer; }
    .err { background: rgba(255,92,122,0.12); border: 1px solid rgba(255,92,122,0.4); color: #ffd5dc; padding: 0.75rem; border-radius: 0.6rem; }
    a { color: #7AD7FF; }
    code { color: #F8E3A8; }
  </style>
</head>
<body>
  <main>
    <h1><?php echo $en ? 'Reset admin' : 'Resetare admin'; ?></h1>
    <?php if (!$enabled && !$done): ?>
      <p><?php echo $en
        ? 'Reset is locked. In File Manager, create an empty file named reset.allow inside the private folder, then reload this page.'
        : 'Resetarea este blocata. In File Manager creeaza un fisier gol numit reset.allow in folderul private, apoi reincarca pagina.'; ?></p>
    <?php elseif ($done): ?>
      <p><?php echo $en
        ? 'The admin account was updated and private/reset.allow was deleted. Sign in with the new details.'
        : 'Contul de admin a fost actualizat, iar private/reset.allow a fost sters. Intra cu datele noi.'; ?></p>
      <p><a href="/admin/login"><?php echo $en ? 'Admin login' : 'Login admin'; ?></a></p>
    <?php else: ?>
      <p><?php echo $en
        ? 'This replaces the first admin account. The allow file is deleted after a successful reset.'
        : 'Inlocuieste primul cont de admin. Fisierul de permisiune este sters dupa o resetare reusita.'; ?></p>
      <?php if ($error): ?><p class="err"><?php echo h($error); ?></p><?php endif; ?>
      <form method="post">
        <label for="admin_user"><?php echo $en ? 'Admin username' : 'Utilizator admin'; ?></label>
        <input id="admin_user" name="admin_user" value="<?php echo h($username); ?>" required>
        <label for="admin_pass"><?php echo $en ? 'New password' : 'Parola noua'; ?></label>
        <input id="admin_pass" name="admin_pass" type="password" minlength="6" autocomplete="new-password" required>
        <label for="admin_pass2"><?php echo $en ? 'Repeat password' : 'Repeta parola'; ?></label>
        <input id="admin_pass2" name="admin_pass2" type="password" minlength="6" autocomplete="new-password" required>
        <button type="submit"><?php echo $en ? 'Save' : 'Salveaza'; ?></button>
      </form>
    <?php endif; ?>
  </main>
</body>
</html>
