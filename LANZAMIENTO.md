# Lista para salir a producción

Estado al 24 de diciembre de 2026. Marca lo que vayas cerrando.

---

## A. Poner el sitio en línea

- [ ] **Subir los archivos.** Descomprimir el ZIP dentro de `public_html`.
      Alternativa mejor a mediano plazo: despliegue automático desde Git en
      hPanel, así cada cambio que yo haga sube solo. Dime si lo montamos.
- [ ] **Esperar el DNS y el SSL.** Comprado el dominio en Hostinger, apunta
      solo. El certificado sale en minutos; si al principio avisa "sitio no
      seguro", es normal, no toques nada todavía.
- [ ] **Comprobar que el `.htaccess` hizo efecto.** Hostinger corre LiteSpeed,
      no Apache, y aunque lee el `.htaccess`, no es seguro que aplique los
      bloques de compresión y caché. Esto no lo puedo verificar desde aquí.
      Con el sitio arriba, en Chrome: F12 → Red → recargar → clic en
      `style.css` y mirar que la respuesta traiga `content-encoding: gzip` (o
      `br`) y un `cache-control`. Si no aparecen, se activan desde hPanel y
      me avisas.
- [ ] **Probar a mano**, ya con el dominio real:
      - `http://tecnissan.com` redirige a `https://`
      - `www.tecnissan.com` redirige a `tecnissan.com`
      - una URL inventada muestra el 404 bonito, no el de Hostinger
      - el mapa carga
      - **un WhatsApp de verdad desde un celular** (es el único punto que no
        se puede probar en simulación)
      - compartir el enlace por WhatsApp y ver que salga la miniatura

## B. Que Google lo encuentre

- [ ] **Search Console.** Verificar `tecnissan.com` con un registro TXT en el
      DNS de Hostinger, y enviar `https://tecnissan.com/sitemap.xml`. Sin
      esto no hay forma de saber qué busca la gente antes de entrar.
- [ ] **Perfil de Google Business.** Para un taller de barrio esto trae más
      clientes que la página. Lo importante:
      - nombre, dirección y teléfono **idénticos carácter por carácter** a los
        del sitio: `Carrera 70G # 69B-70`, `+57 311 271 0738`
      - enlace al sitio
      - categoría principal: Taller de reparación de automóviles
      - horario igual al declarado: lunes a viernes 7:30–18:00, fines cerrado
      - fotos reales, del taller y del equipo
- [ ] **GA4.** Los cuatro pasos están en `MEDICION.md`. El sitio ya dispara
      seis eventos; solo falta la cuenta que los reciba.
- [ ] **Enlazar GA4 con Search Console** (en GA4, Administrar → Vínculos).

## C. Correo

- [ ] **Crear los buzones** del dominio. Sugerencia: `contacto@tecnissan.com`
      y `datos@tecnissan.com`.
- [ ] **Mover el habeas data a `datos@tecnissan.com`.** Hoy la política
      apunta a `tecnissanbogota@gmail.com`, que funciona pero depende de una
      cuenta personal. Cambio de una línea en `datos/sitio.json`.
- [ ] Probar que los buzones envían y reciben.

## D. Contenido que todavía falta

- [ ] **Apellido de Luis Francisco.** Su tarjeta es la única sin apellido
      completo y se nota al lado de las otras seis.
- [ ] **Años de servicio de Jairo Jiménez.** Las otras seis fichas los tienen;
      la suya sale incompleta.
- [ ] **Fotos de los modelos.** Las catorce son del catálogo oficial de
      Nissan. Funcionan, pero son de Nissan, no suyas, y se ven a kilómetros
      como fotos de catálogo. Catorce fotos de carros reales del taller
      valdrían mucho más, y de paso quitan una zona gris de derechos.
- [ ] **Confirmar que la foto del taller es del taller.** La uso en la portada
      y como miniatura al compartir, que son los dos sitios donde más pesa.
- [ ] **Revisar la nota de Google (4,6)** contra la ficha real.

## E. Respaldo y continuidad

- [ ] **Verificar que los backups estén activos** en hPanel y saber cada
      cuánto corren.
- [ ] **Accesos a nombre del cliente**: Hostinger, Google Business, GA4 y
      Search Console. Tú con acceso compartido. Ya lo hablamos, pero queda
      aquí para que no se pase.
- [ ] El repositorio es el respaldo real del sitio: todo lo que está en
      `site/` se regenera desde `herramientas/`.

## F. Para después, no bloquea

- Página de preguntas frecuentes propia, cuando tengan 15–20 preguntas
  reales de clientes.
- Menú desplegable de servicios en la barra superior.
- `design/design-package.md` quedó describiendo el concepto oscuro viejo y ya
  no corresponde a nada. O se actualiza o se borra.

---

## Lo que ya está hecho

Para que no se busque dos veces:

- 14 páginas, sin errores de consola, sin enlaces rotos, sin desbordes
  horizontales, probadas en ancho de celular y de escritorio.
- Tipografías propias (nada de Google Fonts). Portada de celular en 412 KB.
- Datos estructurados: ficha del negocio con horario, coordenadas y NIT,
  nueve servicios, seis preguntas frecuentes, migas de pan en 11 páginas.
  24 bloques, todos válidos.
- `robots.txt`, `sitemap.xml` con 13 URLs, página 404 propia, política de
  datos conforme a la Ley 1581.
- `.htaccess` con redirección a un solo dominio, compresión, caché y
  cabeceras de seguridad.
- Medición lista: seis eventos, 94 enlaces de WhatsApp etiquetados por
  sección. Solo falta el ID de GA4.
- Imágenes para compartir en 1200×630, probadas.
