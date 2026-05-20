/**
 * SISTEMA BIBLIOTECARIO - Lógica de Negocio y DOM
 * Archivo principal de JavaScript vanilla.
 */

// Estado global de la aplicación (Arreglo de objetos)
let libros = [];

// Elementos del DOM
const formulario = document.getElementById('libro-form');
const listaLibros = document.getElementById('lista-libros');
const inputBuscar = document.getElementById('buscar');
const selectFiltroCategoria = document.getElementById('filtro-categoria');
const contadorLibros = document.getElementById('contador-libros');
const mensajeExito = document.getElementById('mensaje-exito');

// Event Listeners principales
document.addEventListener('DOMContentLoaded', inicializarApp);
formulario.addEventListener('submit', manejarEnvioFormulario);
inputBuscar.addEventListener('input', aplicarFiltros);
selectFiltroCategoria.addEventListener('change', aplicarFiltros);

// IA SUPPORT: Se agregó delegación de eventos en el contenedor principal 
// en lugar de añadir listeners individuales a cada botón, mejorando el rendimiento.
listaLibros.addEventListener('click', manejarAccionesTarjeta);

// Limpiar errores al escribir
const inputs = formulario.querySelectorAll('input, select');
inputs.forEach(input => {
    input.addEventListener('input', () => limpiarError(input.id));
    input.addEventListener('change', () => limpiarError(input.id));
});

/**
 * Inicializa la aplicación con algunos datos de prueba (opcional) o vacía.
 */
function inicializarApp() {
    renderizarLibros(libros);
}

/**
 * IA SUPPORT: Función para prevenir ataques XSS.
 * Sanitiza los textos reemplazando caracteres especiales de HTML.
 * Aunque usemos textContent, esta es una buena práctica de defensa en profundidad.
 * @param {string} texto - Texto a sanitizar
 * @returns {string} Texto sanitizado
 */
function sanitizarTexto(texto) {
    const mapaCaracteres = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        "/": '&#x2F;',
    };
    const reg = /[&<>"'/]/ig;
    return texto.replace(reg, (match) => (mapaCaracteres[match]));
}

/**
 * Maneja el evento submit del formulario.
 */
function manejarEnvioFormulario(evento) {
    evento.preventDefault(); // IA SUPPORT: Evita la recarga de página (Single Page Application feel)

    if (validarFormulario()) {
        crearLibro();
        formulario.reset();
        
        // Mostrar mensaje de éxito temporalmente
        mensajeExito.classList.remove('oculto');
        setTimeout(() => {
            mensajeExito.classList.add('oculto');
        }, 3000);
    }
}

/**
 * Valida todos los campos del formulario.
 * IA SUPPORT: Optimización de validaciones mediante expresiones regulares 
 * y validación cruzada del año.
 * @returns {boolean} True si es válido, False si hay errores.
 */
function validarFormulario() {
    let esValido = true;
    
    // Obtener valores (sin sanitizar aún para validar contenido real)
    const titulo = document.getElementById('titulo').value.trim();
    const autor = document.getElementById('autor').value.trim();
    const categoria = document.getElementById('categoria').value;
    const anio = document.getElementById('anio').value;
    const estado = document.getElementById('estado').value;

    // IA SUPPORT: Regex para autor (solo letras, espacios y acentos)
    const regexSoloTexto = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\.,]+$/;

    // Validación Título
    if (titulo === '') {
        mostrarError('titulo', 'El título es obligatorio.');
        esValido = false;
    } else if (titulo.length < 2) {
        mostrarError('titulo', 'El título debe tener al menos 2 caracteres.');
        esValido = false;
    }

    // Validación Autor
    if (autor === '') {
        mostrarError('autor', 'El autor es obligatorio.');
        esValido = false;
    } else if (!regexSoloTexto.test(autor)) {
        mostrarError('autor', 'El autor contiene caracteres inválidos (solo letras permitidas).');
        esValido = false;
    }

    // Validación Categoría
    if (categoria === '') {
        mostrarError('categoria', 'Debe seleccionar una categoría.');
        esValido = false;
    }

    // Validación Año
    const anioActual = new Date().getFullYear();
    if (anio === '') {
        mostrarError('anio', 'El año es obligatorio.');
        esValido = false;
    } else if (isNaN(anio) || anio < 1000 || anio > anioActual) {
        mostrarError('anio', `Ingrese un año válido (1000 - ${anioActual}).`);
        esValido = false;
    }

    // Validación Estado
    if (estado === '') {
        mostrarError('estado', 'Debe seleccionar un estado.');
        esValido = false;
    }

    return esValido;
}

/**
 * Muestra un mensaje de error visual en el formulario.
 */
function mostrarError(idInput, mensaje) {
    const input = document.getElementById(idInput);
    const spanError = document.getElementById(`error-${idInput}`);
    
    input.classList.add('error');
    // IA SUPPORT: Uso estricto de textContent para inyectar mensajes, evitando innerHTML
    spanError.textContent = mensaje;
}

/**
 * Limpia el estado de error de un input.
 */
function limpiarError(idInput) {
    const input = document.getElementById(idInput);
    const spanError = document.getElementById(`error-${idInput}`);
    
    if (input && spanError) {
        input.classList.remove('error');
        spanError.textContent = '';
    }
}

/**
 * Crea el objeto libro, lo añade al arreglo y actualiza la vista.
 */
function crearLibro() {
    // Extracción y sanitización de datos
    const nuevoLibro = {
        id: Date.now().toString(), // Generación de ID único
        titulo: sanitizarTexto(document.getElementById('titulo').value.trim()),
        autor: sanitizarTexto(document.getElementById('autor').value.trim()),
        categoria: document.getElementById('categoria').value,
        anio: parseInt(document.getElementById('anio').value),
        estado: document.getElementById('estado').value
    };

    // Agregar al inicio del arreglo
    libros.unshift(nuevoLibro);
    
    // Actualizar vista manteniendo filtros si los hay
    aplicarFiltros();
}

