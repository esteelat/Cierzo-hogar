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

- Idealista: la integración está preparada pero desactivada. Necesita que Idealista conceda acceso a su API y guardar las credenciales como *secrets* del repositorio; nunca en el código.
- Fases 4 a 8 del plan (gestión integral, laboratorio de decisiones, asistente, integración con el cuadro de mando definitivo).
