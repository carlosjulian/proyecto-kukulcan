const fs = require('fs');
const path = require('path');

// Configuración de rutas
const __dirname_actual = __dirname;

// Carpetas y archivos a ignorar (¡Muy importante no respaldar los PDFs ni módulos!)
const IGNORE_DIRS = ['node_modules', 'output', '.git'];
const IGNORE_FILES = ['package-lock.json', 'export_snapshot.js']; 

// Extensiones permitidas (Tus scripts, tus datos y tus plantillas)
const ALLOWED_EXTS = ['.js', '.json', '.hbs'];

// Archivo de salida
const OUTPUT_FILE = 'PROYECTO_KUKULCAN_SNAPSHOT.txt';

function getAllFiles(dirPath, arrayOfFiles) {
    const files = fs.readdirSync(dirPath);

    arrayOfFiles = arrayOfFiles || [];

    files.forEach(function (file) {
        const fullPath = path.join(dirPath, file);

        // Si es carpeta y no está en la lista negra, entra recursivamente
        if (fs.statSync(fullPath).isDirectory()) {
            if (!IGNORE_DIRS.includes(file)) {
                arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
            }
        } else {
            // Si es archivo, verifica extensión y lista negra
            const ext = path.extname(file);
            if (ALLOWED_EXTS.includes(ext) && !IGNORE_FILES.includes(file)) {
                arrayOfFiles.push(fullPath);
            }
        }
    });

    return arrayOfFiles;
}

// Ejecución
const allFiles = getAllFiles(__dirname_actual);
let content = `--- SNAPSHOT DEL PROYECTO KUKULCÁN (SISTEMA DE PLANEACIÓN V1.0) ---\n`;
content += `FECHA DE EXPORTACIÓN: ${new Date().toLocaleString()}\n\n`;

allFiles.forEach(file => {
    // Leemos el contenido
    const fileContent = fs.readFileSync(file, 'utf8');
    // Hacemos la ruta relativa para que se vea ordenada en el txt
    const relativePath = path.relative(__dirname_actual, file);

    content += `\n================================================================================\n`;
    content += `ARCHIVO: ${relativePath}\n`;
    content += `================================================================================\n`;
    content += `${fileContent}\n\n`;
});

// Guardar el archivo
fs.writeFileSync(OUTPUT_FILE, content);
console.log(`✅ ¡Snapshot Creado Exitosamente!`);
console.log(`📦 Se empaquetaron ${allFiles.length} archivos (.js, .json, .hbs).`);
console.log(`📁 Tu respaldo está listo en: ${OUTPUT_FILE}`);