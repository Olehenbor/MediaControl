const fs = require('fs');
const path = require('path');

const distPath = path.join(__dirname, '../dist-electron');

if (!fs.existsSync(distPath)) {
    fs.mkdirSync(distPath, { recursive: true });
}

fs.writeFileSync(path.join(distPath, 'package.json'), '{"type": "commonjs"}');
console.log('Created dist-electron/package.json to enforce CommonJS');
