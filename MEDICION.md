# Cómo encender la medición (Google Analytics 4)

El sitio ya está instrumentado: cada clic importante dispara un evento. Lo
único que falta es la cuenta que los reciba. Mientras no haya un ID
configurado, los eventos se disparan al vacío y **no se emite ningún código
de analítica** en las páginas: no hay etiqueta rota ni peso de más.

## 1. Crear la propiedad

En <https://analytics.google.com> → Administrar → Crear propiedad.

- Nombre: `Tecnissan`
- Zona horaria: `(GMT-05:00) Bogotá` ← importante, si no los informes quedan
  corridos cinco horas y los "picos de la mañana" aparecen de madrugada.
- Moneda: peso colombiano
- Flujo de datos → Web → `https://tecnissan.com`

Al final te muestra un **ID de medición** con la forma `G-XXXXXXXXXX`.

> Créala con el correo del cliente, igual que el dominio y el perfil de
> Google Business. Si la analítica queda en una cuenta personal, el día que
> cambie quien mantiene la página se pierde todo el historial.

## 2. Pegar el ID

En `datos/sitio.json`, campo `ga4`:

```json
"ga4": "G-XXXXXXXXXX"
```

Y correr:

```
node herramientas/sitio.mjs
```

Eso inserta el código en las 14 páginas. Si algún día se borra el ID, el
mismo comando lo retira de las 14: el camino de ida y el de vuelta están
probados.

**Ojo:** al activar GA4, la política de datos cambia sola. El párrafo de
cookies pasa de "no instala cookies de seguimiento" a explicar que usa
Google Analytics. Eso es a propósito: una política que dice lo que no es
hace más daño que no tener ninguna.

## 3. Registrar las dimensiones (sin esto no se ve nada útil)

GA4 recibe los parámetros de los eventos, pero **no los muestra en los
informes** hasta que se declaran como dimensiones personalizadas. Es el paso
que todo el mundo olvida y por el que después la gente dice que "GA4 no
sirve".

Administrar → Definiciones personalizadas → Crear dimensión personalizada.
Tres veces, todas con alcance **Evento**:

| Nombre que verás | Parámetro | Para qué sirve |
|---|---|---|
| Sección | `seccion` | Desde qué parte de la página escribieron |
| Detalle | `detalle` | Qué modelo, qué síntoma, qué mecánico |
| Página | `pagina` | En qué página estaban |

Tardan hasta 24 horas en empezar a poblarse. Los datos anteriores al
registro no se recuperan, así que conviene hacerlo el mismo día.

## 4. Marcar la conversión

Administrar → Eventos → marcar `whatsapp_click` como **evento clave**.

Ese es el número que de verdad importa: cuánta gente pasó de leer a
escribir. Lo demás es contexto.

## Qué mide el sitio

| Evento | Cuándo | Parámetros |
|---|---|---|
| `whatsapp_click` | Cualquiera de los 94 enlaces a WhatsApp | `seccion`, `detalle`, `pagina` |
| `diagnostico_sintoma` | Eligen un síntoma en el diagnóstico | `detalle` = el síntoma |
| `ficha_equipo` | Abren la ficha de un mecánico | `detalle` = la persona |
| `formulario_enviado` | Envían el formulario de contacto | `detalle` = servicio elegido |
| `mapa_click` | Abren el mapa / "cómo llegar" | `seccion` |
| `red_social_click` | Facebook, Instagram o Google | `detalle` = cuál |

Las vistas de página, el scroll y el tiempo en pantalla los mide GA4 solo
(medición mejorada); no hace falta tocarlos.

### Valores de `seccion`

`portada`, `modelo`, `diagnostico`, `contacto`, `llegar`, `menu`, `pie`,
`boton-flotante`, `barra-lateral`, `encabezado`, `cuerpo`.

Si mañana se pone un botón de WhatsApp en otra sección con `id`, el
evento llegará con ese `id` como sección, sin tocar nada. `cuerpo` es el
comodín para una sección sin `id`.

No están escritos a mano en los 94 enlaces: se deducen de la estructura del
HTML. Un enlace nuevo queda medido solo, sin tocar nada. Si alguna vez hace
falta forzar una etiqueta, se le pone `data-donde="loquesea"` al enlace y esa
gana.

## Lo que NO se mide, a propósito

Del formulario sale **únicamente** el servicio que eligieron de la lista. El
nombre, el carro y el texto del mensaje no salen de ahí: van a WhatsApp, que
es con quien la persona quiso hablar, y a ningún otro lado. Está verificado
con una prueba automática que llena el formulario con datos marcados y
revisa que ninguno aparezca en lo que se envía a Google.

## Las preguntas que esto responde

- ¿La gente escribe desde la portada o después de leer el servicio?
- ¿Qué modelos de Nissan buscan más? (cada tarjeta se cuenta aparte)
- ¿Qué le está pasando a los carros de la gente? → `diagnostico_sintoma`
  es prácticamente una encuesta gratis sobre la demanda real del taller.
- ¿Sirve de algo la página de Equipo, o nadie abre las fichas?
- ¿El botón flotante aporta, o solo estorba?

## Falta todavía

- **Search Console**: verificar `tecnissan.com` y enlazarlo con GA4. Lo más
  fácil es un registro TXT en el DNS de Hostinger. Eso muestra qué buscó la
  gente en Google antes de entrar, que GA4 por sí solo no dice.
