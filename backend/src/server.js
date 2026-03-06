const app = require('./app');
const connectMongo = require('./config/mongo');
const db = require('./config/mysql');

require('dotenv').config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {

        const connection = await db.getConnection();
        console.log('Connect to mysql succesfull');
        connection.release();

        await connectMongo();

        app.listen(PORT, () => {
            console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
        });

    } catch (error) {

        console.error('Error conectando a la base de datos:', error);

    }
}

startServer();