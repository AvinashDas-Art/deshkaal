-- देशकाल: पाठकों का डेटाबेस (Cloudflare D1)
CREATE TABLE IF NOT EXISTS users   (email TEXT PRIMARY KEY, name TEXT, saved TEXT DEFAULT '[]', favs TEXT DEFAULT '[]', created INTEGER);
CREATE TABLE IF NOT EXISTS tokens  (token TEXT PRIMARY KEY, email TEXT, name TEXT, exp INTEGER);
CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY, email TEXT, exp INTEGER);
CREATE TABLE IF NOT EXISTS subscribers(email TEXT PRIMARY KEY, created INTEGER, source TEXT);
-- चौपाल: लेखों पर पाठकों की राय (functions/api/charcha.js ख़ुद भी ये तालिकाएं बना लेता है)
CREATE TABLE IF NOT EXISTS charcha(id INTEGER PRIMARY KEY AUTOINCREMENT, thread TEXT NOT NULL, parent INTEGER, name TEXT, place TEXT, text TEXT, lang TEXT, url TEXT, created INTEGER, status TEXT DEFAULT 'ok', member INTEGER DEFAULT 0, likes INTEGER DEFAULT 0, iph TEXT);
CREATE INDEX IF NOT EXISTS charcha_thread ON charcha(thread, status);
CREATE INDEX IF NOT EXISTS charcha_iph ON charcha(iph, created);
CREATE TABLE IF NOT EXISTS charcha_likes(cid INTEGER, iph TEXT, PRIMARY KEY(cid, iph));
