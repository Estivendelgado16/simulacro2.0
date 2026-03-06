const express = require('express');
const router = express.Router();
const migrationController = require('../controllers/migrationController');

// Ruta para importar vehículos desde CSV
router.post('/upload-inventary', migrationController.upload.single('archivo'), migrationController.importVehicles);

// Ruta para exportar vehículos a CSV
router.get('/export-inventary', migrationController.exportVehicles);

// Ruta para obtener plantilla CSV
router.get('/template', migrationController.getTemplate);

module.exports = router;
