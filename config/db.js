const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  port:3310,
  user: 'root',
  password: '1234',
  database: 'chat_app'
});

module.exports = pool;
