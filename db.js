require("dotenv").config();
const mariadb = require("mariadb");

//code partiall based on the mariadb practical

const pool = mariadb.createPool({
  host: process.env.DB_HOST || 'mariadb',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'user',
  password: process.env.DB_PASSWORD || 'pass',
  database: process.env.DB_NAME || 'audio_app',
});


//used to check the errors from the non root users
async function testConnection() {
  let conn;
  try 
  {
    conn = await pool.getConnection();
    console.log("Connected to database");
    //test query
    const rows = await conn.query("SELECT NOW() AS now");
    console.log("Database time:", rows[0].now);
  } catch (err) 
  {
    console.error("failed to connect to databased from:", err);

  } finally 

  {
    if (conn) conn.release();
  }
}

//initialize transcription table
async function initTables() {
  let conn;
  try 
  {
    conn = await pool.getConnection();
    console.log("Initializing tables...");

    await conn.query(
      `CREATE TABLE IF NOT EXISTS transcriptions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      filename VARCHAR(255) NOT NULL,
      original_path VARCHAR(500) NOT NULL,
      uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

    console.log("Table 'transcriptions' ready.");
  } catch (err) 
  {
    console.error("DB init failed:", err.message);

  } finally 
  {
    if (conn) 
    {
      conn.release();
      console.log("Connection released after table init.");

    }
  }
}

//test connection and table init
(async () => {
  await initTables();
  await testConnection();
})();

module.exports = pool;
