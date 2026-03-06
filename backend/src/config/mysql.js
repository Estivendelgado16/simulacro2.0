const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DB
});

console.log("HOST:", process.env.MYSQL_HOST);
console.log("user:", process.env.MYSQL_USER);
console.log("PASSWORD:", process.env.MYSQL_PASSWORD);
console.log("DATABASE:", process.env.MYSQL_DB);

module.exports = pool;