require('dotenv').config();
const { initializeSchema } = require('./db/pool');
const app = require('./app');

const PORT = process.env.PORT || 3000;

initializeSchema()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`HR Management API listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database schema:', err);
    process.exit(1);
  });


