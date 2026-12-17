# Instalare RIC League pe DirectAdmin

Site-ul se urca in `public_html` al subdomeniului (de exemplu `test.loolishmedia.ro`). Nu este nevoie de Node.js, SSH sau terminal. Hostingul trebuie sa aiba **PHP 7.4 sau mai nou** (functioneaza si pe PHP 8), extensiile **pdo_mysql** si **json**, si **Apache mod_rewrite**.

Arhiva `ric-league-php.zip` nu are un folder in plus. Fisierele din ea (`index.html`, `api`, `install.php`, `.htaccess`) trebuie sa ajunga direct in `public_html`.

## 1. Baza de date

1. In DirectAdmin deschide **MySQL Management**.
2. Creeaza o baza de date noua. Noteaza numele complet (de obicei incepe cu utilizatorul contului, de exemplu `user_ric`).
3. Creeaza un utilizator MySQL cu o parola si acorda-i toate drepturile pe acea baza.
4. Host-ul este de obicei `localhost`.

Nu importa un fisier SQL. `install.php` creeaza tabelele.

## 2. Subdomeniu

1. In DirectAdmin deschide **Subdomain Management** si creeaza subdomeniul, de exemplu `test`.
2. Document root-ul lui este un `public_html` separat. Retine calea afisata de panou.
3. Goleste acel folder daca are un `index.html` de prezentare, ca sa nu acopere site-ul.

## 3. Incarca fisierele

1. Deschide **File Manager** si intra in `public_html` al subdomeniului.
2. Incarca `ric-league-php.zip`.
3. Extrage arhiva in acel folder, nu intr-un subfolder.
4. Dupa extragere trebuie sa vezi, unul langa altul: `index.html`, folderul `api`, folderul `private`, `install.php` si `.htaccess`.
5. Sterge zip-ul.

Folderul `private` este blocat din `.htaccess`. Acolo se scriu datele de conectare. Nu il muta in afara site-ului si nu sterge `.htaccess` din el.

## 4. Instalare in browser

1. Deschide `https://test.loolishmedia.ro/install.php` (inlocuieste cu subdomeniul tau).
2. Completeaza host-ul, numele bazei, utilizatorul si parola MySQL.
3. Alege utilizatorul si parola de administrator pentru site. Parola trebuie sa aiba cel putin 6 caractere.
4. Apasa **Instaleaza**. Pagina testeaza conexiunea, creeaza tabelele, salveaza regiunile si informatiile turneului, apoi scrie un secret JWT aleator in `private/config.php`.
5. Daca rulezi din nou pagina, ea refuza. **Sterge `install.php` din File Manager** dupa mesajul de succes.

## 5. Verificare

1. Deschide subdomeniul. Trebuie sa apara pagina RIC League.
2. Deschide `/standings` direct in bara de adresa. Pagina trebuie sa se incarce, nu 404.
3. Deschide `/api/stats`. Trebuie sa vezi JSON, nu HTML.
4. Intra la `/admin/login` cu utilizatorul si parola alese la pasul 4.

Actualizarile instant din panoul de admin (Socket.IO) nu exista pe PHP. Listele se incarca la deschiderea paginii si la butonul Refresh. Restul functiilor, inclusiv login, inscriere cafe, clasament si bracket, merg prin aceleasi rute `/api`.

## Daca ceva nu merge

- Eroare la conexiune: verifica numele complet al bazei si al utilizatorului din MySQL Management. La multe conturi DirectAdmin ele au un prefix.
- `/standings` da 404: `mod_rewrite` nu este activ sau `.htaccess` nu a fost extras. Fisierul trebuie sa stea langa `index.html`.
- Login-ul de admin esueaza dupa instalare: Authorization nu ajunge la PHP. `.htaccess` din arhiva il transmite mai departe. Nu il inlocui cu un fisier gol.
- `private/config.php` nu se scrie: folderul `private` trebuie sa permita scrierea utilizatorului PHP (acelasi cont DirectAdmin).
