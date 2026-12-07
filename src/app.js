'use strict';
const path = require('node:path');
const express = require('express');
const config = require('./config');
const settings = require('./settings');
const views = require('./views');
const auth = require('./auth');
const { securityHeaders } = require('./security');
const { pages, api } = require('./routes/public');
const adminApi = require('./routes/admin');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);

  app.use(securityHeaders);
  app.use(express.json({ limit: '200kb' }));

  const pub = path.join(__dirname, '..', 'public');
  app.use(express.static(pub, { index: false, maxAge: config.isProd ? '7d' : 0 }));
  app.get(['/admin', '/admin/'], (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(path.join(pub, 'admin', 'index.html'));
  });

  app.use('/api/admin', auth.loadUser, (req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); }, adminApi);
  app.use('/api', api);
  app.use(pages);

  // 404
  app.use((req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
    const m = views.message(settings.getAll(), { title: 'Page not found', text: "Sorry — we couldn't find that page.", status: 404 });
    res.status(404).type('html').send(m.html);
  });

  // Errors
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    let status = err.status || err.statusCode || 500;
    if (err.type === 'entity.parse.failed') status = 400;
    if (err.type === 'entity.too.large') status = 413;
    if (status >= 500) console.error(err);
    const message = status >= 500 ? 'Something went wrong. Please try again.' : err.status ? err.message : 'Bad request';
    if (req.path.startsWith('/api/')) return res.status(status).json({ error: message, fields: err.details });
    const m = views.message(settings.getAll(), { title: status === 404 ? 'Page not found' : 'Something went wrong', text: message, status });
    res.status(status).type('html').send(m.html);
  });

  return app;
}

module.exports = { createApp };
