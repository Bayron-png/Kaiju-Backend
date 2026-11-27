require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el archivo .env. El login no funcionará.');
}

require('./src/config/db');
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\u2FBE API Express lista | Puerto: ${PORT} \u2FBE`);
});
