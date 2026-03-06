const mongoose = require("mongoose");
require('dotenv').config();

const connectMongo = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB conectado")
    } catch (error) {
        console.error(error);
    }
};

module.exports = connectMongo;