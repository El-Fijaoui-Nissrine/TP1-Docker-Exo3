const express = require('express');
const app = express();
const port = 3000;

app.get('/', (req, res) => res.send('Welcome to Node App '));
app.get('/api/health', (req, res) => res.json({ status: 'UP' }));
app.get('/api/info', (req, res) => res.json({ env: process.env.NODE_ENV || 'dev' }));
app.get('/api/time', (req, res) => res.json({ time: new Date().toISOString() }));

app.listen(port, () => console.log(`Server started on port ${port}`));
