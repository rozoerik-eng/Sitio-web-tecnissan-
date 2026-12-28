# Lista para salir a producción

Estado al 24 de diciembre de 2026. Marca lo que vayas cerrando.

---

## A. Poner el sitio en línea — HECHO (26 dic 2026)

El sitio está publicado en https://tecnissan.com y verificado:

- [x] Archivos en `public_html`, los 65, con el `.htaccess` incluido.
      Se subieron por el conector de Hostinger, no a mano.
- [x] DNS y SSL funcionando.
- [x] El HTML servido es idéntico byte por byte al del repositorio.
- [x] **El `.htaccess` sí hace efecto en LiteSpeed**, que era la duda:
      compresión Brotli activa, caché de 7 días en el CSS, HTML siempre
      fresco, `X-Content-Type-Options` y `Referrer-Policy` puestas.
- [x] `www.tecnissan.com` redirige a `tecnissan.com` con un 301.
- [x] Una URL inventada da el 404 propio, no el de Hostinger.
- [ ] **Probar un WhatsApp de verdad desde un celular.** Es lo único que
      no se puede comprobar en automático, y conviene hacerlo hoy.
- [ ] Compartir el enlace por WhatsApp y ver que salga la miniatura.

Nota: Hostinger tiene una protección anti-bots en su CDN que responde
con un "Checking your browser" a navegadores automatizados. No afecta a
visitantes reales. Si Search Console llegara a reportar problemas para
rastrear el sitio, es el primer sitio donde mirar.

## B. Que Google lo encuentre

- [x] **Search Console — HECHO (28 dic 2026).** Verificado como propiedad
      de dominio (`sc-domain:tecnissan.com`) con un registro TXT en el DNS.
      Sitemap enviado y aceptado: 13 páginas descubiertas.
      Nota para la próxima vez: en una propiedad de dominio el sitemap se
      envía con la URL completa (`https://tecnissan.com/sitemap.xml`); la
      ruta suelta (`sitemap.xml`) solo vale en propiedades de prefijo de URL.
      Nota 2: el dominio está en la cuenta de Hostinger del cliente, no en
      la nuestra. El DNS se toca entrando como colaborador.
- [ ] **Perfil de Google Business.** Para un taller de barrio esto trae más
      clientes que la página. Lo importante:
      - nombre, dirección y teléfono **idénticos carácter por carácter** a los
        del sitio: `Carrera 70G # 69B-70`, `+57 311 271 0738`
      - enlace al sitio
      - categoría principal: Taller de reparación de automóviles
      - horario igual al declarado: lunes a viernes 7:30–18:00, fines cerrado
      - fotos reales, del taller y del equipo
- [x] **GA4 — código activo (28 dic 2026).** Propiedad `G-YC7757QCK3`.
      El fragmento está en las 14 páginas en producción y la política de
      datos cambió sola al párrafo que menciona Analytics.
      **Faltan dos pasos que solo se hacen dentro de GA4:**
      - [ ] Registrar 3 dimensiones personalizadas (`seccion`, `detalle`,
            `pagina`), alcance Evento. Sin esto GA4 recibe los parámetros
            pero no los muestra en ningún informe, y no se recuperan
            hacia atrás.
      - [ ] Marcar `whatsapp_click` como evento clave.
      Ojo: no instalar además el contenedor de Tag Manager en el sitio.
      Si GTM lleva otra etiqueta de GA4, las visitas se contarían dos
      veces. Hoy no pasa porque las páginas no cargan GTM.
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