/**
 * IA SUPPORT: Uso de createElement y textContent/setAttribute en lugar de plantillas de strings con innerHTML.
 * Esto asegura que ningún script malicioso inyectado pueda ejecutarse.
 * Renderiza la lista de libros en el DOM.
 * @param {Array} listaARenderizar - Arreglo de libros a mostrar
 */
function renderizarLibros(listaARenderizar) {
    // Vaciamos el contenedor primero (aquí innerHTML = '' es seguro porque no inyectamos datos de usuario)
    listaLibros.innerHTML = '';
    
    // Actualizar contador
    contadorLibros.textContent = listaARenderizar.length;

    if (listaARenderizar.length === 0) {
        const mensajeVacio = document.createElement('div');
        mensajeVacio.className = 'mensaje-vacio';
        mensajeVacio.textContent = 'No hay libros que coincidan con la búsqueda o el catálogo está vacío.';
        listaLibros.appendChild(mensajeVacio);
        return;
    }

    // Iterar y crear elementos DOM
    listaARenderizar.forEach(libro => {
        const card = document.createElement('article');
        card.className = 'libro-card';
        card.dataset.id = libro.id; // Guardamos el ID para la delegación de eventos

        // Contenido Principal
        const infoDiv = document.createElement('div');
        infoDiv.className = 'libro-info';

        const tituloEl = document.createElement('h3');
        tituloEl.textContent = libro.titulo;

        const autorEl = document.createElement('p');
        autorEl.className = 'libro-autor';
        autorEl.textContent = libro.autor;

        const detallesEl = document.createElement('p');
        detallesEl.textContent = `Publicado en: ${libro.anio}`;

        // Badges (Categoría y Estado)
        const badgesDiv = document.createElement('div');
        badgesDiv.style.marginTop = '10px';

        const badgeCategoria = document.createElement('span');
        badgeCategoria.className = 'badge categoria';
        badgeCategoria.textContent = libro.categoria;

        const badgeEstado = document.createElement('span');
        badgeEstado.className = `badge ${libro.estado.toLowerCase()}`;
        badgeEstado.textContent = libro.estado;

        badgesDiv.appendChild(badgeCategoria);
        badgesDiv.appendChild(badgeEstado);

        infoDiv.appendChild(tituloEl);
        infoDiv.appendChild(autorEl);
        infoDiv.appendChild(detallesEl);
        infoDiv.appendChild(badgesDiv);

        // Acciones (Botones)
        const accionesDiv = document.createElement('div');
        accionesDiv.className = 'card-actions';

        const btnEstado = document.createElement('button');
        btnEstado.className = 'btn-accion btn-estado';
        btnEstado.dataset.accion = 'cambiar-estado';
        btnEstado.textContent = libro.estado === 'Disponible' ? 'Marcar Prestado' : 'Marcar Disponible';

        const btnEliminar = document.createElement('button');
        btnEliminar.className = 'btn-accion btn-eliminar';
        btnEliminar.dataset.accion = 'eliminar';
        btnEliminar.textContent = 'Eliminar';

        accionesDiv.appendChild(btnEstado);
        accionesDiv.appendChild(btnEliminar);

        // Ensamblar Tarjeta
        card.appendChild(infoDiv);
        card.appendChild(accionesDiv);

        // Añadir al DOM
        listaLibros.appendChild(card);
    });
}

/**
 * Delegación de eventos para las acciones de las tarjetas.
 */
function manejarAccionesTarjeta(evento) {
    const boton = evento.target.closest('.btn-accion');
    if (!boton) return;

    // Obtener el ID de la tarjeta padre
    const card = boton.closest('.libro-card');
    const idLibro = card.dataset.id;
    const accion = boton.dataset.accion;

    if (accion === 'eliminar') {
        eliminarLibro(idLibro);
    } else if (accion === 'cambiar-estado') {
        cambiarEstado(idLibro);
    }
}

/**
 * Elimina un libro del arreglo y actualiza la vista.
 * @param {string} id - ID del libro a eliminar
 */
function eliminarLibro(id) {
    // Confirmación visual simple
    if (confirm('¿Está seguro de que desea eliminar este ejemplar del catálogo?')) {
        libros = libros.filter(libro => libro.id !== id);
        aplicarFiltros();
    }
}

/**
 * Cambia el estado de un libro.
 * @param {string} id - ID del libro
 */
function cambiarEstado(id) {
    // IA SUPPORT: Uso de map para crear un nuevo arreglo inmutable (buena práctica funcional)
    libros = libros.map(libro => {
        if (libro.id === id) {
            const nuevoEstado = libro.estado === 'Disponible' ? 'Prestado' : 'Disponible';
            return { ...libro, estado: nuevoEstado };
        }
        return libro;
    });
    
    aplicarFiltros();
}

/**
 * Filtra el arreglo de libros basado en búsqueda de texto y categoría.
 */
function aplicarFiltros() {
    const textoBusqueda = inputBuscar.value.toLowerCase().trim();
    const categoriaFiltro = selectFiltroCategoria.value;

    const librosFiltrados = libros.filter(libro => {
        // Filtrar por texto (título o autor)
        const coincideTexto = libro.titulo.toLowerCase().includes(textoBusqueda) || 
                              libro.autor.toLowerCase().includes(textoBusqueda);
        
        // Filtrar por categoría
        const coincideCategoria = categoriaFiltro === 'Todas' || libro.categoria === categoriaFiltro;

        return coincideTexto && coincideCategoria;
    });

    renderizarLibros(librosFiltrados);
}
