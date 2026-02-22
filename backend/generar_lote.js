const fs = require('fs-extra');
const handlebars = require('handlebars');
const puppeteer = require('puppeteer');
const path = require('path');

// Carpetas
const DATA_DIR = path.join(__dirname, 'data');
const OUTPUT_DIR = path.join(__dirname, 'output');
const TEMPLATES_DIR = path.join(__dirname, 'templates');

(async () => {
    try {
        console.log('📋 Iniciando generador EXCLUSIVO de Listas de Cotejo...');

        // 1. Cargar SOLO la plantilla de Lista de Cotejo (Ahorramos memoria)
        console.log('📂 Cargando plantilla lista_cotejo.hbs...');
        const htmlLista = await fs.readFile(path.join(TEMPLATES_DIR, 'lista_cotejo.hbs'), 'utf8');
        const templateLista = handlebars.compile(htmlLista);

        // 2. Preparar salida
        await fs.ensureDir(OUTPUT_DIR);

        // 3. Leer archivos y FILTRAR (Aquí está el truco)
        const files = await fs.readdir(DATA_DIR);
        
        // FILTRO ESTRICTO: Solo archivos .json QUE TENGAN 'lista_cotejo' en el nombre
        const jsonFiles = files.filter(file => 
            file.endsWith('.json') && file.toLowerCase().includes('lista_cotejo')
        );

        if (jsonFiles.length === 0) {
            console.log('⚠️ No encontré archivos JSON que contengan "lista_cotejo" en el nombre.');
            return;
        }

        console.log(`📄 Se encontraron ${jsonFiles.length} listas para procesar.`);

        // 4. Iniciar Navegador
        const browser = await puppeteer.launch();

        // 5. Bucle Maestro
        for (const file of jsonFiles) {
            const jsonPath = path.join(DATA_DIR, file);
            const data = await fs.readJson(jsonPath);
            
            console.log(`🔄 Procesando: ${file}...`);

            // Como ya filtramos antes, sabemos que TODOS usan la misma plantilla
            const finalHtml = templateLista(data);

            // Generar PDF
            const page = await browser.newPage();
            try {
                await page.setContent(finalHtml, { waitUntil: 'load', timeout: 60000 });
                
                const pdfName = file.replace('.json', '.pdf');
                const pdfPath = path.join(OUTPUT_DIR, pdfName);

                await page.pdf({
                    path: pdfPath,
                    format: 'Letter',
                    printBackground: true,
                    margin: { top: '0.5cm', bottom: '0.5cm', left: '0.5cm', right: '0.5cm' }
                });
                
                console.log(`✅ Generado: ${pdfName}`);

            } catch (error) {
                console.error(`❌ Error en ${file}:`, error.message);
            } finally {
                await page.close();
            }
        }

        await browser.close();
        console.log('🎉 ¡Proceso terminado! Solo se generaron las Listas de Cotejo.');

    } catch (e) {
        console.error('❌ Error fatal:', e);
    }
})();