const db = require('../config/mysql');
const fs = require('fs');
const csv = require('csv-parser');
const XLSX = require('xlsx');
const multer = require('multer');
const path = require('path');

// Configuración de multer para subir archivos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = 'uploads/';
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'archivo-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /csv|xlsx|xls/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype) || file.mimetype.includes('spreadsheet');
        
        if (extname || mimetype) {
            return cb(null, true);
        } else {
            cb(new Error('Solo se permiten archivos CSV, XLSX o XLS'));
        }
    }
});

// Procesar archivo CSV
function processCSV(filePath, resultados) {
    const separator = detectCsvSeparator(filePath);

    return new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
            .pipe(csv({
                separator,
                mapHeaders: ({ header }) => normalizeHeader(header)
            }))
            .on('data', (data) => resultados.push(normalizeRow(data)))
            .on('end', () => resolve())
            .on('error', (error) => reject(error));
    });
}

function detectCsvSeparator(filePath) {
    const preview = fs.readFileSync(filePath, 'utf8').split(/\r?\n/, 1)[0] || '';
    const commas = (preview.match(/,/g) || []).length;
    const semicolons = (preview.match(/;/g) || []).length;
    return semicolons > commas ? ';' : ',';
}

function normalizeHeader(header = '') {
    return header
        .replace(/^\uFEFF/, '') // BOM
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_');
}

function normalizeRow(row = {}) {
    const normalized = {};
    for (const [key, value] of Object.entries(row)) {
        normalized[normalizeHeader(key)] = typeof value === 'string' ? value.trim() : value;
    }
    return normalized;
}

function toNumber(value, fallback = 0) {
    if (value === undefined || value === null || value === '') return fallback;
    const parsed = Number(String(value).replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : fallback;
}

function firstDefined(...values) {
    for (const value of values) {
        if (value !== undefined && value !== null && value !== '') return value;
    }
    return undefined;
}

function buildInventoryValues(fila = {}) {
    const nameVehicle = firstDefined(
        fila.name_vehicle,
        fila.nombre_vehiculo,
        fila.nombre,
        [fila.marca, fila.modelo, fila.año].filter(Boolean).join(' ').trim(),
        [fila.marca, fila.modelo].filter(Boolean).join(' ').trim()
    ) || 'Sin nombre';

    const count = toNumber(firstDefined(fila.count, fila.cantidad), 1);
    const stock = toNumber(firstDefined(fila.stock, fila.existencia), count);

    const numberPlate = firstDefined(
        fila.number_plate,
        fila.placa,
        fila.placa_vehiculo,
        fila.numero_placa
    ) || 'Sin placa';

    return [nameVehicle, count, stock, numberPlate];
}

// Procesar archivo XLSX
function processXLSX(filePath, resultados) {
    return new Promise((resolve, reject) => {
        try {
            const workbook = XLSX.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            const data = XLSX.utils.sheet_to_json(worksheet);

            data.forEach(row => resultados.push(normalizeRow(row)));
            
            resolve();
        } catch (error) {
            reject(error);
        }
    });
}

// Importar vehículos desde archivo CSV/XLSX
const importVehicles = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No se recibió ningún archivo' });
    }

    const resultados = [];
    const filePath = req.file.path;
    const fileExtension = req.file.originalname.split('.').pop().toLowerCase();

    try {
        if (fileExtension === 'csv') {
            await processCSV(filePath, resultados);
        } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
            await processXLSX(filePath, resultados);
        } else {
            fs.unlinkSync(filePath);
            return res.status(400).json({ error: 'Formato de archivo no soportado. Use CSV o XLSX' });
        }

        if (resultados.length === 0) {
            fs.unlinkSync(filePath);
            return res.status(400).json({ error: 'El archivo está vacío' });
        }

        let insertados = 0;
        let errores = [];

        for (const fila of resultados) {
            const sql = `INSERT INTO inventory (name_vehicle, count, stock, number_plate) VALUES (?, ?, ?, ?)`;
            const valores = buildInventoryValues(fila);

            try {
                await db.execute(sql, valores);
                insertados++;
            } catch (err) {
                console.error("Error al insertar fila:", err.message);
                errores.push(err.message);
            }
        }

        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        if (insertados === 0) {
            return res.status(400).json({
                error: 'No se pudo insertar ninguna fila en inventory',
                formato: fileExtension,
                total_filas: resultados.length,
                insertados,
                fallidos: errores.length,
                detalles_errores: errores.slice(0, 5)
            });
        }

        res.json({
            mensaje: 'Migración completada',
            formato: fileExtension,
            total_filas: resultados.length,
            insertados: insertados,
            fallidos: errores.length,
            detalles_errores: errores.length > 0 ? errores.slice(0, 5) : []
        });

    } catch (error) {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).json({ error: 'Error al procesar el archivo: ' + error.message });
    }
};

// Exportar vehículos a CSV
const exportVehicles = async (req, res) => {
    try {
        const sql = `SELECT * FROM inventory`;
        const [rows] = await db.execute(sql);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'No hay vehículos para exportar' });
        }

        // Crear CSV
        const headers = ['name_vehicle', 'count', 'stock', 'number_plate'];
        let csvContent = headers.join(',') + '\n';

        rows.forEach(row => {
            const rowData = [
                row.name_vehicle || '',
                row.count || 0,
                row.stock || 0,
                row.number_plate || ''
            ];
            csvContent += rowData.join(',') + '\n';
        });

        // Configurar headers para descarga
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=inventario_exportado.csv');

        res.send(csvContent);

    } catch (error) {
        console.error("Error al exportar:", error);
        res.status(500).json({ error: 'Error al exportar el inventario: ' + error.message });
    }
};

// Obtener plantilla CSV
const getTemplate = async (req, res) => {
    try {
        const template = 'name_vehicle,count,stock,number_plate\nEjemplo Vehículo,10,5,ABC-123';

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=plantilla_inventario.csv');
        res.send(template);

    } catch (error) {
        res.status(500).json({ error: 'Error al generar la plantilla: ' + error.message });
    }
};

// Exportar multer upload para uso en rutas
module.exports = { upload, importVehicles, exportVehicles, getTemplate };
