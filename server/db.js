const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const db = new Database(path.join(__dirname, 'ric.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS regions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    cities TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cafes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    city TEXT NOT NULL,
    region_id TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    logo_url TEXT,
    capacity INTEGER DEFAULT 30,
    is_active INTEGER DEFAULT 1,
    is_official_venue INTEGER DEFAULT 0,
    championships INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (region_id) REFERENCES regions(id)
  );

  CREATE TABLE IF NOT EXISTS teams (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    logo_url TEXT,
    cafe_id TEXT NOT NULL,
    city TEXT NOT NULL,
    coach_name TEXT DEFAULT '',
    coach_email TEXT DEFAULT '',
    captain_name TEXT NOT NULL,
    captain_email TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','disqualified')),
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    draws INTEGER DEFAULT 0,
    points INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cafe_id) REFERENCES cafes(id)
  );

  CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,
    summoner_name TEXT NOT NULL,
    riot_id TEXT DEFAULT '',
    team_id TEXT,
    cafe_id TEXT,
    role TEXT CHECK(role IN ('top','jungle','mid','adc','support')),
    rank TEXT DEFAULT 'Unranked',
    main_role TEXT DEFAULT '',
    is_substitute INTEGER DEFAULT 0,
    mvp_points INTEGER DEFAULT 0,
    matches_played INTEGER DEFAULT 0,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    seasons_played INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (team_id) REFERENCES teams(id),
    FOREIGN KEY (cafe_id) REFERENCES cafes(id)
  );

  CREATE TABLE IF NOT EXISTS tournament_stages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('local_qualifier','regional_qualifier','finals','hall_of_fame')),
    stage_order INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending','active','completed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    stage_id TEXT NOT NULL,
    name TEXT NOT NULL,
    FOREIGN KEY (stage_id) REFERENCES tournament_stages(id)
  );

  CREATE TABLE IF NOT EXISTS group_teams (
    group_id TEXT NOT NULL,
    team_id TEXT NOT NULL,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    draws INTEGER DEFAULT 0,
    points INTEGER DEFAULT 0,
    PRIMARY KEY (group_id, team_id),
    FOREIGN KEY (group_id) REFERENCES groups(id),
    FOREIGN KEY (team_id) REFERENCES teams(id)
  );

  CREATE TABLE IF NOT EXISTS matches (
    id TEXT PRIMARY KEY,
    stage_id TEXT,
    group_id TEXT,
    round INTEGER,
    match_index INTEGER,
    team1_id TEXT,
    team2_id TEXT,
    team1_score INTEGER DEFAULT 0,
    team2_score INTEGER DEFAULT 0,
    winner_id TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending','live','completed','walkover')),
    scheduled_at DATETIME,
    completed_at DATETIME,
    bracket_round INTEGER,
    bracket_position INTEGER,
    FOREIGN KEY (stage_id) REFERENCES tournament_stages(id),
    FOREIGN KEY (group_id) REFERENCES groups(id),
    FOREIGN KEY (team1_id) REFERENCES teams(id),
    FOREIGN KEY (team2_id) REFERENCES teams(id),
    FOREIGN KEY (winner_id) REFERENCES teams(id)
  );

  CREATE TABLE IF NOT EXISTS news (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT DEFAULT '',
    author TEXT DEFAULT 'Loolish Media Group',
    is_featured INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS schedule (
    id TEXT PRIMARY KEY,
    event_name TEXT NOT NULL,
    event_type TEXT CHECK(event_type IN ('local','regional','finals')),
    stage_id TEXT,
    city TEXT,
    cafe_id TEXT,
    date TEXT NOT NULL,
    time TEXT DEFAULT '',
    status TEXT DEFAULT 'upcoming' CHECK(status IN ('upcoming','live','completed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stage_id) REFERENCES tournament_stages(id),
    FOREIGN KEY (cafe_id) REFERENCES cafes(id)
  );

  CREATE TABLE IF NOT EXISTS hall_of_fame (
    id TEXT PRIMARY KEY,
    season INTEGER NOT NULL,
    team_id TEXT,
    player_id TEXT,
    award TEXT NOT NULL,
    description TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (team_id) REFERENCES teams(id),
    FOREIGN KEY (player_id) REFERENCES players(id)
  );

  CREATE TABLE IF NOT EXISTS tournament_info (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

const adminExists = db.prepare('SELECT id FROM admins LIMIT 1').get();
if (!adminExists) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO admins (id, username, password) VALUES (?, ?, ?)').run('admin-default', 'admin', hash);
}

const regionExists = db.prepare('SELECT id FROM regions LIMIT 1').get();
if (!regionExists) {
  const insertRegion = db.prepare('INSERT INTO regions (id, name, cities) VALUES (?, ?, ?)');
  insertRegion.run(uuidv4(), 'Nord', JSON.stringify(['Cluj-Napoca','Oradea','Baia Mare','Satu Mare','Bistrița','Suceava','Botoșani','Piatra Neamț','Iași','Bacău']));
  insertRegion.run(uuidv4(), 'Sud', JSON.stringify(['București','Craiova','Pitești','Ploiești','Giurgiu','Alexandria','Târgu Jiu','Drobeta-Turnu Severin','Fetești','Slobozia']));
  insertRegion.run(uuidv4(), 'Est', JSON.stringify(['Constanța','Galați','Brăila','Buzău','Focșani','Tulcea','Mangalia','Huși','Bârlad','Vaslui']));
  insertRegion.run(uuidv4(), 'Vest', JSON.stringify(['Timișoara','Arad','Lugoj','Reghin','Alba Iulia','Sibiu','Brașov','Târgu Mureș','Miercurea Ciuc','Dej']));
}

const infoExists = db.prepare('SELECT key FROM tournament_info LIMIT 1').get();
if (!infoExists) {
  const insertInfo = db.prepare('INSERT INTO tournament_info (key, value) VALUES (?, ?)');
  insertInfo.run('name', 'RIC League');
  insertInfo.run('full_name', 'Romanian Internet Cafe League');
  insertInfo.run('organizer', 'Loolish Media Group');
  insertInfo.run('motto', 'Every City. One Champion.');
  insertInfo.run('status', 'registration');
  insertInfo.run('season', '1');
  insertInfo.run('final_city', 'Timișoara');
  insertInfo.run('final_venue', 'RIC Arena Timișoara');
  insertInfo.run('max_teams_per_cafe', '3');
}

db.prepare("UPDATE tournament_info SET value = 'Loolish Media Group' WHERE key = 'organizer' AND lower(replace(trim(value), ' ', '')) = 'loolishgaming'").run();
db.prepare("UPDATE news SET author = 'Loolish Media Group' WHERE lower(replace(trim(author), ' ', '')) = 'loolishgaming'").run();

module.exports = db;
