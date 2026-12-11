'use strict';
const path = require('path'); const { build } = require('./docx-lib');
const OUT = path.join(__dirname, '..', 'out');
const docs = [...require('./docs-legal'), ...require('./docs-sales'), ...require('./docs-delivery')];
(async () => { for (const d of docs) { await build({ ...d, file: path.join(OUT, d.file) }); console.log('✓', d.file); } })().catch((e) => { console.error(e); process.exit(1); });
