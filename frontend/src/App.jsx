import React, { useState } from 'react';

function App() {
  // 1. La Memoria del Componente (El Estado)
  const [formData, setFormData] = useState({
    nivelEducativo: 'Secundaria', // Valor por defecto
    grado: '',
    asignatura: '',
    tema: '',
    sesiones: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // 2. El Controlador de Sensores (Actualiza la memoria en tiempo real)
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

 // 3. El Disparador (El "Botón Mágico" conectado a la API)
  const handleSubmit = async (e) => {
    e.preventDefault(); // Evita que la página se recargue
    setIsSubmitting(true);
    
    try {
      console.log('🚀 Lanzando petición al backend Kukulcán...', formData);
      
      // 1. Enviamos el JSON al servidor Node.js
      const response = await fetch('http://localhost:3000/api/generar-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      // 2. Verificamos si el servidor nos dio luz verde
      if (!response.ok) {
        throw new Error('El servidor rechazó la petición.');
      }

      // 3. Transformamos la respuesta binaria en un archivo (Blob)
      const blob = await response.blob();

      // 4. Magia del navegador: Crear un enlace virtual para forzar la descarga
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      
      // Le damos un nombre dinámico usando los datos que escribió el maestro
      link.setAttribute('download', `Planeacion_${formData.asignatura}_${formData.grado}.pdf`);
      
      // Simulamos el clic y limpiamos la memoria
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      // ¡Éxito!
      console.log('✅ PDF descargado exitosamente.');

    } catch (error) {
      console.error('❌ Error de conexión:', error);
      alert('Hubo un problema al conectar con el servidor. ¿Está encendido el Backend?');
    } finally {
      setIsSubmitting(false); // Volvemos a habilitar el botón
    }
  };

  // 4. La Interfaz Gráfica (Tailwind CSS)
  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 flex justify-center">
      <div className="max-w-2xl w-full space-y-8 bg-white p-10 rounded-xl shadow-lg border-t-4 border-blue-900">
        
        {/* Encabezado */}
        <div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">
            Kukulcán SaaS
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Generador Inteligente de Planeaciones NEM
          </p>
        </div>

        {/* Formulario */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Campo: Nivel Educativo (Select) */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Nivel Educativo</label>
              <select
                name="nivelEducativo"
                value={formData.nivelEducativo}
                onChange={handleChange}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="Primaria">Primaria</option>
                <option value="Secundaria">Secundaria</option>
                <option value="Preparatoria">Preparatoria</option>
              </select>
            </div>

            {/* Campo: Grado */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Grado</label>
              <input
                type="text"
                name="grado"
                value={formData.grado}
                onChange={handleChange}
                placeholder="Ej. 1°, 3er Semestre"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>

            {/* Campo: Asignatura */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Asignatura</label>
              <input
                type="text"
                name="asignatura"
                value={formData.asignatura}
                onChange={handleChange}
                placeholder="Ej. Informática, Robótica"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>

            {/* Campo: Tema (Ocupa todo el ancho) */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Tema del Proyecto</label>
              <input
                type="text"
                name="tema"
                value={formData.tema}
                onChange={handleChange}
                placeholder="Ej. Simulador de Sismos con poleas"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>

            {/* Campo: Sesiones */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Número de Sesiones</label>
              <input
                type="number"
                name="sesiones"
                value={formData.sesiones}
                onChange={handleChange}
                min="1"
                max="20"
                placeholder="Ej. 4"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
          </div>

          {/* Botón Mágico */}
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-900 hover:bg-blue-800'
              } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-900 transition-colors`}
            >
              {isSubmitting ? 'Procesando...' : '✨ Generar Planeación Mágica'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

export default App;