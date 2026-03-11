const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'genesis-app');

const dirs = [
  'app/(auth)',
  'app/(tabs)/dashboard',
  'app/(tabs)/jurnal',
  'app/(tabs)/karier',
  'app/(tabs)/profil',
  'app/modal',
  'components',
  'features',
  'lib',
  'stores',
  'types'
];

dirs.forEach(d => {
  const p = path.join(baseDir, d);
  fs.mkdirSync(p, { recursive: true });
  fs.writeFileSync(path.join(p, 'index.ts'), '// Export module here\n');
});

console.log('Mobile folder structure created successfully.');
