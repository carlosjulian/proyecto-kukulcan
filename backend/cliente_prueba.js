const fs = require('fs');

async function probarFábricaPDF() {
    try {
        console.log('🚀 Iniciando simulador del Frontend...');

        // 1. Leemos uno de tus JSON reales que movimos a la carpeta data/
        // Vamos a usar el de primaria robótica para probar la plantilla que configuramos
        const jsonPath = './data/primaria_1_robotica.json';
        const datosSimulados = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

        console.log('📦 Enviando datos al servidor local (Puerto 3000)...');

        // 2. Hacemos la petición POST a tu servidor Express
        const response = await fetch('http://localhost:3000/api/generar-pdf', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosSimulados)
        });

        // 3. Verificamos si el servidor respondió con éxito
        if (!response.ok) {
            throw new Error(`El servidor respondió con error: ${response.status} ${response.statusText}`);
        }

        // 4. Transformamos la respuesta en un archivo físico
        console.log('📥 Recibiendo documento PDF...');
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        // Lo guardamos para que puedas abrirlo
        fs.writeFileSync('prueba_api_exitosa.pdf', buffer);
        
        console.log('✅ ¡Éxito total! El PDF se guardó como "prueba_api_exitosa.pdf"');

    } catch (error) {
        console.error('❌ Falló la prueba:', error.message);
    }
}

probarFábricaPDF();