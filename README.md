# ¿Financiación justa?

**[Ver la página del proyecto](https://marragar.github.io/TrabajoInvestigacionCienciaDatos/)** · **[Leer la memoria (PDF)](TrabajoInvestigacion_MarcoRamosGarcia.pdf)**

[![Título del trabajo junto a un listado de solicitudes con su línea de corte](docs/img/compartir.png)](https://marragar.github.io/TrabajoInvestigacionCienciaDatos/)

Castilla y León reparte ayudas para contratar investigadores. Este trabajo reúne diez convocatorias, de 2010 a 2026, y
comprueba qué pesa en que una solicitud se acepte: el sexo de quien la pide, su rama de conocimiento o su centro.

Los datos no estaban en ninguna base de datos pública, solo en los PDF del boletín oficial (BOCYL). Este repositorio
contiene todo el recorrido: sacarlos de ahí, limpiarlos, completarlos y analizarlos.

Es un trabajo de investigación del Grado en Ingeniería Informática de la Universidad de León, de junio de 2026.

## Qué encontró

![Porcentaje de solicitudes aceptadas por sexo en las diez convocatorias: la línea de los hombres va siempre por encima](docs/img/aceptacion-por-sexo.png)

Se aceptó el 29,4 % de las solicitudes de hombres y el 21,1 % de las de mujeres. Para saber si la diferencia se debe a otra
cosa, una regresión logística mira el sexo, la rama y la universidad a la vez:

| Hipótesis | Resultado |
|---|---|
| El sexo está asociado al resultado | **Se sostiene.** A igual rama y universidad, las mujeres tienen unas *odds* de ser aceptadas un 29,8 % menores |
| La rama está asociada al resultado | **Se sostiene.** En Ciencias Sociales y Humanidades son un 38,2 % menores que en Salud y Experimentales |
| La universidad está asociada al resultado | **No se sostiene.** Entre las cuatro públicas no hay diferencias atribuibles al centro |

**Es una asociación, no una causa.** Las plazas se dan por orden de nota, así que la diferencia tendría que venir de antes,
de cómo se llega a esa nota. Los datos publicados no permiten saber por qué.

## Cómo se hizo

| Paso | Qué hace | Código |
|---|---|---|
| 1. Extraer | Saca las tablas de cada PDF a CSV, con tablas partidas entre páginas y texto invisible que se cuela | [`src/extraction`](src/extraction) |
| 2. Normalizar | Un analizador por año y anexo lleva todo a un esquema común: una escala de nota, un nombre por centro | [`src/parsing`](src/parsing) |
| 3. Guardar | Carga los diez años en MongoDB | [`src/database`](src/database) |
| 4. Clasificar | Completa el sexo y la rama, que no siempre vienen, con modelos de lenguaje en local y revisión manual | [`src/enrichment`](src/enrichment) |
| 5. Ver los datos | Gráficas descriptivas y por año | [`src/plotting`](src/plotting) |
| 6. Poner a prueba | Chi-cuadrado, test exacto de Fisher y comparación de medias, con tamaño del efecto | [`src/statistics`](src/statistics) |

**Herramientas:** Python, pdfplumber, MongoDB, Docker, Ollama, SciPy y R (con rpy2).

## Reproducir los resultados

Necesitas Docker, Python 3 y R (solo para una comprobación extra de algunos tests). No hace falta repetir la extracción: el
conjunto de datos final, con 2.381 solicitudes, está en el repositorio.

```bash
# 1. Base de datos
cp .env.example .env
docker compose up -d

# 2. Dependencias, en un entorno virtual
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# 3. Cargar los datos (usuario y contraseña de .env.example)
docker exec -i subvenciones_bocyl_mongo mongoimport \
  -u admin -p admin123 --authenticationDatabase admin \
  --db SubvencionesBOCYL --collection Solicitudes --jsonArray \
  < data/exports/SubvencionesBOCYL.solicitudes.json

# 4. Tests: cada uno escribe su informe en Markdown en la carpeta actual
python src/statistics/test_genero.py
python src/statistics/test_ramasDep.py
python src/statistics/test_centros.py
python src/statistics/test_relaciones.py
```

Los informes ya generados están en [`outputs/reports/tests`](outputs/reports/tests) y las gráficas, en
[`outputs/graphs`](outputs/graphs). La regresión logística está explicada en la memoria, pero su código no está aquí.

## Qué hay en cada carpeta

```
├── data/
│   ├── raw/          # Resoluciones del BOCYL en PDF y sus tablas en CSV, sin limpiar
│   ├── clean/        # CSV limpios, uno por convocatoria y anexo
│   ├── exports/      # Copias de las colecciones de MongoDB
│   ├── validation/   # Muestra revisada a mano
│   └── archive/      # Versiones antiguas
├── src/              # El recorrido completo, paso a paso
├── outputs/          # Gráficas e informes de los tests
├── experiments/      # Pruebas que no forman parte del recorrido principal
└── docs/             # La página web del proyecto
```

**Los años no siempre coinciden.** Los archivos llevan el año de la resolución y el análisis usa el año en que empieza la
ayuda. Así, 2013, 2014, 2018, 2023, 2024 y 2025 pasan a ser 2014, 2015, 2019, 2024, 2025 y 2026.

**Según la cifra, el total cambia.** La memoria habla de 2.306 solicitudes cuando cuenta solo las que tienen nota
publicada, y de 2.381 cuando las cuenta todas.

## Lo que viene

Este trabajo es la antesala de mi Trabajo de Fin de Grado, que tiene dos objetivos: ampliar los datos a toda España y
mejorar la clasificación con flujos de agentes.

## La memoria completa

Este README y la página son solo un resumen. El trabajo entero, con el contexto, el método, todas las pruebas y sus
límites, está en la **[memoria en PDF](TrabajoInvestigacion_MarcoRamosGarcia.pdf)**, de 48 páginas.

## Datos y autoría

Los datos proceden de las resoluciones publicadas en el [BOCYL](https://bocyl.jcyl.es/). En los CSV y JSON, los DNI están
censurados.

Marco Ramos García · [LinkedIn](https://www.linkedin.com/in/marco-ramos-garcia-ab4b80398)
