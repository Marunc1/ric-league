# RIC League pe cPanel

Aplicația nu este un site static. Are un server Node.js (API, autentificare, Socket.IO) și o bază SQLite creată automat în `server/ric.db`. Pe cPanel se publică cu **Setup Node.js App** (Passenger). Express servește și interfața din `client/dist`, deci nu muți separat fișierele în `public_html`.

## Ce urci

Arhiva `ric-league-cpanel.zip` se extrage într-un singur folder, de exemplu:

`/home/UTILIZATOR/ric-league`

Acel folder este **rădăcina aplicației**. Conține:

| Fișier / folder | Rol |
| --- | --- |
| `app.js` | Fișierul de pornire (startup file) |
| `package.json` | Dependențe și scriptul `npm start` |
| `server/` | API, baza de date, logica turneului |
| `client/dist/` | Site-ul React, deja compilat |
| `.env.example` | Model pentru variabile. Nu conține secrete |

Nu urca `node_modules` și nu urca un fișier `.env` cu parola reală într-un depozit public.

## 1. Încarcă arhiva

1. În cPanel deschide **File Manager**.
2. Intră în directorul home (`/home/UTILIZATOR`), nu peste fișierele existente din `public_html`.
3. Încarcă `ric-league-cpanel.zip`.
4. Extrage arhiva. Trebuie să vezi `/home/UTILIZATOR/ric-league/app.js`.
5. Șterge zip-ul după extragere, ca să nu rămână în cont.

## 2. Creează aplicația Node.js

Deschide **Setup Node.js App** → **Create Application**.

| Setare | Valoare |
| --- | --- |
| Node.js version | 18 sau 20 |
| Application mode | Production |
| Application root | `ric-league` |
| Application URL | domeniul site-ului (sau subdomeniul) |
| Application startup file | `app.js` |

Salvează. cPanel scrie singur un `.htaccess` în folderul domeniului (de obicei `public_html`) cu configurația Passenger. **Nu șterge și nu înlocui acel fișier.** Fără el, domeniul nu pornește aplicația Node.

`deploy/htaccess-spa.example` este doar pentru cazul în care Apache servește direct `client/dist`. La instalarea normală nu îl copiezi.

## 3. Variabile de mediu

În aceeași pagină, la **Environment variables**, adaugă:

| Nume | Valoare |
| --- | --- |
| `NODE_ENV` | `production` |
| `JWT_SECRET` | un șir lung, aleator, cunoscut doar de tine |
| `PORT` | lasă gol. Passenger îl setează singur. Local, fără cPanel, poți folosi `3001` |

Poți copia `.env.example` în `.env` și completa `JWT_SECRET` acolo. Serverul citește `.env` doar pentru variabile care nu sunt deja setate în panou. Valoarea din panou are prioritate.

Nu folosi valoarea de exemplu din `.env.example` pe un site public.

## 4. Instalare dependențe

Tot în **Setup Node.js App**, apasă **Run NPM Install**. Comanda rulează în rădăcina aplicației și instalează pachetele din `package.json`, inclusiv `better-sqlite3`.

Dacă butonul nu există, deschide **Terminal** în cPanel și rulează comanda afișată de panou (cea care începe cu `source .../nodevenv/...`). Apoi:

```bash
cd ~/ric-league
npm install --omit=dev
```

`better-sqlite3` se compilează pe server. Dacă instalarea se oprește la acest pachet, contul nu are unelte de compilare (`python3`, `make`, `g++`). Cere-le firmei de hosting să le activeze pentru cont, apoi rulează din nou `npm install`.

## 5. Pornește aplicația

Apasă **Restart** la aplicația Node. La prima pornire, serverul creează `server/ric.db` și un cont de administrator inițial.

Folderul `server/` trebuie să permită scrierea (permisiuni de utilizator, de obicei 755 pe folder). Dacă baza nu apare, File Manager → `server` → Permissions → utilizatorul să aibă drept de scriere.

## 6. Verificare

1. Deschide domeniul. Trebuie să vezi pagina RIC League, cu logo-ul în antet.
2. Deschide `https://domeniul-tau/api/stats`. Trebuie să primești JSON, nu pagina HTML.
3. Deschide `https://domeniul-tau/standings` direct (reîmprospătare). Trebuie să rămână site-ul, nu o eroare 404 de la Apache.
4. Intră la `/admin/login` cu contul creat la prima pornire și schimbă parola din aplicație imediat după aceea. Datele implicite de dezvoltare sunt scrise în `README.md`; nu le lăsa pe un site public.
5. Înregistrează un internet cafe de test, apoi șterge-l din admin dacă nu trebuie păstrat.

Actualizările live din panoul de admin folosesc Socket.IO (WebSocket). Dacă hostingul blochează WebSocket-urile, listele se actualizează la Refresh. Restul site-ului funcționează prin API.

## Baza de date

Nu este MySQL și nu creezi o bază din cPanel. Totul stă în fișierul `server/ric.db`. Fă o copie a acestui fișier înainte de o actualizare. La o instalare nouă, fișierul nu trebuie să vină din calculatorul de dezvoltare.

## Actualizare ulterioară

1. Fă backup la `server/ric.db` și la `.env`.
2. Înlocuiește codul (`server/`, `client/dist/`, `app.js`, `package.json`).
3. Nu șterge `server/ric.db`.
4. Rulează din nou **Run NPM Install** dacă s-au schimbat dependențele.
5. Apasă **Restart**.
