const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'genesis-web');

const dirs = [
  'app/dashboard',
  'app/jurnal',
  'app/karier',
  'app/profil',
  'components/ui',
  'components/charts',
  'components/modals',
  'lib',
  'public/icons',
  'store'
];

dirs.forEach(d => {
  const p = path.join(baseDir, d);
  fs.mkdirSync(p, { recursive: true });
});

console.log('Web folder structure created successfully.');
