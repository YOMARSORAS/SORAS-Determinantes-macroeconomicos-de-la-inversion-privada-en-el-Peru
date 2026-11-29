// =====================================================================
// CONTENIDO DEL SITIO. Este es el único archivo que necesitas editar.
// Cambia los textos entre comillas. No borres las comas ni los corchetes.
// Los números de las tablas, las hipótesis y el hash se leen solos de tus archivos.
// =====================================================================
window.CONTENIDO = {
  // ---------- Datos generales ----------
  titulo: "Determinantes macroeconómicos de la inversión privada en el Perú, 2000-2025",
  autor: "Yomar Cristhian Soras Quispe",
  codigo: "2024200530J",
  curso: "Finanzas I (055D) · Unidad II · Facultad de Economía, UNCP · 2026-II",
  tema: "Tema N.º 56: Métodos de evaluación de inversiones",
  objetivo: "Estimar el efecto de la tasa de interés corporativa, el tipo de cambio y las expectativas empresariales sobre la inversión privada real del Perú entre enero de 2000 y diciembre de 2025.",

  // ---------- Repositorio de GitHub ----------
  usuarioGithub: "YOMARSORAS",
  repositorio: "SORAS-Determinantes-macroeconomicos-de-la-inversion-privada-en-el-Peru",
  rama: "main",

  // ---------- Archivos (rutas dentro del repositorio) ----------
  archivos: {
    baseMensual: "datos_procesados/datos_procesados_2024200530J.csv",
    baseTrimestral: "datos_procesados/datos_trimestrales_2024200530J.csv",
    readme: "README.md",
    articulo: "sitio/articulo.pdf",
    beamer: "sitio/beamer.pdf",
    poster: "sitio/poster.pdf",
    referencias: "sitio/referencias.bib",
  },

  // ---------- Variables que se pueden explorar ----------
  variables: {
    inversion_privada: { nombre: "Inversión privada real", unidad: "Millones de S/ de 2007", via: "API BCRPData (PN02533AQ)", tipo: "nivel" },
    pbi: { nombre: "PBI real", unidad: "Índice 2007 = 100", via: "API BCRPData (PN01770AM)", tipo: "nivel" },
    tasa_corporativa: { nombre: "Tasa de interés corporativa", unidad: "% anual", via: "API BCRPData (PN07809NM)", tipo: "tasa", marca: "tasa_imputada" },
    tipo_cambio: { nombre: "Tipo de cambio", unidad: "S/ por US$", via: "API BCRPData (PN01206PM)", tipo: "nivel" },
    terminos_intercambio: { nombre: "Términos de intercambio", unidad: "Índice 2007 = 100", via: "API BCRPData (PN38923BM)", tipo: "nivel" },
    expectativa_economia_3m: { nombre: "Expectativas de la economía a 3 meses", unidad: "Puntos (50 = neutral)", via: "Web scraping, Encuesta de Expectativas (PD38045AM)", tipo: "indice", marca: "expectativa_imputada" },
    expectativa_economia_12m: { nombre: "Expectativas de la economía a 12 meses", unidad: "Puntos (50 = neutral)", via: "Web scraping, Encuesta de Expectativas (PD37981AM)", tipo: "indice" },
    expectativa_sector_3m: { nombre: "Expectativas del sector a 3 meses", unidad: "Puntos (50 = neutral)", via: "Web scraping, Encuesta de Expectativas (PD38046AM)", tipo: "indice" },
  },

  // ---------- Etapas de la economía peruana ----------
  etapas: [
    { id: "E1", nombre: "2000-2003", desde: "2000-01", hasta: "2003-12", rasgo: "Recuperación después de la crisis de fines de los noventa. La inversión estaba baja." },
    { id: "E2", nombre: "2004-2013", desde: "2004-01", hasta: "2013-12", rasgo: "Superciclo de los metales y auge de la inversión, con la caída de 2008-2009 en medio." },
    { id: "E3", nombre: "2014-2019", desde: "2014-01", hasta: "2019-12", rasgo: "Terminó el superciclo y la inversión se desaceleró." },
    { id: "E4", nombre: "2020-2021", desde: "2020-01", hasta: "2021-12", rasgo: "Pandemia: caída fuerte y rebote." },
    { id: "E5", nombre: "2022-2025", desde: "2022-01", hasta: "2025-12", rasgo: "Subida de tasas, incertidumbre política y recuperación lenta." },
  ],

  // ---------- Secciones del artículo ----------
  // Copia aquí, con tus palabras, un resumen de cada sección de tu artículo (2 o 3 párrafos).
  // "figuras" y "tablas" son los nombres de los archivos de la carpeta salidas (sin extensión).
  secciones: [
    {
      id: "introduccion", titulo: "Introducción", icono: "libro",
      texto: [
        "La inversión privada es el componente más inestable de la demanda en el Perú. Creció rápido durante el auge de los metales, se frenó cuando bajaron los precios y se desplomó en 2020. Entre las cinco etapas del periodo su crecimiento fue muy distinto, y la prueba de Kruskal-Wallis lo confirma.",
        "Este trabajo pregunta cuánto pesan en esa evolución tres variables que una empresa mira antes de invertir: la tasa de interés, el tipo de cambio y lo que espera de la economía.",
      ],
      figuras: ["figura1_evolucion", "figura3_etapas"], tablas: [],
    },
    {
      id: "marco", titulo: "Marco teórico", icono: "capas",
      texto: [
        "Una empresa ejecuta un proyecto cuando su valor actual neto es positivo (Fisher, 1930; Jorgenson, 1963). Si sube la tasa de interés, que es la tasa de descuento, el VAN baja. Si sube el dólar, la maquinaria importada cuesta más y la inversión inicial crece. Si las empresas esperan vender más, los flujos esperados aumentan.",
        "Con incertidumbre, esperar también tiene valor, y por eso las expectativas pueden adelantarse a la inversión (Dixit y Pindyck, 1994). Las empresas con deudas en dólares además pierden patrimonio cuando el tipo de cambio sube (Céspedes et al., 2004).",
      ],
      figuras: ["figura6_van_proyecto"], tablas: [],
    },
    {
      id: "antecedentes", titulo: "Antecedentes", icono: "lista",
      texto: [
        "Los estudios de 2022 a 2026 encuentran un efecto de la tasa de interés más débil del que predice la teoría. En Sudáfrica no fue significativa en el largo plazo (Maluleke et al., 2023) y, con datos de empresas de seis países latinoamericanos, la respuesta de la inversión a un choque monetario resultó pequeña (Menezes, 2026). Para el Perú, el traspaso de la tasa de referencia a los préstamos a empresas es bajo cuando la tasa se mantiene estable (Bendezu y Rodríguez, 2026).",
        "Con el tipo de cambio la evidencia es más fuerte, aunque no uniforme. Banerjee et al. (2022) muestran, para 16 economías, que una depreciación reduce la inversión a través del endeudamiento de las empresas, sobre todo en los países emergentes. Dung et al. (2026), en cambio, hallan que en América Latina una moneda más débil parece estimularla.",
        "La incertidumbre reduce la inversión en casi todos los estudios (Mumtaz y Ruch, 2023; Aldawsari, 2024; Alvarado y Rodríguez, 2024), y el ciclo peruano depende mucho de los precios externos (Guevara et al., 2024). Ninguno de estos trabajos mide las expectativas con las respuestas de las propias empresas, como se hace aquí con la encuesta del BCRP. La lista completa está en la sección Referencias.",
      ],
      figuras: [], tablas: [],
    },
    {
      id: "metodos", titulo: "Materiales y métodos", icono: "matraz",
      texto: [
        "La base tiene 312 meses, de enero de 2000 a diciembre de 2025. Cinco series salen de la API de BCRPData y las expectativas salen del web scraping de las tablas de la Encuesta de Expectativas Macroeconómicas del BCRP.",
        "La inversión trimestral se llevó a meses con el método de Denton, de modo que cada trimestre suma el dato oficial. La tasa corporativa, publicada desde agosto de 2010, se reconstruyó para los años previos con la TAMN y la tasa interbancaria. Todos los datos reconstruidos están marcados en la base.",
        "El modelo es un ARDL con prueba de límites y corrección de errores (Pesaran et al., 2001), con rezagos elegidos por BIC y errores estándar robustos.",
      ],
      figuras: [], tablas: ["tabla1_variables", "tabla4_raiz_unitaria"],
    },
    {
      id: "resultados", titulo: "Resultados", icono: "barras",
      texto: [
        "La prueba de límites indica que existe una relación de largo plazo entre la inversión y sus determinantes. El tipo de cambio tiene un efecto negativo y significativo. La tasa corporativa tiene el signo esperado, pero no es significativa. Las expectativas no tienen efecto de largo plazo, aunque sí anticipan a la inversión en la prueba de Granger.",
        "La inversión corrige su desequilibrio con lentitud: cada mes se cierra una parte pequeña de la brecha.",
      ],
      figuras: ["figura7_bounds_test", "figura8_largo_plazo", "figura9_multiplicadores"], tablas: ["tabla5_ardl_ecm", "tabla6_granger_diagnostico_hipotesis"],
    },
    {
      id: "discusion", titulo: "Discusión", icono: "balanza",
      texto: [
        "El peso del tipo de cambio puede explicarse porque buena parte de la maquinaria es importada y una parte de la deuda de las empresas está en dólares. La tasa corporativa en soles no salió significativa, quizá porque las grandes empresas se financian también en dólares o con recursos propios.",
        "El VAN de un proyecto ilustrativo, descontado cada mes con la tasa corporativa observada, ayuda a ver la relación entre la decisión de una empresa y lo que muestran los datos agregados.",
      ],
      figuras: ["figura6_van_proyecto", "figura10_cusum"], tablas: [],
    },
    {
      id: "conclusiones", titulo: "Conclusiones", icono: "check",
      texto: [
        "El objetivo se cumplió con una base propia construida mediante API y web scraping. La inversión privada del Perú responde más al tipo de cambio y a los términos de intercambio que al costo del crédito en soles.",
        "H1: no hay evidencia de que una tasa corporativa más alta reduzca la inversión en el largo plazo; el efecto tiene el signo esperado, pero es pequeño e impreciso. H2: una depreciación del sol reduce la inversión en el largo plazo, aunque el efecto pierde fuerza en 2010-2025.",
        "H3: las expectativas no cambian el nivel de largo plazo de la inversión, pero se adelantan a ella y la impulsan en el corto plazo. H4: existe un equilibrio de largo plazo, y la inversión corrige poco a poco sus desviaciones.",
        "Mantener un tipo de cambio estable y reducir la deuda de las empresas en dólares puede favorecer la inversión tanto como bajar la tasa de interés.",
      ],
      figuras: [], tablas: [],
    },
  ],

  // ---------- Títulos de figuras y tablas ----------
  figuras: {
    figura1_evolucion: "Evolución de las variables, 2000-2025",
    figura1b_mapa_evolucion: "Mapa de evolución de las variables",
    figura2_inversion_tasa: "Crecimiento de la inversión y tasa corporativa",
    figura3_etapas: "Crecimiento de la inversión por etapas",
    figura4_correlaciones: "Correlación de Pearson",
    figura5_correlograma: "Las expectativas se adelantan a la inversión",
    figura6_van_proyecto: "VAN de un proyecto representativo",
    figura7_bounds_test: "Prueba de límites de Pesaran, Shin y Smith",
    figura8_largo_plazo: "Efectos de largo plazo",
    figura9_multiplicadores: "Respuesta de la inversión mes a mes",
    figura10_cusum: "Estabilidad del modelo: CUSUM y CUSUMSQ",
  },
  tablas: {
    tabla1_variables: "Definición y fuente de las variables",
    tabla2_descriptivos: "Estadísticos descriptivos",
    tabla3_correlaciones: "Correlaciones de Pearson",
    tabla4_raiz_unitaria: "Pruebas de raíz unitaria",
    tabla5_ardl_ecm: "Modelo ARDL con corrección de errores",
    tabla6_granger_diagnostico_hipotesis: "Granger, diagnóstico e hipótesis",
  },
};
