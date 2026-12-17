const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

function loadEnvFile() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}
loadEnvFile();

const db = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'ric-league-secret-2026');
const PORT = process.env.PORT || 3001;
if (!JWT_SECRET) {
  console.error('JWT_SECRET lipseste. Seteaza variabila in cPanel sau in .env.');
  process.exit(1);
}

app.use(cors());
app.use(express.json());

function authAdmin(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token necesar' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ error: 'Acces interzis' });
    req.adminId = decoded.id;
    next();
  } catch { res.status(401).json({ error: 'Token invalid' }); }
}

function authCafe(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token necesar' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'cafe') return res.status(403).json({ error: 'Acces interzis' });
    req.cafeId = decoded.id;
    next();
  } catch { res.status(401).json({ error: 'Token invalid' }); }
}

function getInfo() {
  return Object.fromEntries(db.prepare('SELECT * FROM tournament_info').all().map(r => [r.key, r.value]));
}

function slugify(text) {
  return text.toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// AUTH
app.post('/api/auth/admin/login', (req, res) => {
  const { username, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
  if (!admin || !bcrypt.compareSync(password, admin.password)) return res.status(401).json({ error: 'Credentiale invalide' });
  const token = jwt.sign({ id: admin.id, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, username: admin.username });
});

app.post('/api/auth/cafe/register', (req, res) => {
  const { name, city, region_id, address, phone, email, password, capacity } = req.body;
  if (!name || !city || !region_id || !email || !password) return res.status(400).json({ error: 'Campuri obligatorii lipsa' });
  if (db.prepare('SELECT id FROM cafes WHERE email = ?').get(email)) return res.status(400).json({ error: 'Email deja folosit' });
  const id = uuidv4();
  const slug = slugify(name);
  db.prepare('INSERT INTO cafes (id, name, slug, city, region_id, address, phone, email, password, capacity) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(id, name, slug, city, region_id, address || '', phone || '', email, bcrypt.hashSync(password, 10), capacity || 30);
  const token = jwt.sign({ id, role: 'cafe' }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, cafe: { id, name, slug, city, email } });
});

app.post('/api/auth/cafe/login', (req, res) => {
  const { email, password } = req.body;
  const cafe = db.prepare('SELECT * FROM cafes WHERE email = ?').get(email);
  if (!cafe || !bcrypt.compareSync(password, cafe.password)) return res.status(401).json({ error: 'Credentiale invalide' });
  const token = jwt.sign({ id: cafe.id, role: 'cafe' }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, cafe: { id: cafe.id, name: cafe.name, slug: cafe.slug, city: cafe.city, email: cafe.email } });
});

// REGIONS
app.get('/api/regions', (req, res) => {
  res.json(db.prepare('SELECT * FROM regions ORDER BY name').all());
});

// CAFES
app.get('/api/cafes', (req, res) => {
  const cafes = db.prepare(`SELECT c.*, r.name as region_name,
    (SELECT COUNT(*) FROM teams WHERE cafe_id = c.id AND status = 'approved') as team_count,
    (SELECT COUNT(*) FROM players WHERE cafe_id = c.id) as player_count
    FROM cafes c LEFT JOIN regions r ON c.region_id = r.id ORDER BY c.name`).all();
  res.json(cafes);
});

app.get('/api/cafes/:slug', (req, res) => {
  const cafe = db.prepare(`SELECT c.*, r.name as region_name,
    (SELECT COUNT(*) FROM teams WHERE cafe_id = c.id AND status = 'approved') as team_count,
    (SELECT COUNT(*) FROM players WHERE cafe_id = c.id) as player_count
    FROM cafes c LEFT JOIN regions r ON c.region_id = r.id WHERE c.slug = ?`).get(req.params.slug);
  if (!cafe) return res.status(404).json({ error: 'Cafe negasita' });
  cafe.teams = db.prepare(`SELECT * FROM teams WHERE cafe_id = ? AND status = 'approved'`).all(cafe.id);
  cafe.players = db.prepare(`SELECT * FROM players WHERE cafe_id = ?`).all(cafe.id);
  cafe.upcoming_events = db.prepare(`SELECT * FROM schedule WHERE cafe_id = ? AND status = 'upcoming' ORDER BY date LIMIT 5`).all(cafe.id);
  res.json(cafe);
});

app.put('/api/cafes/:id/toggle', authAdmin, (req, res) => {
  db.prepare('UPDATE cafes SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// TEAMS
app.post('/api/teams', authCafe, (req, res) => {
  const { name, captainName, captainEmail, coachName, coachEmail, players } = req.body;
  if (!name || !captainName || !captainEmail) return res.status(400).json({ error: 'Campuri obligatorii lipsa' });
  const cafe = db.prepare('SELECT * FROM cafes WHERE id = ?').get(req.cafeId);
  const id = uuidv4();
  const slug = slugify(name);
  db.prepare('INSERT INTO teams (id, name, slug, cafe_id, city, captain_name, captain_email, coach_name, coach_email) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(id, name, slug, req.cafeId, cafe.city, captainName, captainEmail, coachName || '', coachEmail || '');
  const roles = ['top', 'jungle', 'mid', 'adc', 'support'];
  if (players?.length) {
    const ins = db.prepare('INSERT INTO players (id, summoner_name, riot_id, team_id, cafe_id, role, main_role, rank) VALUES (?,?,?,?,?,?,?,?)');
    players.forEach((p, i) => {
      ins.run(uuidv4(), p.summonerName, p.riotId || '', id, req.cafeId, p.role || roles[i] || null, p.role || roles[i] || '', p.rank || 'Unranked');
    });
  }
  io.emit('team:registered', { teamId: id, name });
  res.json({ id, name, slug });
});

app.get('/api/teams', (req, res) => {
  const { cafe_id, status, city } = req.query;
  let q = `SELECT t.*, c.name as cafe_name, c.slug as cafe_slug, c.city as cafe_city, c.logo_url as cafe_logo
    FROM teams t JOIN cafes c ON t.cafe_id = c.id WHERE 1=1`;
  const p = [];
  if (cafe_id) { q += ' AND t.cafe_id = ?'; p.push(cafe_id); }
  if (status) { q += ' AND t.status = ?'; p.push(status); }
  if (city) { q += ' AND t.city = ?'; p.push(city); }
  q += ' ORDER BY t.points DESC, t.name';
  res.json(db.prepare(q).all(...p));
});

app.get('/api/teams/:slug', (req, res) => {
  const team = db.prepare(`SELECT t.*, c.name as cafe_name, c.slug as cafe_slug, c.logo_url as cafe_logo, c.city as cafe_city
    FROM teams t JOIN cafes c ON t.cafe_id = c.id WHERE t.slug = ?`).get(req.params.slug);
  if (!team) return res.status(404).json({ error: 'Echipa negasita' });
  team.roster = db.prepare('SELECT * FROM players WHERE team_id = ? ORDER BY role').all(team.id);
  team.recent_matches = db.prepare(`
    SELECT m.*, t1.name as team1_name, t2.name as team2_name
    FROM matches m LEFT JOIN teams t1 ON m.team1_id = t1.id LEFT JOIN teams t2 ON m.team2_id = t2.id
    WHERE (m.team1_id = ? OR m.team2_id = ?) AND m.status = 'completed'
    ORDER BY m.completed_at DESC LIMIT 10`).all(team.id, team.id);
  res.json(team);
});

app.put('/api/teams/:id/status', authAdmin, (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE teams SET status = ? WHERE id = ?').run(status, req.params.id);
  io.emit('team:statusChanged', { teamId: req.params.id, status });
  res.json({ success: true });
});

// PLAYERS
app.get('/api/players', (req, res) => {
  const { team_id, cafe_id, role } = req.query;
  let q = `SELECT p.*, t.name as team_name, t.slug as team_slug, c.name as cafe_name, c.slug as cafe_slug, c.city as cafe_city
    FROM players p LEFT JOIN teams t ON p.team_id = t.id LEFT JOIN cafes c ON p.cafe_id = c.id WHERE 1=1`;
  const params = [];
  if (team_id) { q += ' AND p.team_id = ?'; params.push(team_id); }
  if (cafe_id) { q += ' AND p.cafe_id = ?'; params.push(cafe_id); }
  if (role) { q += ' AND p.role = ?'; params.push(role); }
  q += ' ORDER BY p.mvp_points DESC, p.wins DESC';
  res.json(db.prepare(q).all(...params));
});

app.get('/api/players/:id', (req, res) => {
  const player = db.prepare(`SELECT p.*, t.name as team_name, t.slug as team_slug, c.name as cafe_name, c.slug as cafe_slug, c.city as cafe_city
    FROM players p LEFT JOIN teams t ON p.team_id = t.id LEFT JOIN cafes c ON p.cafe_id = c.id WHERE p.id = ?`).get(req.params.id);
  if (!player) return res.status(404).json({ error: 'Jucator negasit' });
  player.match_history = db.prepare(`
    SELECT m.*, t1.name as team1_name, t2.name as team2_name
    FROM matches m LEFT JOIN teams t1 ON m.team1_id = t1.id LEFT JOIN teams t2 ON m.team2_id = t2.id
    WHERE (m.team1_id = ? OR m.team2_id = ?) AND m.status = 'completed'
    ORDER BY m.completed_at DESC LIMIT 20`).all(player.team_id, player.team_id);
  player.awards = db.prepare('SELECT * FROM hall_of_fame WHERE player_id = ?').all(player.id);
  res.json(player);
});

app.put('/api/players/:id', authAdmin, (req, res) => {
  const { rank, riot_id, mvp_points } = req.body;
  const sets = []; const params = [];
  if (rank !== undefined) { sets.push('rank = ?'); params.push(rank); }
  if (riot_id !== undefined) { sets.push('riot_id = ?'); params.push(riot_id); }
  if (mvp_points !== undefined) { sets.push('mvp_points = ?'); params.push(mvp_points); }
  params.push(req.params.id);
  db.prepare(`UPDATE players SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  res.json({ success: true });
});

// STAGES
app.get('/api/stages', (req, res) => {
  res.json(db.prepare('SELECT * FROM tournament_stages ORDER BY stage_order').all());
});

app.post('/api/stages', authAdmin, (req, res) => {
  const { name, type, stageOrder } = req.body;
  const id = uuidv4();
  db.prepare('INSERT INTO tournament_stages (id, name, type, stage_order) VALUES (?,?,?,?)').run(id, name, type, stageOrder || 1);
  res.json({ id, name });
});

app.put('/api/stages/:id/activate', authAdmin, (req, res) => {
  db.prepare("UPDATE tournament_stages SET status = 'active' WHERE id = ?").run(req.params.id);
  io.emit('stage:activated', { stageId: req.params.id });
  res.json({ success: true });
});

// MATCHES
app.get('/api/matches', (req, res) => {
  const { stage_id, status } = req.query;
  let q = `SELECT m.*, t1.name as team1_name, t1.slug as team1_slug, t2.name as team2_name, t2.slug as team2_slug,
    c1.name as cafe1_name, c2.name as cafe2_name
    FROM matches m LEFT JOIN teams t1 ON m.team1_id = t1.id LEFT JOIN teams t2 ON m.team2_id = t2.id
    LEFT JOIN cafes c1 ON t1.cafe_id = c1.id LEFT JOIN cafes c2 ON t2.cafe_id = c2.id WHERE 1=1`;
  const p = [];
  if (stage_id) { q += ' AND m.stage_id = ?'; p.push(stage_id); }
  if (status) { q += ' AND m.status = ?'; p.push(status); }
  q += ' ORDER BY m.scheduled_at DESC, m.bracket_round';
  res.json(db.prepare(q).all(...p));
});

app.put('/api/matches/:id/start', authAdmin, (req, res) => {
  const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(req.params.id);
  if (!match) return res.status(404).json({ error: 'Meci negasit' });
  db.prepare("UPDATE matches SET status = 'live' WHERE id = ?").run(req.params.id);
  io.emit('match:started', { matchId: req.params.id });
  res.json({ success: true });
});

app.put('/api/matches/:id/score', authAdmin, (req, res) => {
  const { team1Score, team2Score } = req.body;
  const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(req.params.id);
  if (!match) return res.status(404).json({ error: 'Meci negasit' });
  const winnerId = team1Score > team2Score ? match.team1_id : team2Score > team1Score ? match.team2_id : null;
  db.prepare("UPDATE matches SET team1_score = ?, team2_score = ?, winner_id = ?, status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(team1Score, team2Score, winnerId, req.params.id);
  if (winnerId) {
    db.prepare('UPDATE teams SET wins = wins + 1 WHERE id = ?').run(winnerId);
    const loserId = winnerId === match.team1_id ? match.team2_id : match.team1_id;
    db.prepare('UPDATE teams SET losses = losses + 1 WHERE id = ?').run(loserId);
  }
  if (match.group_id) updateGroupStandings(match.group_id);
  io.emit('match:scoreUpdated', { matchId: req.params.id, team1Score, team2Score, winnerId });
  res.json({ success: true, winnerId });
});

function updateGroupStandings(groupId) {
  const matches = db.prepare("SELECT * FROM matches WHERE group_id = ? AND status IN ('completed','walkover')").all(groupId);
  const stats = {};
  db.prepare('SELECT team_id FROM group_teams WHERE group_id = ?').all(groupId).forEach(t => { stats[t.team_id] = { w: 0, l: 0, d: 0, p: 0 }; });
  for (const m of matches) {
    if (!m.winner_id) { stats[m.team1_id].d++; stats[m.team1_id].p++; stats[m.team2_id].d++; stats[m.team2_id].p++; }
    else { stats[m.winner_id].w++; stats[m.winner_id].p += 3; const lid = m.winner_id === m.team1_id ? m.team2_id : m.team1_id; stats[lid].l++; }
  }
  const upd = db.prepare('UPDATE group_teams SET wins = ?, losses = ?, draws = ?, points = ? WHERE group_id = ? AND team_id = ?');
  for (const [tid, s] of Object.entries(stats)) upd.run(s.w, s.l, s.d, s.p, groupId, tid);
}

// STANDINGS (teams ordered by wins/points)
app.get('/api/standings', (req, res) => {
  const teams = db.prepare(`SELECT t.*, c.name as cafe_name, c.slug as cafe_slug
    FROM teams t JOIN cafes c ON t.cafe_id = c.id WHERE t.status = 'approved'
    ORDER BY t.points DESC, t.wins DESC, t.losses ASC`).all();
  res.json(teams);
});

// NEWS
app.get('/api/news', (req, res) => {
  res.json(db.prepare('SELECT * FROM news ORDER BY is_featured DESC, created_at DESC').all());
});

app.post('/api/news', authAdmin, (req, res) => {
  const { title, content, image_url, is_featured } = req.body;
  const id = uuidv4();
  db.prepare('INSERT INTO news (id, title, content, image_url, is_featured) VALUES (?,?,?,?,?)').run(id, title, content, image_url || '', is_featured ? 1 : 0);
  io.emit('news:published', { id, title });
  res.json({ id });
});

// SCHEDULE
app.get('/api/schedule', (req, res) => {
  res.json(db.prepare(`SELECT s.*, c.name as cafe_name, c.slug as cafe_slug
    FROM schedule s LEFT JOIN cafes c ON s.cafe_id = c.id ORDER BY s.date, s.time`).all());
});

app.post('/api/schedule', authAdmin, (req, res) => {
  const { event_name, event_type, stage_id, city, cafe_id, date, time } = req.body;
  const id = uuidv4();
  db.prepare('INSERT INTO schedule (id, event_name, event_type, stage_id, city, cafe_id, date, time) VALUES (?,?,?,?,?,?,?,?)')
    .run(id, event_name, event_type || 'local', stage_id || null, city || '', cafe_id || null, date, time || '');
  res.json({ id });
});

// HALL OF FAME
app.get('/api/hall-of-fame', (req, res) => {
  const { season } = req.query;
  let q = `SELECT h.*, t.name as team_name, t.slug as team_slug, p.summoner_name
    FROM hall_of_fame h LEFT JOIN teams t ON h.team_id = t.id LEFT JOIN players p ON h.player_id = p.id WHERE 1=1`;
  const p = [];
  if (season) { q += ' AND h.season = ?'; p.push(season); }
  q += ' ORDER BY h.season DESC, h.award';
  res.json(db.prepare(q).all(...p));
});

app.post('/api/hall-of-fame', authAdmin, (req, res) => {
  const { season, team_id, player_id, award, description } = req.body;
  const id = uuidv4();
  db.prepare('INSERT INTO hall_of_fame (id, season, team_id, player_id, award, description) VALUES (?,?,?,?,?,?)')
    .run(id, season || 1, team_id || null, player_id || null, award, description || '');
  res.json({ id });
});

// BRACKET
app.post('/api/stages/:id/generate-bracket', authAdmin, (req, res) => {
  const stage = db.prepare('SELECT * FROM tournament_stages WHERE id = ?').get(req.params.id);
  if (!stage) return res.status(404).json({ error: 'Stage negasit' });
  const approvedTeams = db.prepare("SELECT id FROM teams WHERE status = 'approved' ORDER BY RANDOM()").all();
  if (approvedTeams.length < 2) return res.status(400).json({ error: 'Echipe insuficiente' });
  db.prepare('DELETE FROM matches WHERE stage_id = ?').run(stage.id);
  let round = 1; let currentTeams = approvedTeams.map(t => t.id);
  while (currentTeams.length >= 2) {
    for (let i = 0; i < currentTeams.length; i += 2) {
      const t1 = currentTeams[i]; const t2 = currentTeams[i + 1] || null;
      const mid = uuidv4();
      if (t2) db.prepare('INSERT INTO matches (id,stage_id,round,match_index,team1_id,team2_id,status,bracket_round,bracket_position) VALUES (?,?,?,?,?,?,?,?,?)').run(mid, stage.id, round, i/2, t1, t2, 'pending', round, i/2);
      else db.prepare("INSERT INTO matches (id,stage_id,round,match_index,team1_id,status,winner_id,bracket_round,bracket_position) VALUES (?,?,?,?,?,'walkover',?,?,?)").run(mid, stage.id, round, i/2, t1, t1, round, i/2);
    }
    currentTeams = db.prepare("SELECT winner_id FROM matches WHERE stage_id = ? AND bracket_round = ? AND winner_id IS NOT NULL").all(stage.id, round).map(m => m.winner_id);
    round++;
  }
  io.emit('bracket:generated', { stageId: stage.id });
  res.json({ rounds: round - 1, teams: approvedTeams.length });
});

app.get('/api/bracket/:stageId', (req, res) => {
  const stage = db.prepare('SELECT * FROM tournament_stages WHERE id = ?').get(req.params.stageId);
  if (!stage) return res.status(404).json({ error: 'Stage negasit' });
  const matches = db.prepare(`SELECT m.*, t1.name as team1_name, t2.name as team2_name
    FROM matches m LEFT JOIN teams t1 ON m.team1_id = t1.id LEFT JOIN teams t2 ON m.team2_id = t2.id
    WHERE m.stage_id = ? ORDER BY m.bracket_round, m.bracket_position`).all(req.params.stageId);
  const rounds = {};
  for (const m of matches) { const r = m.bracket_round || 0; if (!rounds[r]) rounds[r] = []; rounds[r].push(m); }
  res.json({ stage, rounds });
});

// STATS
app.get('/api/stats', (req, res) => {
  const cafeCount = db.prepare('SELECT COUNT(*) as c FROM cafes WHERE is_active = 1').get().c;
  const teamCount = db.prepare("SELECT COUNT(*) as c FROM teams WHERE status = 'approved'").get().c;
  const playerCount = db.prepare('SELECT COUNT(*) as c FROM players').get().c;
  const matchCount = db.prepare("SELECT COUNT(*) as c FROM matches WHERE status IN ('completed','walkover')").get().c;
  const liveCount = db.prepare("SELECT COUNT(*) as c FROM matches WHERE status = 'live'").get().c;
  const cityCount = db.prepare('SELECT COUNT(DISTINCT city) as c FROM cafes WHERE is_active = 1').get().c;
  res.json({ cafes: cafeCount, teams: teamCount, players: playerCount, matches: matchCount, liveMatches: liveCount, cities: cityCount, tournament: getInfo() });
});

// TOURNAMENT INFO
app.get('/api/tournament/info', (req, res) => res.json(getInfo()));

app.put('/api/tournament/info', authAdmin, (req, res) => {
  const upsert = db.prepare('INSERT OR REPLACE INTO tournament_info (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(req.body)) upsert.run(k, String(v));
  io.emit('tournament:infoChanged', getInfo());
  res.json(getInfo());
});

// SOCKET.IO
io.on('connection', (socket) => {
  socket.on('watch:match', ({ matchId }) => socket.join(`match:${matchId}`));
  socket.on('watch:bracket', ({ stageId }) => socket.join(`bracket:${stageId}`));
});

const distDir = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) return next();
    res.sendFile(path.join(distDir, 'index.html'), (err) => err && next());
  });
}

server.listen(PORT, () => console.log(`RIC League server ruleaza pe portul ${PORT}`));
