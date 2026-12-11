# Cierzo Hogar · Sistema de control de gestión

Aplicación web del trabajo final de **Control de Gestión** (grado en ADE, Universidad de Zaragoza). Cierzo Hogar es una inmobiliaria **ficticia** de Zaragoza para jóvenes.

La web es un único archivo, `index.html`, que funciona sin servidor. Se publica con GitHub Pages.

## Qué datos lleva

| Tipo | Ejemplos | Nivel |
| --- | --- | --- |
| Simulados | Ventas reales, cartera de inmuebles, contactos comerciales | A · operativa |
| Provisionales | Presupuesto de tesorería del grupo, calendario de vencimientos, objetivos propuestos por la app | B · análisis |
| Públicos oficiales | Alquiler por código postal (AEAT 2024), compraventas y precios (Colegio de Registradores, vía Cátedra de Mercado Inmobiliario de Unizar), padrón | B · análisis |

Los objetivos, indicadores y relaciones del cuadro de mando son una **propuesta de la app** hasta que el grupo los apruebe (pantalla *Modelo de control*).

## Mapa

Los límites de los códigos postales son del Centro Nacional de Información Geográfica (CNIG, CartoCiudad), procesados en [ds-codigos-postales](https://github.com/inigoflores/ds-codigos-postales) y simplificados a unos 25 m (`data/cp-zaragoza.geojson`). El mapa usa Leaflet, incluido en la propia página, y el callejero de OpenStreetMap. Cada zona enlaza con Google Maps.

## Actualización automática

`.github/workflows/actualizar-mercado.yml` ejecuta `scripts/actualizar.py` cada día a las 05:17 UTC.

- **INE (API pública):** descarga el índice de precios de alquiler de los distritos de Zaragoza y lo añade a `data/historico.csv`, sin duplicados y guardando versiones.
- **AEAT, Registradores y Cátedra Unizar** (tablas web y PDF, sin API): comprueba los lunes si hay edición nueva y lo avisa en la pantalla *Inteligencia Zaragoza*. Los datos se cargan a mano con el botón *Cargar CSV*.
- **Ayuntamiento de Zaragoza:** comprueba que su API responde.
- Si una fuente falla, se mantienen los últimos datos válidos y se anota el error.

Para lanzarla a mano: *Actions › Actualizar mercado › Run workflow*.

## Pendiente

- Idealista: `scripts/ofertas.py` trae cada mañana las ofertas de vivienda de Zaragoza (alquiler y venta) con la API oficial y las muestra en Cartera y rentabilidad, con la foto principal y el enlace a cada anuncio. Está desactivada hasta que Idealista conceda acceso: entonces hay que guardar `IDEALISTA_API_KEY` e `IDEALISTA_API_SECRET` en Settings › Secrets and variables › Actions. Las claves nunca van en el código. Sin ellas el script no hace ninguna llamada.
  - Solo se guardan los campos que usa la app (sin datos de contacto). Las fotos no se copian: se enlaza la miniatura que da la API.
  - Son anuncios de terceros: no forman parte de la cartera ni de sus indicadores.
  - Por defecto hace una petición por operación al día (`OFERTAS_PAGINAS=1`) para no pasar del cupo del plan gratuito.
- Fases 4 a 8 del plan (gestión integral, laboratorio de decisiones, asistente, integración con el cuadro de mando definitivo).

## Portal inmobiliario (demo) y mapa

- **Portal inmobiliario**: 13 anuncios de demostración con buscador (operación, barrio, precio, habitaciones, superficie, jóvenes, favoritos), vista en lista o cuadrícula, mapa, ficha con galería y gestión de fotos. Las fotos están generadas con IA; los collages se guardan y se muestran como una sola imagen (`img/portal/`). Ningún anuncio es real.
- **Mapa**: se dibuja dentro de la página con datos abiertos, sin depender de servicios externos: jerarquía viaria y ejes de calles del Ayuntamiento de Zaragoza (IDEZar, Ley 37/2007; «Origen de los datos: Ayuntamiento de Zaragoza»), límites postales del CNIG y puentes de OpenStreetMap (ODbL) para situar el Ebro.
- Los anuncios y los pisos de la cartera simulada están en calles reales, comprobadas con los portales del callejero municipal; la posición es aproximada y no se da número de portal.
- `scripts/datos-demo/` guarda los scripts que generaron estos datos (necesitan el callejero municipal descargado aparte).
