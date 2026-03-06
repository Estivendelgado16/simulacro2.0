const db = require('../config/mysql');

// Crear un nuevo vehículo en el inventario
exports.createCar = async (req, res) => {
    try {
        const {
            name_vehicle,
            count,
            stock,
            number_plate
        } = req.body;

        const sql = `
        INSERT INTO inventory (name_vehicle, count, stock, number_plate)
        VALUES (?, ?, ?, ?)
        `

        const [result] = await db.execute(sql, [
            name_vehicle,
            count,
            stock,
            number_plate
        ])

        res.status(201).json({
            mensaje: "Vehículo creado exitosamente",
            id: result.insertId
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Error al crear vehículo'
        })
    }
};

// Obtener todos los vehículos del inventario
exports.getAllInventory = async (req, res) => {
    try {
        const sql = `SELECT * FROM inventory`;
        
        const [rows] = await db.execute(sql);
        
        res.status(200).json(rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Error al obtener el inventario'
        })
    }
};

// Obtener un vehículo por ID
exports.getInventoryById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const sql = `SELECT * FROM inventory WHERE id_inventory = ?`;
        
        const [rows] = await db.execute(sql, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Vehículo no encontrado'
            });
        }
        
        res.status(200).json(rows[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Error al obtener el vehículo'
        })
    }
};

// Actualizar un vehículo
exports.updateInventory = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name_vehicle,
            count,
            stock,
            number_plate
        } = req.body;

        const sql = `
        UPDATE inventory 
        SET name_vehicle = ?, count = ?, stock = ?, number_plate = ?
        WHERE id = ?
        `;

        const [result] = await db.execute(sql, [
            name_vehicle,
            count,
            stock,
            number_plate,
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Vehículo no encontrado'
            });
        }

        res.status(200).json({
            mensaje: "Vehículo actualizado exitosamente"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Error al actualizar el vehículo'
        })
    }
};

// Eliminar un vehículo
exports.deleteInventory = async (req, res) => {
    try {
        const { id } = req.params;
        
        const sql = `DELETE FROM inventory WHERE id = ?`;
        
        const [result] = await db.execute(sql, [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Vehículo no encontrado'
            });
        }
        
        res.status(200).json({
            mensaje: "Vehículo eliminado exitosamente"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: 'Error al eliminar el vehículo'
        })
    }
};

