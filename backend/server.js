const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const handlebars = require('handlebars');
const puppeteer = require('puppeteer');
const path = require('path');

const app = express();
const PORT = 3000;

// Middlewares: Los "cadeneros" del servidor
app.use(cors()); // Permite que tu React hable con este servidor sin bloqueos de seguridad
app.use(express.json()); // Le enseña al servidor a leer formatos JSON en las peticiones

// Ruta de diagnóstico (Para saber que el motor arrancó)
app.get('/', (req, res) => {
    res.send('🚀 Servidor Kukulcán V2.0 en línea y esperando órdenes.');
});

// Endpoint Principal: La fábrica de PDFs
app.post('/api/generar-pdf', async (req, res) => {
    try {
        console.log('📥 Petición de generación recibida. Procesando...');
        
        // 1. Extraemos los datos del "Botón Mágico" (El JSON que enviará React o la IA)
        const datosPlaneacion = req.body; 

        // 2. Cargar la plantilla HTML
        // NOTA: Por ahora usaré "primaria.hbs" fija para probar el puente. 
        // Más adelante conectaremos tu script de "Enrutamiento Inteligente".
        const templateHtml = await fs.readFile(path.join(__dirname, 'templates', 'primaria.hbs'), 'utf8');
        
        // 3. Compilar la plantilla con los datos inyectados
        const template = handlebars.compile(templateHtml);
        const finalHtml = template(datosPlaneacion);

        // 4. Iniciar Puppeteer (El navegador fantasma)
        console.log('⚙️ Encendiendo motor Chromium...');
        const browser = await puppeteer.launch();
        const page = await browser.newPage();

        await page.setContent(finalHtml, { waitUntil: 'networkidle0' });

        // 5. Imprimir PDF en memoria (Buffer) en lugar de guardarlo en tu disco duro
        const pdfBuffer = await page.pdf({
            format: 'Letter',
            printBackground: true,
            margin: { top: '0.5cm', bottom: '0.5cm', left: '0.5cm', right: '0.5cm' }
        });

        await browser.close();

        // 6. Enviar el PDF de regreso a la pantalla del usuario (React)
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=planeacion_kukulcan.pdf');
        res.send(pdfBuffer);
        
        console.log('✅ PDF despachado con éxito.');

    } catch (error) {
        console.error('❌ Error en la fábrica de PDFs:', error);
        res.status(500).json({ error: 'Fallo crítico al generar el documento.' });
    }
});

// Encender el motor principal
app.listen(PORT, () => {
    console.log(`🔥 Backend de Kukulcán escuchando en el puerto ${PORT}`);
});