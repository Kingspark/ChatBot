const app = require('./app');
const env = require('./config/env');
const { pool } = require('./config/database');
const { runMigrations } = require('../scripts/migrationRunner');

// Applies pending SQL migrations before serving traffic. Enabled via
// RUN_MIGRATIONS_ON_BOOT so a freshly provisioned database (e.g. a new
// managed MySQL instance) creates its schema without a manual step.
const migrateOnBoot = async () => {
  const result = await runMigrations({
    host: env.mysqlHost,
    port: env.mysqlPort,
    user: env.mysqlUser,
    password: env.mysqlPassword,
    database: env.mysqlDatabase,
  });

  console.log(
    `Migrations on boot: ${result.newlyApplied} applied, ${result.alreadyApplied} already present.`
  );
};

// Starts HTTP server without blocking on database initialization.
const startServer = async () => {
  try {
    if (env.runMigrationsOnBoot) {
      await migrateOnBoot();
    }

    app.listen(env.port, () => {
      console.log(`Backend server listening on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Closes DB pool on termination signals to avoid dangling connections.
const shutdown = async () => {
  try {
    await pool.end();
  } catch (error) {
    console.error('Failed to close DB pool:', error.message);
  } finally {
    process.exit(0);
  }
};

// Graceful shutdown hooks for local stop and process managers.
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();
