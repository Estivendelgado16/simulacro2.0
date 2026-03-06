const express = require('express');
const cors = require('cors');
require('dotenv').config();

const inventoryController = require('./routes/inventaryRoute');
const migrationController = require('./routes/migrationRoute')

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.urlencoded({ extended: true}));

app.use('/api', inventoryController)
app.use('/api', migrationController)




module.exports = app;