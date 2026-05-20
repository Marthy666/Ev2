# Documentación de Apoyo de Inteligencia Artificial (IA)

En el desarrollo de este sistema bibliotecario, se utilizó IA como asistente de codificación para optimizar funciones, asegurar el código e implementar las mejores prácticas de la industria, cumpliendo estrictamente con los requisitos académicos de no usar frameworks.

## 🤖 Prompts Utilizados

Durante el desarrollo, se plantearon necesidades específicas a la IA similares a:

1. *"Necesito una expresión regular en JS para validar el nombre de un autor, que solo permita letras, espacios y caracteres latinos con acentos, pero rechace números o símbolos extraños."*
2. *"¿Cuál es la forma más segura de agregar elementos al DOM en Vanilla JS si los datos provienen de un input del usuario para evitar ataques XSS?"*
3. *"Tengo una lista de tarjetas. En lugar de agregar un eventListener a cada botón de 'Eliminar', ¿cómo puedo optimizarlo usando delegación de eventos?"*

## 🛠️ Optimizaciones y Mejoras Aplicadas gracias a la IA

### 1. Seguridad contra XSS (Cross-Site Scripting)
La IA sugirió **evitar el uso de `innerHTML`** para la inserción de cualquier dato proveniente de inputs (Título, Autor). 
- **Solución implementada:** Se construyó la función `renderizarLibros` utilizando `document.createElement()` de manera intensiva, y se inyectaron los datos usando estrictamente la propiedad `textContent`. Esto garantiza que, si un usuario ingresa un script malicioso (ej. `<script>alert('hack')</script>`), el navegador lo interprete como texto literal y no como código ejecutable.
- Adicionalmente, se implementó una función `sanitizarTexto()` como defensa en profundidad antes de guardar los datos en el arreglo.

### 2. Validaciones Robustas
Se mejoró la función `validarFormulario()` utilizando una **expresión regular (Regex)** validada por IA para el campo Autor: `/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\.,]+$/`. Esto asegura que el formulario bloquee nombres inválidos (como `John123` o `Autor!@#`). Además, se implementó lógica cruzada para asegurar que el "Año" ingresado no sea mayor al año actual mediante `new Date().getFullYear()`.

### 3. Rendimiento (Delegación de Eventos)
En lugar de asignar un `addEventListener` individual a cada botón de "Eliminar" o "Cambiar Estado" en cada tarjeta generada (lo cual consumiría más memoria al tener muchos libros), la IA recomendó la **Delegación de Eventos**.
- **Solución implementada:** Se asignó un único evento `click` al contenedor padre `listaLibros`. Usando `evento.target.closest('.btn-accion')`, detectamos exactamente en qué botón y en qué tarjeta se hizo clic.

### 4. Mutabilidad de Arreglos (Buenas Prácticas Funcionales)
Para la función de cambiar estado (`cambiarEstado`), se utilizó el método `.map()` junto con el operador *spread* (`...libro`), creando un nuevo arreglo y evitando la mutación directa del objeto original. Esta es una recomendada práctica moderna de JS sugerida por la IA para un código más predecible y libre de efectos secundarios.

---
*Todos estos aportes están señalizados dentro del código `script.js` bajo el prefijo `// IA SUPPORT:` para facilitar la revisión docente.*
