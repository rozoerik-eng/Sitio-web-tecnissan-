/*
  Deja el sitio listo para publicar bajo el dominio definitivo.

  Uso:  node herramientas/sitio.mjs

  Corre DESPUES de servicios.mjs y equipo.mjs: estampa por encima de lo
  que ellos generan.

  Hace cuatro cosas, a partir de datos/sitio.json y de los datos del
  taller que ya viven en site/assets/app.js:
  - Escribe el dominio en las canonicas, en og:url y og:image y en las
    URLs de los datos estructurados de las 13 paginas.
  - Genera sitemap.xml con todas las paginas.
  - Genera robots.txt abierto, apuntando al sitemap.
  - Escribe los datos estructurados que son del sitio y no de una pagina:
    la ficha del negocio y las preguntas frecuentes en el inicio, y las
    migas de pan en cada pagina que las tenga. Las preguntas y las migas
    se leen del HTML visible, no de una copia aparte: Google exige que el
    marcado diga lo mismo que ve el cliente, y asi no pueden separarse.

  Es idempotente: se puede correr las veces que haga falta. Cuando cambie
  el dominio se cambia en datos/sitio.json y se vuelve a correr; no hay
  que buscar "tecnissan.com" por los archivos.
*/

import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITIO = join(RAIZ, "site");
const datos = JSON.parse(readFileSync(join(RAIZ, "datos", "sitio.json"), "utf8"));
const DOM = String(datos.dominio || "").replace(/\/+$/, "");
if (!/^https?:\/\/[^/]+$/.test(DOM)) {
  console.error('datos/sitio.json: "dominio" tiene que ser como "https://ejemplo.com", sin barra final.');
  process.exit(1);
}

/* --------------------------------------------------- paginas del sitio */

const paginas = [];
const recorre = (dir, pre = "") => {
  for (const n of readdirSync(dir).sort()) {
    const ruta = join(dir, n);
    if (statSync(ruta).isDirectory()) {
      if (n !== "assets") recorre(ruta, `${pre}${n}/`);
    } else if (n.endsWith(".html") && n !== "404.html") {
      paginas.push({ ruta, url: `${pre}${n}` });
    }
  }
};
recorre(SITIO);

/* ------------------------------------------- el dominio en cada pagina */

/* Solo se toca el dominio dentro de estos sitios. Un reemplazo a lo bruto
   se llevaria por delante los enlaces a wa.me, a Google Maps y a redes. */
