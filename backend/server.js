const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const { Pool } = require('pg');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/static', express.static(path.join(process.cwd(), 'public')));

const pool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: Number(process.env.PG_PORT || 5432),
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || 'postgres',
  database: process.env.PG_DATABASE || 'games_shop',
});

const q = async (sql, params) => (await pool.query(sql, params)).rows;

app.get('/api/health', (_, res) => res.json({ ok: true }));

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Введите email и пароль' });
  try {
    const rows = await q('SELECT id, email, password, role_id FROM users WHERE email=$1', [email]);
    const user = rows[0];
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }
    res.json({ user: { id: user.id, email: user.email, role_id: user.role_id } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка сервера при авторизации' });
  }
});

app.get('/api/services', async (_req, res) => {
  try {
    const rows = await q(
      `SELECT id, name, description, price_cents, COALESCE(image_url,'') AS image_url
       FROM services ORDER BY id;`
    );
    
    const data = rows.map(r => ({
      ...r,
      image_url: r.image_url && r.image_url.trim()
        ? r.image_url
        : 'https://via.placeholder.com/640x360.png?text=${encodeURIComponent(r.name)}'
    }));
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Не удалось загрузить список игр' });
  }
});



const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`✅ API: http://localhost:${PORT}`));