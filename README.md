# Finca Viñavida · web v6 (v5 + animaciones de scroll)

Sitio estático, sin dependencias externas: HTML, CSS y JS. Las fuentes (Cormorant Garamond e Inter), las imágenes y las librerías (GSAP, ScrollTrigger, Lenis) están dentro de la carpeta.

## Estructura
- `index.html`: todo el contenido.
- `css/site.css`: estilos. Colores y tipografías en `:root`.
- `js/site.js`: puerta de edad, scroll suave, portada animada y apariciones.
- `img/`: fotos en WebP. `circulo.webp` es el recorte del viñedo circular que gira en la portada.
- `fonts/`: tipografías en woff2.

## Portada
"Viña ◯ vida": la foto aérea del viñedo gira muy despacio dentro del círculo, con un anillo de texto alrededor. En escritorio, al bajar, el círculo crece y empuja las palabras hacia los costados. En celular queda apilado y sin fijar el scroll.

## Animaciones de scroll (nuevo en v6)
- Títulos que suben palabra por palabra.
- Los números de la finca cuentan desde cero.
- La foto ancha se abre al bajar; la de Los Chacayes se descubre de abajo hacia arriba.
- Las botellas suben una tras otra.
- Las líneas de los datos del terroir se dibujan solas.
- "Un año en la finca": en escritorio, el scroll vertical mueve un tramo horizontal (poda, maduración, vendimia, crianza, copa). En celular se desliza con el dedo.
- La sección Experiencia aparece dentro de un círculo que se agranda.
- El logo del encabezado se completa como un anillo a medida que bajás, y el sello del pie gira.

La v5 sin estos agregados sigue en la carpeta `web-v5/`.

## Para probar
Cualquier servidor estático, por ejemplo `python3 -m http.server`. Con `?skip` en la URL se saltea la puerta de edad.

## Pendiente para producción
- El formulario de novedades solo muestra el mensaje de confirmación: falta conectarlo a un servicio de email.
- Las fotos son las que pasaron; si hay versiones en mayor resolución, conviene reemplazarlas con el mismo nombre.
