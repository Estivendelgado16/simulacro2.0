
## MER 1NF

![alt text](/imgs/1NFsimulacro2.1.png)


## MER 2NF

![alt text](/imgs/2nfS.png)

## MER 3NF

![alt text](/imgs/3nfs.png)




# Sistema de Gestión de Inventario de Vehículos

Aplicación web full-stack para gestionar el inventario de vehículos con funcionalidades de importación y exportación de datos mediante archivos CSV y Excel.

## Tabla de Contenidos

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [API Endpoints](#api-endpoints)
- [Uso de la Aplicación](#uso-de-la-aplicación)
- [Licencia](#licencia)

---

## Características

### Gestión de Inventario
-  Crear nuevos vehículos
-  Ver todos los vehículos del inventario
-  Buscar vehículos por ID
-  Actualizar información de vehículos
-  Eliminar vehículos del inventario

### Migración de Datos
-  **Importar** inventario desde archivos CSV o XLSX


---

## Tecnologías

### Backend
| Tecnología | Descripción |
|------------|-------------|
| Node.js | Entorno de ejecución JavaScript |
| Express | Framework web para API REST |
| MySQL | Base de datos relacional |
| Multer | Middleware para subida de archivos |
| csv-parser | Procesamiento de archivos CSV |
| xlsx | Lectura/escritura de archivos Excel |
| CORS | Habilitar solicitudes  |

### Frontend
| Tecnología | Descripción |
|------------|-------------|
| Vanilla JavaScript | Sin framework (JS puro) |
| Vite | Build tool y servidor de desarrollo |
| CSS3 | Estilos personalizados |

---

## Estructura del Proyecto

```
simulacro2.0/
├── backend/                    # Servidor Node.js
│   ├── src/
│   │   ├── app.js             # Configuración de Express
│   │   ├── server.js          # Punto de entrada del servidor
│   │   ├── config/
│   │   │   ├── mongo.js       # Configuración MongoDB
│   │   │   └── mysql.js       # Configuración MySQL
│   │   ├── controllers/
│   │   │   ├── inventaryController.js  # Lógica CRUD inventario
│   │   │   └── migrationController.js   # Lógica importación/exportación
│   │   └── routes/
│   │       ├── inventaryRoute.js        # Rutas CRUD
│   │       └── migrationRoute.js        # Rutas migración
│   ├── uploads/                # Archivos subidos temporalmente
│   ├── package.json
│   └── .env                   # Variables de entorno
│
└── frontend/                   # Aplicación web
    ├── src/
    │   ├── main.js            # Punto de entrada
    │   ├── styles.css        # Estilos globales
    │   ├── config/
    │   │   └── api.js        # Configuración de API
    │   ├── services/
    │   │   └── api.js        # Servicios API
    │   ├── components/
    │   │   ├── layout.js     # Componente de diseño
    │   │   └── toast.js      # Componente de notificaciones
    │   ├── pages/
    │   │   ├── homePage.js
    │   │   ├── inventoryPage.js    # Página de inventario
    │   │   ├── migrationPage.js   # Página de migración
    │   │   └── notFoundPage.js
    │   └── routes/
    │       ├── router.js     # Enrutador SPA
    │       └── routes.js     # Definición de rutas
    ├── index.html
    ├── package.json
    └── .gitignore
```

---

## Requisitos Previos

- **Node.js** (v14 o superior)
- **MySQL** (v5.7 o superior)
- **npm** o **yarn**

---

## Instalación

### 1. Clonar el repositorio

```bash
cd simulacro2.0
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Instalar dependencias del frontend

```bash
cd ../frontend
npm install
```

---

## Configuración

### Variables de Entorno del Backend

Crea un archivo `.env` en la carpeta `backend/` con las siguientes variables:

```env
# Puerto del servidor
PORT=3000

# Configuración MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=inventario

# Configuración MongoDB (opcional)
MONGO_URI=mongodb://localhost:27017/inventario
```

### Base de Datos MySQL

Ejecuta el siguiente SQL para crear la tabla de inventario:

```sql
CREATE DATABASE IF NOT EXISTS inventario;

USE inventario;

CREATE TABLE IF NOT EXISTS inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_vehicle VARCHAR(255) NOT NULL,
    count INT DEFAULT 0,
    stock INT DEFAULT 0,
    number_plate VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## Ejecución

### Iniciar el Backend

```bash
cd backend
npm run dev
```

El servidor se iniciara en: `http://localhost:3000`

### Iniciar el Frontend

En una nueva terminal:

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en: `http://localhost:5173` (o el puerto que indique Vite)

---

## API Endpoints

### Inventario (CRUD)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/inventory` | Obtener todos los vehículos |
| `GET` | `/api/inventory/:id` | Obtener vehículo por ID |
| `POST` | `/api/inventory` | Crear nuevo vehículo |
| `PUT` | `/api/inventory/:id` | Actualizar vehículo |
| `DELETE` | `/api/inventory/:id` | Eliminar vehículo |

#### Cuerpo para crear/actualizar vehículo:

```json
{
    "name_vehicle": "Toyota Corolla",
    "count": 5,
    "stock": 3,
    "number_plate": "ABC-123"
}
```

### Migración

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/migration/import` | Importar desde archivo (multipart/form-data) |
| `GET` | `/api/migration/export` | Exportar a CSV |
| `GET` | `/api/migration/template` | Descargar plantilla CSV |

---

## Uso de la Aplicación

### Página de Inventario

1. **Crear vehículo**: Completa el formulario con los datos del vehículo y haz clic en "Guardar"
2. **Ver inventario**: La tabla muestra todos los vehículos registrados
3. **Buscar por ID**: Ingresa un ID en el campo de búsqueda para ver los detalles de un vehículo específico
4. **Editar**: Haz clic en el botón "Editar" en la fila del vehículo para modificar sus datos
5. **Eliminar**: Haz clic en "Eliminar" para borrar un vehículo del inventario

### Página de Migración

 **Importar inventario**:
   - Haz clic en "Seleccionar archivo" y elige un archivo CSV, XLS o XLSX
   - El archivo debe tener las columnas: `name_vehicle`, `count`, `stock`, `number_plate`
   - Haz clic en "Subir y procesar" para importar los datos

### Formato del archivo de importación

```csv
name_vehicle,count,stock,number_plate
Toyota Corolla,10,5,ABC-123
Honda Civic,8,3,XYZ-789
Ford Focus,5,2,DEF-456
```




