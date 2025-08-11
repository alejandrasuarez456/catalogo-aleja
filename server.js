const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Función para leer datos del archivo JSON
function loadData() {
    try {
        const data = fs.readFileSync('database.json', 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.log('Archivo database.json no encontrado, creando datos por defecto...');
        const defaultData = {
            products: [],
            whatsappNumber: "573242821055",
            lastUpdate: new Date().toISOString()
        };
        saveData(defaultData);
        return defaultData;
    }
}

// Función para guardar datos en el archivo JSON
function saveData(data) {
    try {
        data.lastUpdate = new Date().toISOString();
        fs.writeFileSync('database.json', JSON.stringify(data, null, 2));
        console.log('✅ Datos guardados exitosamente');
    } catch (error) {
        console.error('❌ Error al guardar datos:', error);
    }
}

// Cargar datos al iniciar
let appData = loadData();

// Rutas de la API
app.get('/api/data', (req, res) => {
    try {
        res.json(appData);
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error al obtener datos' });
    }
});

app.post('/api/data', (req, res) => {
    try {
        appData = { ...appData, ...req.body };
        saveData(appData);
        res.json({ success: true, message: 'Datos guardados exitosamente' });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error al guardar datos' });
    }
});

// Iniciar servidor
const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
});

// Manejo de cierre del servidor
process.on('SIGTERM', () => {
    console.log('🛑 Cerrando servidor...');
    server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('🛑 Cerrando servidor...');
    server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
    });
});