const reemplazos = [
  [/(<link rel="canonical" href=")https?:\/\/[^/"]+/g, "$1" + DOM],
  [/(<meta property="og:url" content=")https?:\/\/[^/"]+/g, "$1" + DOM],
  [/(<meta property="og:image" content=")https?:\/\/[^/"]+/g, "$1" + DOM],
  [/("(?:url|image)":\s*")https?:\/\/tecnissan\.com/g, "$1" + DOM],
  [/("@id":\s*")https?:\/\/tecnissan\.com/g, "$1" + DOM],
  /* el indice de una carpeta se declara con la URL corta */
  [/(<link rel="canonical" href="[^"]*\/)index\.html(")/g, "$1$2"],
  [/(<meta property="og:url" content="[^"]*\/)index\.html(")/g, "$1$2"],
];

let tocadas = 0;
for (const { ruta } of paginas) {
  const antes = readFileSync(ruta, "utf8");
  let s = antes;
  for (const [re, con] of reemplazos) s = s.replace(re, con);
  if (s !== antes) { writeFileSync(ruta, s); tocadas++; }
}

/* ----------------------------------------------------------- sitemap */

/* La portada manda sobre las demas, y las paginas de servicio sobre la de
   equipo: es el orden en que nos interesa que las rastreen. */
const peso = (url) =>
  url === "index.html" ? "1.0"
  : url === "servicios/index.html" ? "0.9"
  : url.startsWith("servicios/") ? "0.8"
  : url === "privacidad.html" ? "0.2"
  : "0.6";

const hoy = new Date().toISOString().slice(0, 10);
/* /servicios/index.html y /servicios/ son la misma pagina; se declara
   siempre la corta, y la canonica de cada indice se ajusta igual, para
   que el sitemap, la canonica y las migas digan los tres lo mismo. */
const limpia = (url) => url.replace(/(^|\/)index\.html$/, "$1");

const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  paginas
    .map(({ url }) =>
      `  <url>\n` +
      `    <loc>${DOM}/${limpia(url)}</loc>\n` +
      `    <lastmod>${hoy}</lastmod>\n` +
      `    <priority>${peso(url)}</priority>\n` +
      `  </url>`)
    .join("\n") +
  `\n</urlset>\n`;
writeFileSync(join(SITIO, "sitemap.xml"), sitemap);

/* ------------------------------------------------------------ robots */

writeFileSync(join(SITIO, "robots.txt"),
  `# Tecnissan\n` +
  `User-agent: *\n` +
  `Allow: /\n\n` +
  `Sitemap: ${DOM}/sitemap.xml\n`);


/* ------------------------------------- datos del taller, desde app.js */

/* Se leen de app.js y no de una segunda copia aqui: el nombre, la
   direccion y el telefono tienen que ser identicos en la pagina, en los
   datos estructurados y en la ficha de Google, o los buscadores pierden
   confianza en los tres. Una sola fuente evita que se separen. */
const appjs = readFileSync(join(SITIO, "assets", "app.js"), "utf8");
const dato = (clave) => {
  const m = appjs.match(new RegExp(`${clave}:\\s*"([^"]*)"`));
  if (!m) { console.error(`No encontre ${clave} en app.js`); process.exit(1); }
  return m[1];
};
const taller = {
  wa: dato("wa"), direccion: dato("direccion"), ciudad: dato("ciudad"),
  mapaConsulta: dato("mapaConsulta"), facebook: dato("facebook"),
  instagram: dato("instagram"), google: dato("google"),
};
const [ciudad] = taller.ciudad.split(",").map((t) => t.trim());

const entreMarcas = (texto, marca, nuevo, archivo) => {
  const abre = `<!-- ${marca}:INICIO -->`, cierra = `<!-- ${marca}:FIN -->`;
  const i = texto.indexOf(abre), f = texto.indexOf(cierra);
  if (i === -1 || f === -1) throw new Error(`Faltan las marcas de ${marca} en ${archivo}`);
  return texto.slice(0, i + abre.length) + nuevo + texto.slice(f);
};
const ficha = (obj) => `\n<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n<\/script>\n`;

/* Los nombres de los servicios se leen del indice ya generado, que sale
   del catalogo de servicios.mjs: no hay una segunda lista que mantener. */
const nombresDeServicios = () => {
  const idx = readFileSync(join(SITIO, "servicios", "index.html"), "utf8");
  const rejilla = idx.slice(idx.indexOf('<div class="rejilla r3"'));
  return [...rejilla.matchAll(/<article class="tarjeta"[^>]*>[\s\S]*?<h3>(.*?)<\/h3>/g)]
    .map((m) => m[1].trim());
};

/* ------------------------------------------------- ficha del negocio */

const negocio = {
  "@context": "https://schema.org",
  "@type": "AutoRepair",
  "@id": `${DOM}/#taller`,
  name: "Tecnissan",
  description: "Taller especializado en vehículos Nissan en Bogotá. Diagnóstico con escáner y presupuesto antes de empezar.",
  url: `${DOM}/`,
  logo: `${DOM}/assets/logo.png`,
  image: `${DOM}/assets/taller.jpg`,
  telephone: `+${taller.wa}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: taller.direccion,
    addressLocality: ciudad,
    addressCountry: "CO",
  },
  areaServed: ciudad,
  hasMap: `https://www.google.com/maps?q=${encodeURIComponent(taller.mapaConsulta)}`,
  sameAs: [taller.facebook, taller.instagram, taller.google],
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: datos.horario.dias,
      opens: datos.horario.abre, closes: datos.horario.cierra },
    /* los dias cerrados se declaran: Google los quiere explicitos, si no
       asume que no se sabe y no los muestra */
    { "@type": "OpeningHoursSpecification", dayOfWeek: datos.horario.cerrado,
      opens: "00:00", closes: "00:00" },
  ],
  makesOffer: nombresDeServicios().map((name) => ({
    "@type": "Offer", itemOffered: { "@type": "Service", name },
  })),
};
if (datos.geo?.lat && datos.geo?.lon) {
  negocio.geo = { "@type": "GeoCoordinates", latitude: datos.geo.lat, longitude: datos.geo.lon };
}
if (datos.rangoPrecios) negocio.priceRange = datos.rangoPrecios;

/* --------------------------------- preguntas frecuentes, del HTML real */

const inicioRuta = join(SITIO, "index.html");
let inicio = readFileSync(inicioRuta, "utf8");

const sinEtiquetas = (t) => t
  .replace(/<[^>]+>/g, "")
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&rarr;/g, "→")
  .replace(/\s+/g, " ").trim();

const preguntas = [...inicio.matchAll(
  /<details>\s*<summary>(.*?)<\/summary>\s*<div class="respuesta">(.*?)<\/div>/gs)]
  .map(([, p, r]) => ({
    "@type": "Question",
    name: sinEtiquetas(p),
    acceptedAnswer: { "@type": "Answer", text: sinEtiquetas(r) },
  }));

inicio = entreMarcas(inicio, "NEGOCIO", ficha(negocio), "index.html");
inicio = entreMarcas(inicio, "FAQ",
  preguntas.length
    ? ficha({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: preguntas })
    : "\n",
  "index.html");
writeFileSync(inicioRuta, inicio);

/* ------------------------------------------ migas de pan, del HTML real */

let conMigas = 0;
for (const { ruta, url } of paginas) {
  let s = readFileSync(ruta, "utf8");
  if (!s.includes("<!-- MIGAS:INICIO -->")) continue;

  const miga = s.match(/<p class="miga">(.*?)<\/p>/s);
  if (!miga) { s = entreMarcas(s, "MIGAS", "\n", url); writeFileSync(ruta, s); continue; }

  /* cada <a> de la miga es un escalon con enlace, y lo que queda suelto al
     final es la pagina actual, que va sin enlace */
  const pasos = [];
  const carpeta = url.includes("/") ? url.slice(0, url.lastIndexOf("/") + 1) : "";
  for (const [, href, txt] of miga[1].matchAll(/<a href="([^"]+)">(.*?)<\/a>/g)) {
    const destino = new URL(href, `${DOM}/${carpeta}`).href.replace(/\/index\.html$/, "/");
    pasos.push({ nombre: sinEtiquetas(txt), url: destino });
  }
  const suelto = sinEtiquetas(miga[1].replace(/<a .*?<\/a>/gs, "").replace(/<span>\/<\/span>/g, " "));
  if (suelto) pasos.push({ nombre: suelto, url: `${DOM}/${limpia(url)}` });

  s = entreMarcas(s, "MIGAS", ficha({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: pasos.map((p, i) => ({
      "@type": "ListItem", position: i + 1, name: p.nombre, item: p.url,
    })),
  }), url);
  writeFileSync(ruta, s);
  conMigas++;
}

/* --------------------------------- paginas sueltas: 404 y privacidad */

/* El menu y el pie se copian de equipo.html y no se escriben a mano: es
   una pagina de la raiz como estas dos, asi que sus enlaces ya apuntan a
   donde deben, y cuando el menu cambie estas dos cambian con el. */
const equipo = readFileSync(join(SITIO, "equipo.html"), "utf8");
const trozo = (etiqueta) => {
  const i = equipo.indexOf(`<${etiqueta}`), f = equipo.indexOf(`</${etiqueta}>`) + etiqueta.length + 3;
  return equipo.slice(i, f);
};
const nav = trozo("nav").replace(' aria-current="page"', "");
const pie = trozo("footer");
const flotante = equipo.slice(equipo.indexOf('<a class="wa-flota"'), equipo.indexOf("</a>", equipo.indexOf('<a class="wa-flota"')) + 4);

/* El parrafo de cookies tiene que seguir a la realidad: en el momento en
   que se configura GA4 la frase "no instala cookies de seguimiento" se
   vuelve falsa, y una politica de datos que miente es peor que no tenerla.
   Por eso el texto se arma segun haya o no analitica configurada. */
const parrafoCookies = datos.ga4
  ? 'Este sitio no instala cookies de publicidad. Sí usa Google Analytics para saber, de forma anónima y agregada, cuánta gente nos visita, desde qué ciudad y qué partes de la página le interesan, que es lo que nos permite mejorarla. Google Analytics deja cookies propias en tu navegador con ese fin. Nunca le enviamos tu nombre, tu teléfono ni el texto de tu mensaje: eso se queda entre tú y nosotros en WhatsApp. El mapa de la página de contacto lo sirve Google Maps, que puede dejar sus propias cookies cuando lo cargas.'
  : 'Este sitio no instala cookies de publicidad ni de seguimiento. El mapa de la página de contacto lo sirve Google Maps, que puede dejar sus propias cookies cuando lo cargas.';

const armaPagina = ({ archivo, titulo, meta, cuerpo, indexable = true }) => {
  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo} | Tecnissan</title>
<meta name="description" content="${meta}">
<meta name="theme-color" content="#FFFFFF">
${indexable ? `<link rel="canonical" href="${DOM}/${archivo}">` : '<meta name="robots" content="noindex, follow">'}

<link rel="preload" href="assets/tipos/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/tipos/sora-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/style.css">
<link rel="icon" type="image/png" sizes="192x192" href="assets/favicon-192.png">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<!-- MEDICION:INICIO -->
<!-- MEDICION:FIN -->
</head>
<body>
<a class="salta" href="#contenido">Saltar al contenido</a>

${nav}

<main id="contenido">
${cuerpo}
</main>

${pie}

${flotante}

<script src="assets/app.js"></script>
</body>
</html>
`;
  writeFileSync(join(SITIO, archivo), html);
};

armaPagina({
  archivo: "404.html",
  indexable: false,
  titulo: "Esta página no existe",
  meta: "La página que buscas no está. Vuelve al inicio o escríbenos por WhatsApp.",
  cuerpo: `<section class="encabezado" id="encabezado">
  <div class="envoltura">
    <span class="etiqueta">Error 404</span>
    <h1 style="margin-top:18px">Esta página no existe</h1>
    <p class="plomo">Puede que el enlace esté viejo o tenga un error de dedo. Desde aquí llegas a todo lo demás.</p>
    <div class="acciones">
      <a class="btn btn-wa" data-wa="Hola Tecnissan, estaba en la página web y no encontré lo que buscaba.">
        ${'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2.9.9-3.1-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>'}
        Preguntar por WhatsApp
      </a>
      <a class="btn btn-linea" href="index.html">Volver al inicio</a>
    </div>
  </div>
</section>

<section class="seccion">
  <div class="envoltura">
    <div class="cabeza" data-anim="izq">
      <div>
        <span class="etiqueta">A dónde ir</span>
        <h2 style="font-size:clamp(24px,2.8vw,38px)">Lo que más busca la gente</h2>
      </div>
    </div>
    <div class="rejilla r3" style="margin-top:clamp(26px,3vw,40px)">
      <article class="tarjeta" data-anim>
        <h3>Servicios</h3>
        <p>Los nueve servicios del taller, con lo que incluye cada uno.</p>
        <a class="mas" href="servicios/index.html">Ver los servicios <span>&rarr;</span></a>
      </article>
      <article class="tarjeta" data-anim>
        <h3>El equipo</h3>
        <p>Quién es quién en el taller y qué hace cada uno.</p>
        <a class="mas" href="equipo.html">Conocer al equipo <span>&rarr;</span></a>
      </article>
      <article class="tarjeta" data-anim>
        <h3>Cómo llegar</h3>
        <p>La dirección, el horario y el mapa del taller.</p>
        <a class="mas" href="index.html#llegar">Ver cómo llegar <span>&rarr;</span></a>
      </article>
    </div>
  </div>
</section>`,
});

const correo = datos.correoDatos
  ? `, o al correo <a href="mailto:${datos.correoDatos}">${datos.correoDatos}</a>`
  : "";
const nit = datos.nit ? `, NIT ${datos.nit}` : "";

armaPagina({
  archivo: "privacidad.html",
  titulo: "Política de tratamiento de datos personales",
  meta: "Cómo Tecnissan recoge, usa y protege los datos personales de sus clientes, conforme a la Ley 1581 de 2012.",
  cuerpo: `<section class="encabezado" id="encabezado">
  <div class="envoltura">
    <p class="miga"><a href="index.html">Inicio</a><span>/</span>Política de datos</p>
    <span class="etiqueta">Habeas data</span>
    <h1 style="margin-top:18px">Política de tratamiento de datos personales</h1>
    <p class="plomo">Ley 1581 de 2012 y Decreto 1074 de 2015. En resumen: solo pedimos lo necesario para atender tu carro, no se lo vendemos a nadie, y puedes pedirnos que lo borremos cuando quieras.</p>
  </div>
</section>

<section class="seccion">
  <div class="envoltura detalle">
    <div>
      <h2 data-anim style="font-size:clamp(22px,2.4vw,32px)">Quién responde por tus datos</h2>
      <p class="plomo" data-anim style="margin-top:14px">Tecnissan${nit}, con domicilio en ${taller.direccion}, ${taller.ciudad}, es el responsable del tratamiento de los datos personales que recibe a través de este sitio y de WhatsApp.</p>

      <h3 data-anim style="margin-top:clamp(28px,3.2vw,42px)">Qué datos recogemos</h3>
      <p class="plomo" data-anim style="margin-top:14px">Los que tú nos das al escribirnos: tu nombre, tu número de teléfono, el modelo y año de tu vehículo y lo que nos cuentes sobre la falla. Si llevas el carro al taller, además los datos de la orden de servicio.</p>
      <p class="plomo" data-anim style="margin-top:14px">El formulario de esta página no guarda nada en ningún servidor: arma un mensaje y abre tu WhatsApp con el texto escrito. Hasta que no le des enviar, esa información no sale de tu teléfono.</p>

      <h3 data-anim style="margin-top:clamp(28px,3.2vw,42px)">Para qué los usamos</h3>
      <ul class="lista-check" data-anim>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Responder tu consulta y agendar la cita.</span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Hacer el diagnóstico, pasarte el presupuesto y ejecutar el trabajo.</span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Avisarte del estado de tu vehículo y de la fecha de entrega.</span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Llevar el historial de mantenimiento del vehículo y recordarte la siguiente revisión.</span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Cumplir las obligaciones contables y legales del taller.</span></li>
      </ul>
      <p class="plomo" data-anim style="margin-top:18px">No vendemos, alquilamos ni cedemos tus datos a terceros. Solo los comparten con nosotros los proveedores que necesitamos para trabajar, por ejemplo el almacén de repuestos cuando hay que pedir una pieza para tu vehículo.</p>

      <h3 data-anim style="margin-top:clamp(28px,3.2vw,42px)">Tus derechos</h3>
      <p class="plomo" data-anim style="margin-top:14px">Como titular de los datos puedes, en cualquier momento y gratis: saber qué información tenemos tuya, pedir que la corrijamos si está mal, pedir que la borremos, revocar la autorización que nos diste, y presentar queja ante la Superintendencia de Industria y Comercio.</p>
      <p class="plomo" data-anim style="margin-top:14px">Para ejercerlos escríbenos por WhatsApp al <a data-wa="Hola Tecnissan, quiero hacer una solicitud sobre mis datos personales.">${dato("waVisible")}</a>${correo}. Respondemos en máximo quince días hábiles.</p>

      <h3 data-anim style="margin-top:clamp(28px,3.2vw,42px)">Cuánto tiempo los guardamos</h3>
      <p class="plomo" data-anim style="margin-top:14px">Mientras seas cliente y después por el tiempo que exijan las normas contables y de garantía. Pasado eso, se eliminan.</p>

      <h3 data-anim style="margin-top:clamp(28px,3.2vw,42px)">Cookies y medición</h3>
      <p class="plomo" data-anim style="margin-top:14px">${parrafoCookies}</p>

      <h3 data-anim style="margin-top:clamp(28px,3.2vw,42px)">Cambios</h3>
      <p class="plomo" data-anim style="margin-top:14px">Si esta política cambia, la versión nueva queda publicada en esta misma página.</p>
    </div>

    <aside class="aparte" data-anim>
      <h3 style="margin-top:0">¿Una solicitud sobre tus datos?</h3>
      <div class="dato" style="padding-top:18px">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h5l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v5a15 15 0 0 1-16-16z"/></svg>
        <div><div class="k">WhatsApp</div><div class="v" style="font-size:15px" data-dato="waVisible"></div></div>
      </div>
      <div class="dato">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-5.4-7-10.5A7 7 0 0 1 19 10.5C19 15.6 12 21 12 21z"/><circle cx="12" cy="10.4" r="2.6"/></svg>
        <div><div class="k">Dirección</div><div class="v" style="font-size:15px"><span data-dato="direccion"></span>, <span data-dato="ciudad"></span></div></div>
      </div>
      <a class="btn btn-wa" data-wa="Hola Tecnissan, quiero hacer una solicitud sobre mis datos personales.">
        ${'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2.9.9-3.1-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>'}
        Escribir por WhatsApp
      </a>
    </aside>
  </div>
</section>`,
});

/* ------------------------------------------------ codigo de medicion */

/* El fragmento de GA4 solo se emite si hay un ID configurado. Sin ID no
   se escribe nada: mas vale un sitio sin analitica que un sitio con una
   etiqueta rota pidiendole datos a una propiedad que no existe.
   Tambien hace el camino de vuelta: si se borra el ID, el codigo
   desaparece de las 14 paginas con solo volver a correr esto. */
/* El ID de GA4 se parece mucho al de Tag Manager (GTM-XXXXXXX) y al de
   Ads (AW-...), y pegar el equivocado deja el sitio con una etiqueta que
   no mide nada y nadie lo nota. Mejor que el generador se niegue. */
if (datos.ga4 && !/^G-[A-Z0-9]{6,12}$/.test(datos.ga4)) {
  console.error(`El ga4 de datos/sitio.json no tiene forma de ID de medicion: "${datos.ga4}"`);
  console.error('Se espera G-XXXXXXXXXX. GTM-... es Tag Manager y AW-... es Google Ads;');
  console.error('el de Analytics esta en Administrar > Flujos de datos > el flujo web.');
  process.exit(1);
}

const medicion = datos.ga4
  ? `
<!-- Google Analytics 4 -->
<link rel="preconnect" href="https://www.googletagmanager.com">
<script async src="https://www.googletagmanager.com/gtag/js?id=${datos.ga4}"><\/script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${datos.ga4}');
<\/script>
`
  : "\n";

let conMedicion = 0;
for (const { ruta } of [...paginas, { ruta: join(SITIO, "404.html") }]) {
  let s = readFileSync(ruta, "utf8");
  if (!s.includes("<!-- MEDICION:INICIO -->")) continue;
  const antes = s;
  s = entreMarcas(s, "MEDICION", medicion, ruta);
  if (s !== antes) writeFileSync(ruta, s);
  if (datos.ga4) conMedicion++;
}

/* ----------------------------------------- .htaccess para el hosting */

/* Hostinger sirve con Apache, asi que esto es lo que configura el sitio
   alla: un solo dominio, HTTPS siempre, la pagina de error, compresion y
   cache. Sin esto el navegador vuelve a bajar las tipografias y las fotos
   en cada visita. */
const host = DOM.replace(/^https?:\/\//, "");
writeFileSync(join(SITIO, ".htaccess"), `# Tecnissan — generado por herramientas/sitio.mjs, no editar a mano
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
  RewriteEngine On

  # Un solo dominio y siempre con candado: todo a https://${host}.
  # Las dos condiciones van en un unico salto para no encadenar redirecciones,
  # que cuestan un viaje de ida y vuelta cada una.
  RewriteCond %{HTTPS} !=on [OR]
  RewriteCond %{HTTP_HOST} !^${host.replace(/\./g, "\\.")}$ [NC]
  RewriteRule ^ https://${host}%{REQUEST_URI} [R=301,L]
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css text/xml
  AddOutputFilterByType DEFLATE application/javascript application/json
  AddOutputFilterByType DEFLATE application/xml image/svg+xml
  # webp, woff2 y png ya vienen comprimidos: volver a comprimirlos solo gasta CPU
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  # Las letras no cambian nunca: que se queden un ano.
  ExpiresByType font/woff2               "access plus 1 year"
  # Las fotos cambian de vez en cuando y conservan el nombre, asi que un mes:
  # un ano dejaria a quien ya visito viendo la version vieja.
  ExpiresByType image/webp               "access plus 1 month"
  ExpiresByType image/jpeg               "access plus 1 month"
  ExpiresByType image/png                "access plus 1 month"
  # Estilos y guion cambian mas seguido.
  ExpiresByType text/css                 "access plus 7 days"
  ExpiresByType application/javascript   "access plus 7 days"
  # El html siempre fresco, para que un cambio de texto se vea de una.
  ExpiresByType text/html                "access plus 0 seconds"
</IfModule>

<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  <FilesMatch "\\.(woff2)$">
    Header set Access-Control-Allow-Origin "*"
  </FilesMatch>
</IfModule>
`);

/* ------------------------------------------------------------ avisos */

console.log(`dominio: ${DOM}`);
console.log(`paginas: ${paginas.length} (${tocadas} con el dominio actualizado)`);
console.log(`sitemap.xml, robots.txt y .htaccess escritos`);
console.log(`ficha del negocio + ${preguntas.length} preguntas en el inicio, migas en ${conMigas} paginas`);
console.log(datos.ga4
  ? `medicion: GA4 ${datos.ga4} en ${conMedicion} paginas`
  : "medicion: sin ID de GA4, no se emitio codigo de analitica");
/* Un campo vacio puede ser un olvido o una decision. Los que estan en
   "_omitidoAdrede" se reportan como decision y no como falta, para que los
   avisos que quedan sigan significando algo. */
const adrede = new Set(datos._omitidoAdrede || []);
for (const [campo, aviso] of [
  ["nit", "el NIT no esta puesto: la politica de datos no lo menciona"],
  ["correoDatos", "sin correo de habeas data: solo se ofrece el WhatsApp"],
  ["ga4", "sin GA4: los eventos se disparan al vacio, nadie los recibe"],
  ["rangoPrecios", "sin rango de precios: no se declara en los datos estructurados"],
  ["geo", "sin coordenadas: no se declara la ubicacion exacta"],
]) {
  const puesto = campo === "geo" ? Boolean(datos.geo?.lat && datos.geo?.lon) : Boolean(datos[campo]);
  if (puesto) continue;
  if (adrede.has(campo)) console.log(`  - ${campo}: vacio a proposito`);
  else console.log(`  ! ${aviso}`);
}
