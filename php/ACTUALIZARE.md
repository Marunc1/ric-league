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
9. Deschide pagina de start. Sub logo trebuie sa scrie organizatorul **Loolish Media Group**, nu „Loolish Gaming”. Aceeasi valoare apare in `https://subdomeniul-tau/api/stats`, la `tournament.organizer`.

La prima cerere catre API, dupa actualizare, site-ul corecteaza singur baza existenta: daca `tournament_info.organizer` este vechiul nume, il inlocuieste cu `Loolish Media Group`. Schimbarea este inregistrata in tabelul `schema_migrations` (versiunea `1`) si nu se repeta. Un nume pus de tine in admin ramane neschimbat.

Daca dupa reincarcare tot vezi numele vechi, in phpMyAdmin selecteaza baza site-ului si ruleaza:

```sql
UPDATE tournament_info
SET value = 'Loolish Media Group'
WHERE `key` = 'organizer'
  AND LOWER(REPLACE(TRIM(value), ' ', '')) = 'loolishgaming';

UPDATE news
SET author = 'Loolish Media Group'
WHERE LOWER(REPLACE(TRIM(author), ' ', '')) = 'loolishgaming';
```

Nu este nevoie de npm, Node sau SSH.
