# Actualizare RIC League

Aceasta arhiva se extrage **peste** `public_html` al subdomeniului deja instalat. Nu crea din nou baza de date si nu rula `install.php`.

Arhiva nu contine `install.php`, `private/config.php` si nici `private/installed.lock`. Extragerea nu sterge configuratia existenta.

## Pasi

1. In File Manager, intra in `public_html` al subdomeniului.
2. Optional: descarca o copie a folderului `private` inainte, ca sa pastrezi `config.php`.
3. Incarca `ric-league-php-update.zip`.
4. Extrage arhiva aici si confirma inlocuirea fisierelor.
5. Sterge zip-ul.
6. Verifica faptul ca `private/config.php` inca exista.
7. Reincarca site-ul. Limba se schimba din RO/EN din antet. Bannerul de cookie-uri apare pana il inchizi.
8. Intra la `/admin/login`. Daca ai uitat parola, urmeaza resetarea din `INSTALARE.md` (fisierul gol `private/reset.allow`, apoi `/reset-admin.php`).

Nu este nevoie de npm, Node sau SSH.
