const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await testConnection();
    console.log('MySQL connection verified (eridesync_db).');
    app.listen(PORT, () => {
      console.log(`E-RIDESYNC Backend listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MySQL database:', err.message);
    process.exit(1);
  }
}

startServer();
