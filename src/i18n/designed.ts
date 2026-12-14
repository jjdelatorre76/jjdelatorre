/**
 * La voz de JJ — todo el copy de la web, ES y EN.
 * ES: literal del documento de marca (marca-personal-jj-designed.md, Parte V).
 * EN: espejo de trabajo — TODO: validar la versión EN con JJ antes de publicar.
 *
 * Léxico prohibido en esta web (regla 3.2.2 del documento): fees, outcomes,
 * Think-Build-Sell, built, recibos, anti-consultoría, "nosotros" corporativo.
 */

export type Locale = 'es' | 'en';

const es = {
  meta: {
    title: 'JJ de la Torre — Speaker y autor de Transformation. Designed.',
    description:
      'Speaker, mentor y autor premiado. Veinte años de transformación en cuatro continentes, fundador de Raven y mentor de 150+ compañías. El cambio se diseña.',
    historiaTitle: 'Trayectoria y premios de JJ de la Torre',
    historiaDescription: 'La trayectoria de JJ de la Torre (Chile, INSEAD, Oriente Medio, IBM, Raven, Madrid) y sus premios, del Silver Award (Nonfiction Book Awards) a VICE y HPE.',
    ideasTitle: 'Ideas sobre transformación, liderazgo e IA — JJ de la Torre',
    ideasDescription: 'Ideas para diseñar el cambio: liderazgo, negocio y países, sin recetas mágicas y sin apocalipsis.',
    noticiasTitle: 'JJ de la Torre en los medios: prensa y entrevistas',
    noticiasDescription:
      'Entrevistas, columnas y apariciones en prensa de JJ de la Torre en cuatro continentes, desde 2011.',
    libroTitle: 'Transformation. Designed. — el libro de JJ de la Torre',
    libroDescription: 'Silver Award en los Nonfiction Book Awards. Un marco práctico y humano para diseñar organizaciones capaces de adaptarse, evolucionar y liderar.',
    escenariosTitle: 'Keynotes y conferencias de transformación — JJ de la Torre',
    escenariosDescription: 'Keynotes sobre transformación, disrupción, IA y liderazgo, en español e inglés. Más de 100 charlas en cuatro continentes: tu audiencia saldrá equipada.',
    mentoriaTitle: 'Mentoría y advisory para founders y CEOs — JJ de la Torre',
    mentoriaDescription: 'Mentoría a founders, advisory a CEOs y boards, inversión ángel. Lo aprendido solo vale si se transfiere.',
    ravenTitle: 'Raven, mi empresa — JJ de la Torre',
    ravenDescription: 'Raven es lo que pasó cuando una convicción se convirtió en empresa.',
    soyTitle: 'Quién es JJ de la Torre — Soy JJ',
    soyDescription: 'Quién es JJ de la Torre fuera del escenario: chileno en Madrid, marido de María y padre de Cayetano, Borja y Arantxa. El café, la música y los cruces.',
    prensaTitle: 'Press kit — JJ de la Torre',
    prensaDescription: 'Bio, fotografías oficiales, logos y materiales para prensa y organizadores de eventos.',
    notFoundTitle: 'Esta página no existe — JJ de la Torre',
  },

  nav: {
    items: [
      { label: 'Soy JJ', href: '/soy-jj' },
      { label: 'Historia', href: '/historia' },
      { label: 'Premios', href: '/historia#premios' },
      { label: 'Ideas', href: '/ideas' },
      { label: 'Noticias', href: '/noticias' },
      { label: 'Libro', href: '/libro' },
      { label: 'Escenarios', href: '/escenarios' },
      { label: 'Mentoría', href: '/mentoria' },
      { label: 'Raven', href: '/raven' },
    ],
    contact: 'Contacto',
    contactHref: '/escenarios#evento',
    menu: 'Menú',
    close: 'Cerrar',
    home: 'Inicio',
    skip: 'Saltar al contenido',
    langLabel: 'English version',
    langShort: 'EN',
    menuFootLine: 'Madrid — con el mundo en el pasaporte',
  },

  preloader: {
    words: ['Nada', 'ocurre', 'por', 'accidente.'],
  },

  home: {
    eyebrow: 'Juan José “JJ” de la Torre — Madrid, con el mundo en el pasaporte',
    /* el hero se compone apilado; cada entrada es una línea deliberada */
    h1Lines: ['Nada', 'de lo que', 'importa', 'ocurre por', 'accidente.'],
    h1Plain: 'Nada de lo que importa ocurre por accidente.',
    sub:
      'Llevo más de veinte años viviendo la transformación desde todos los asientos de la mesa: directivo en multinacionales de cuatro continentes, consultor, fundador de tres startups (las tres vendidas), inversor, mentor de más de 150 compañías y autor. De todo eso he sacado una sola convicción, que cabe en tres palabras y se aplica igual a una empresa, a una carrera o a un país:',
    ctaPrimary: 'Mi historia',
    ctaSecondary: 'Mi empresa',
    credencial: 'Autor de Transformation. Designed. — Silver Award, Nonfiction Book Awards.',
    esencia: ['El', 'cambio', 'se', 'diseña.'],
    esenciaApoyo:
      'Tres palabras que filtran todo lo que hago: lo que escribo, lo que subo a un escenario y lo que construyo.',
    asientosKicker: 'Desde todos los asientos',
    asientosTitulo: 'La prueba biográfica',
    historiaCta: 'Recorre mi historia',
    bloques: {
      libro: {
        kicker: 'El libro',
        titulo: 'Transformation. Designed.',
        linea: 'Silver Award · Nonfiction Book Awards — el marco práctico para diseñar organizaciones que lideran.',
        cta: 'Descubre el libro',
      },
      ideas: {
        kicker: 'Ideas',
        titulo: 'Ideas para diseñar el cambio',
        cta: 'Todas las ideas',
      },
      escenarios: {
        kicker: 'Escenarios',
        titulo: 'Tráeme a tu escenario',
        linea: 'Más de 100 charlas en cuatro continentes. Tu audiencia no saldrá inspirada: saldrá equipada.',
        cta: 'Las signature talks',
      },
      mentoria: {
        kicker: 'Mentoría & Advisory',
        titulo: 'Lo aprendido solo vale si se transfiere.',
        cta: 'Trabaja conmigo',
      },
      soy: {
        kicker: 'Soy JJ',
        titulo: 'Lo que no cabe en un perfil de LinkedIn.',
        cta: 'Conóceme',
      },
    },
    cierreKicker: '¿Y Raven?',
    cierre:
      'Raven es lo que pasó cuando esta convicción se convirtió en empresa. Tiene su propia historia — y su propia web. La mía es esta.',
    cierreCta: 'Mi empresa',
  },

  historia: {
    h1: 'Una carrera diseñada',
    h1Sufijo: '(con turbulencias incluidas)',
    intro:
      'Me gusta decir que mi carrera está diseñada, y es verdad — pero que nadie se imagine un plano limpio. Diseñar no es controlar: es decidir deliberadamente en cada cruce, con la información que hay y el miedo que toca. Estos son mis cruces.',
    capituloLabel: 'Cruce',
    reconocimientosKicker: 'Reconocimientos',
    premiosTitulo: 'Premios',
    reconocimientos:
      'Los agradezco y no los colecciono en el salón. Lo digo como lo siento: el mejor reconocimiento es que un líder me escriba seis meses después de una charla para contarme qué cambió.',
    bioCta: 'Descarga mi bio para eventos',
    bioFile: '/jj-de-la-torre-bio.pdf',
  },

  ideas: {
    h1: 'Ideas para diseñar el cambio',
    intro:
      'Escribo sobre cómo las personas, las empresas y los países diseñan —o sufren— su transformación. Sin recetas mágicas y sin apocalipsis: con lo que he visto funcionar en cuatro continentes.',
    lineasKicker: 'Tres líneas editoriales',
    archivoKicker: 'Lo que he escrito',
    podcastKicker: 'El podcast',
    podcast: 'Mi podcast en Spotify: conversaciones sobre cambio diseñado.',
    podcastCta: 'Escuchar',
    newsTitle: 'Designed. Una idea deliberada al mes.',
    newsBody: 'Sin refritos, sin «tendencias para el año que viene».',
    newsCta: 'Suscribirme',
    newsPlaceholder: 'tu@correo.com',
    newsLegend: 'Correo electrónico',
    newsOk: 'Hecho. La primera idea llega con el próximo cierre.',
    newsSubject: 'Newsletter Designed — alta (ES)',
    newsError: 'Eso no parece un correo. Revísalo.',
    lectorKicker: 'Lo que dicen los lectores',
    lectorSobre: 'Sobre el artículo',
    lectorVer: 'Ver la publicación completa en LinkedIn',
  },

  prensa: {
    h1: 'Press kit',
    intro:
      'Todo lo que un periodista o un organizador de eventos necesita, en un sitio. Si falta algo, escríbeme y lo mando el mismo día.',
    bioKicker: 'Bio',
    bioTexto: 'Bio para eventos y notas de prensa, en PDF.',
    bioCta: 'Descargar la bio',
    fotosKicker: 'Fotografías oficiales',
    fotosTexto: 'Retratos y fotos de escenario, en alta resolución y libres de uso editorial.',
    fotosPendiente: 'Fotografías oficiales en alta resolución',
    logosKicker: 'Logos',
    logosTexto: 'Marca personal y wordmark de Raven, en vectorial.',
    logoJJPendiente: 'Logo de JJ en vectorial',
    logoRaven: 'Wordmark de Raven',
    materialesKicker: 'Materiales',
    materialesTexto: 'Portada del libro, sello del premio y dossier de conferencias.',
    dossierPendiente: 'Dossier de conferencias',
    todoKicker: 'Todo junto',
    todoPendiente: 'ZIP con el kit completo',
    contactoCta: 'Pedir material por correo',
    contactoAsunto: 'Press kit — solicitud de material',
  },

  noticias: {
    h1: 'En los medios',
    intro:
      'Entrevistas, columnas y apariciones en prensa de los últimos años, en cuatro continentes. Cada ficha lleva a su publicación original.',
    kitLinea: '¿Escribes sobre JJ? Tienes bio, fotos y logos en el',
    filtroLabel: 'Filtrar por medio',
    filtroTodos: 'Todos',
    vacio: 'No hay entradas para este filtro.',
    destacadasKicker: 'Prensa destacada',
    recientesKicker: 'Más apariciones, desde 2020',
    hemerotecaKicker: 'Hemeroteca',
    hemerotecaNota:
      'Apariciones anteriores a 2020 y piezas cuyo enlace original ya no existe. Se conservan como registro; donde el enlace sigue vivo, se puede abrir.',
  },

  /* textos compartidos por las fichas del archivo */
  archivo: {
    leerCompleto: 'Leer el artículo',
    pendienteMaterial: 'Pendiente de recibir material final',
    historicoKicker: 'Archivo histórico',
    historicoNota:
      'Piezas cuyo enlace original ya no existe: el medio cerró o retiró la página. Se conservan como registro.',
    leerEn: 'Leer en',
    verEn: 'Ver en',
    verVideo: 'Ver el vídeo',
    escucharEn: 'Escuchar en',
    publicadoEn: 'Publicado originalmente en',
    cargarVideo: 'Reproducir el vídeo',
    videoAviso: 'Al reproducir, YouTube podrá instalar cookies.',
    volver: 'Volver a Noticias',
  },

  libro: {
    eyebrow: 'Silver Award · Nonfiction Book Awards',
    h1: 'Transformation. Designed.',
    intro1:
      'Mi primer libro nació de una constatación que me persiguió durante veinte años de carrera: la mayoría de las transformaciones no fracasan por falta de estrategia. Fracasan por falta de diseño. Decimos «transformación» y ejecutamos «casualidad con presupuesto».',
    intro2:
      'Transformation. Designed. es la respuesta: un marco práctico y humano para diseñar organizaciones capaces de adaptarse, evolucionar y liderar — con casos reales de compañías que lo han hecho (Vitality, Starbucks, Apple, Disney, Ikea, Red Bull) y un toolkit para aplicarlo el lunes.',
    recorridoKicker: 'El recorrido',
    pruebaSocial:
      'Silver Award en los Nonfiction Book Awards, el reconocimiento anual de la Nonfiction Authors Association a obras de no ficción por su originalidad, claridad y contribución.',
    ctaAmazon: 'Cómpralo en Amazon',
    ctaCapitulo: 'Pídeme un capítulo gratis',
    capituloMailSubject: 'Un capítulo de Transformation. Designed.',
    cierreKicker: 'Lo que viene',
    cierre:
      '¿La pregunta que más me hacen desde que salió? «Vale, ya sé diseñar la transformación. ¿Y ahora cómo la hago realidad?» Estoy trabajando en la respuesta. Suscríbete y serás el primero en saberlo.',
    cierreCta: 'Suscribirme',
    coverAlt: 'Portada de Transformation. Designed., de Juan Jose de la Torre',
  },

  escenarios: {
    reelKicker: 'El reel',
    reelTitulo: 'Verme antes de contratarme',
    reelNota: 'Al reproducir, YouTube podrá instalar cookies.',
    bookingLinea: '¿Organizas un evento? Cuéntame la fecha, el formato y a quién tienes delante.',
    bookingCta: 'Solicitar disponibilidad',
    prensaKicker: 'En los medios',
    prensaTitulo: 'Lo que se ha publicado',
    prensaCta: 'Todas las apariciones',
    testimoniosKicker: 'Lo que dicen',
    testimoniosTitulo: 'Quien ya me tuvo en su escenario',
    eventosKicker: 'Escenarios recientes',
    faqKicker: 'Preguntas frecuentes',
    faqTitulo: 'Lo que suelen preguntarme',
    faq: [
      {
        q: '¿Sobre qué temas da charlas JJ de la Torre?',
        a: 'Sobre transformación diseñada (la tesis de mi libro Transformation. Designed.), la trampa de la transformación digital, el diseño como capacidad organizativa, cómo liderar lo que no se puede predecir y la IA aplicada al modelo de negocio. Cada charla se adapta al público: comités de dirección, equipos o grandes audiencias.',
      },
      {
        q: '¿En qué idiomas y formatos?',
        a: 'En español y en inglés. Keynotes de 30 a 90 minutos, paneles, talleres y sesiones online.',
      },
      {
        q: '¿Dónde ha dado charlas?',
        a: 'Más de 100 charlas en cuatro continentes, entre ellas Volcano Innovation Summit (Guatemala), Hangar360 (Valencia), ETM Day (Santiago de Chile), IAB Conecta (México) y sesiones para YPO.',
      },
      {
        q: '¿Cómo se contrata una charla?',
        a: 'Con el formulario de esta página o escribiendo a contact@jjdelatorre.co con la fecha, la ciudad y el público. Respondo personalmente en 48 horas.',
      },
    ],
    testimoniosNota: 'Testimonios literales, en el idioma en que nos llegaron.',
    eventoVer: { youtube: 'Ver la charla', linkedin: 'Ver en LinkedIn', instagram: 'Ver en Instagram' },

    h1: 'Tráeme a tu escenario',
    intro:
      'He dado más de 100 charlas en cuatro continentes, de cumbres de innovación como Volcano Summit o Hangar360 a comités de dirección y foros de liderazgo como YPO. Mi compromiso es siempre el mismo: tu audiencia no saldrá inspirada — saldrá equipada. La inspiración dura hasta el café de después; las herramientas duran trimestres.',
    talksKicker: 'Signature talks',
    dondeKicker: 'Dónde he estado',
    dondeSufijo: '— entre más de cien escenarios, en español e inglés.',
    formTitle: 'Cuéntame tu evento',
    fieldName: 'Nombre',
    fieldEmail: 'Correo electrónico',
    fieldOrg: 'Organización',
    fieldFecha: 'Fecha y ciudad',
    fieldMsg: '¿Qué quieres que le pase a tu audiencia?',
    submit: 'Enviar',
    sending: 'Enviando…',
    confirmation: 'Recibido. Te contesto personalmente en 48 horas.',
    errorRequired: 'Esto hace falta.',
    errorSend: 'Algo se ha atascado. Escríbeme directo: contact@jjdelatorre.co',
  },

  mentoria: {
    h1: 'La parte de mi trabajo que más me ha dado',
    intro:
      'He mentorizado a más de 150 compañías, invertido en 14, fundado dos aceleradoras y me siento en el board de varias más. No lo cuento como palmarés: lo cuento porque es la prueba de algo que creo profundamente — lo aprendido solo vale si se transfiere.',
    formasKicker: 'Tres formas de trabajar conmigo',
    formasNota: '(como persona, no como firma)',
    formas: [
      {
        num: '01',
        titulo: 'Mentoría a founders',
        cuerpo: 'Pocas compañías al año, elegidas por ambición y química. La primera pregunta siempre es la misma: ¿esto lo decidiste tú o te pasó?',
      },
      {
        num: '02',
        titulo: 'Advisory a CEOs y boards',
        cuerpo: 'Acompañamiento personal en decisiones de transformación. Yo pongo criterio y cicatrices; las decisiones son tuyas.',
      },
      {
        num: '03',
        titulo: 'Inversión ángel',
        cuerpo: 'Ocasional, en equipos que diseñan en mercados donde otros ven imposibles. Si montaste algo donde nadie creía que se podía, ya tienes mi atención.',
      },
    ],
    avisoKicker: 'Aviso honesto',
    aviso: 'Si lo que necesitas no es criterio sino un equipo completo que diseñe, construya y lance — eso ya no soy yo: es mi empresa, Raven.',
    avisoCta: 'Conócela',
    contactoCta: 'Escríbeme',
  },

  raven: {
    h1: 'Mi empresa',
    p1: 'En 2022 me hice la pregunta que llevaba años haciéndole a otros: ¿y si en vez de aconsejar el cambio, lo construyera? La respuesta fue Raven: una compañía de disrupción y aceleración de negocios que diseña, construye y lleva al mercado — con un modelo propio y un equipo que hoy supera las 200 personas entre Latinoamérica y Europa.',
    p2: 'Raven tiene su propia voz, su propio método y su propia web. Aquí solo te diré lo que significa para mí: es la prueba, a escala de empresa, de que el cambio se diseña. Y el proyecto del que más estoy aprendiendo.',
    cta: 'Visita raven.inc',
  },

  soy: {
    h1: 'Lo que no cabe en un perfil de LinkedIn',
    rasgos: [
      'Marido de María; padre de Cayetano, Borja y Arantxa.',
      'El único proyecto que no admite versión dos.',
      'Chileno en Madrid, con media vida entre Dubái, Riad, París y Santiago.',
      'Un acento que nadie ubica. Una convicción que sí: las mejores ideas nacen en los cruces.',
    ],
    socialKicker: 'Sígueme',
    cafeKicker: 'Café',
    cafe: 'Mi herramienta de trabajo más fiable. No hay transformación que no haya empezado con una buena conversación. Si pasas por Madrid, la primera ronda es mía.',
    musicaKicker: 'Música',
    musica: 'Fui DJ profesional y sigo produciendo. La gente se sorprende; a mí me parece coherencia pura: un set y una estrategia son lo mismo — leer la sala, elegir qué entra y qué sale, y diseñar un viaje que la gente no quiera abandonar.',
    sonidoOn: 'Activar el vinilo',
    sonidoOff: 'Silenciar el vinilo',
    cta: 'Tomamos ese café',
    cafeMailSubject: 'Ese café en Madrid',
  },

  footer: {
    linea: 'JJ de la Torre · Madrid — chileno de pasaporte, global de oficio',
    colofon: 'Esta web también está diseñada: nada en ella es casualidad.',
    contacto: 'Contacto',
    cookies: 'Cookies',
  },

  cookies: {
    titulo: 'Cookies de medición',
    texto:
      'Uso Google Analytics para saber qué páginas se leen y mejorarlas. Solo se activa si lo aceptas, y puedes cambiar de idea cuando quieras.',
    aceptar: 'Aceptar',
    rechazar: 'Rechazar',
    cerrar: 'Tu elección se ha guardado.',
  },

  notFound: {
    h1Lines: ['Esta página', 'no existe.'],
    sub: 'Las cosas que importan no aparecen por accidente — y las que no, tampoco.',
    cta: 'Volver al inicio',
  },

  a11y: {
    newTab: 'se abre en una pestaña nueva',
    fotoArchivo: 'Fotografía del archivo personal',
    soundHint: 'Sonido desactivado por defecto',
    /* alt descriptivos: lo que de verdad se ve (SEO de imágenes y contexto para la IA) */
    fotos: {
      santiago: 'Vista de Santiago de Chile',
      paris: 'Vista de París',
      riad: 'Vista de Riad',
      dubai: 'Vista de Dubái',
      madrid: 'Vista de Madrid',
      escenario: 'Un teatro visto desde el escenario',
      cafe: 'Un café con leche y un vaso de agua sobre una mesa de madera',
      vinilo: 'Dos brazos de tocadiscos sobre un vinilo',
      jj: 'JJ de la Torre',
      retrato: 'Retrato de JJ de la Torre',
    },
    fotoEvento: 'JJ de la Torre en',
  },
};

/* TODO(EN): espejo de trabajo — validar con JJ antes de publicar (doc §V). */
const en: typeof es = {
  meta: {
    title: 'JJ de la Torre — Speaker & author of Transformation. Designed.',
    description:
      'Speaker, mentor and award-winning author. Twenty years of transformation across four continents, founder of Raven and mentor to 150+ companies.',
    historiaTitle: 'Career and awards of JJ de la Torre',
    historiaDescription: 'JJ de la Torre’s career (Chile, INSEAD, the Middle East, IBM, Raven, Madrid) and his awards, from a Nonfiction Book Awards Silver Award to VICE and HPE.',
    ideasTitle: 'Ideas on transformation, leadership and AI — JJ de la Torre',
    ideasDescription: 'Ideas for designing change: leadership, business and countries — no magic recipes, no doomsaying.',
    noticiasTitle: 'JJ de la Torre in the media: press and interviews',
    noticiasDescription:
      'Interviews, columns and press appearances by JJ de la Torre across four continents, since 2011.',
    libroTitle: 'Transformation. Designed. — the book by JJ de la Torre',
    libroDescription: 'Silver Award at the Nonfiction Book Awards. A practical, human framework to design organizations that adapt, evolve and lead.',
    escenariosTitle: 'Keynotes on transformation, AI & leadership — JJ de la Torre',
    escenariosDescription: 'Keynotes on transformation, disruption, AI and leadership, in Spanish and English. 100+ talks across four continents: your audience will leave equipped.',
    mentoriaTitle: 'Mentoring & advisory for founders and CEOs — JJ de la Torre',
    mentoriaDescription: 'Mentoring founders, advising CEOs and boards, angel investing. What I’ve learned only counts if it’s transferred.',
    ravenTitle: 'Raven, my company — JJ de la Torre',
    ravenDescription: 'Raven is what happened when one conviction became a company.',
    soyTitle: 'Who is JJ de la Torre — I’m JJ',
    soyDescription: 'Who JJ de la Torre is off stage: a Chilean in Madrid, María’s husband and father of Cayetano, Borja and Arantxa. Coffee, music and crossroads.',
    prensaTitle: 'Press kit — JJ de la Torre',
    prensaDescription: 'Bio, official photography, logos and materials for press and event organisers.',
    notFoundTitle: 'This page doesn’t exist — JJ de la Torre',
  },

  nav: {
    items: [
      { label: 'I’m JJ', href: '/soy-jj' },
      { label: 'Story', href: '/historia' },
      { label: 'Awards', href: '/historia#premios' },
      { label: 'Ideas', href: '/ideas' },
      { label: 'Media', href: '/noticias' },
      { label: 'Book', href: '/libro' },
      { label: 'Stages', href: '/escenarios' },
      { label: 'Mentoring', href: '/mentoria' },
      { label: 'Raven', href: '/raven' },
    ],
    contact: 'Contact',
    contactHref: '/escenarios#evento',
    menu: 'Menu',
    close: 'Close',
    home: 'Home',
    skip: 'Skip to content',
    langLabel: 'Versión en castellano',
    langShort: 'ES',
    menuFootLine: 'Madrid — with the world in my passport',
  },

  preloader: {
    words: ['Nothing', 'happens', 'by', 'accident.'],
  },

  home: {
    eyebrow: 'Juan José “JJ” de la Torre — Madrid, with the world in my passport',
    h1Lines: ['Nothing', 'that', 'matters', 'happens by', 'accident.'],
    h1Plain: 'Nothing that matters happens by accident.',
    sub:
      'I’ve spent more than twenty years living transformation from every seat at the table: executive at multinationals across four continents, consultant, founder of three startups (all three sold), investor, mentor to more than 150 companies, and author. From all of it I’ve drawn a single conviction — it fits in three words and applies equally to a company, a career or a country:',
    ctaPrimary: 'My story',
    ctaSecondary: 'My company',
    credencial: 'Author of Transformation. Designed. — Silver Award, Nonfiction Book Awards.',
    esencia: ['Change', 'is', 'designed.'],
    esenciaApoyo:
      'Three words that filter everything I do: what I write, what I bring to a stage, and what I build.',
    asientosKicker: 'From every seat',
    asientosTitulo: 'The biographical proof',
    historiaCta: 'Walk through my story',
    bloques: {
      libro: {
        kicker: 'The book',
        titulo: 'Transformation. Designed.',
        linea: 'Silver Award · Nonfiction Book Awards — the practical framework to design organizations that lead.',
        cta: 'Discover the book',
      },
      ideas: {
        kicker: 'Ideas',
        titulo: 'Ideas for designing change',
        cta: 'All the ideas',
      },
      escenarios: {
        kicker: 'Stages',
        titulo: 'Bring me to your stage',
        linea: 'More than 100 talks across four continents. Your audience won’t leave inspired — they’ll leave equipped.',
        cta: 'The signature talks',
      },
      mentoria: {
        kicker: 'Mentoring & Advisory',
        titulo: 'What I’ve learned only counts if it’s transferred.',
        cta: 'Work with me',
      },
      soy: {
        kicker: 'I’m JJ',
        titulo: 'What doesn’t fit in a LinkedIn profile.',
        cta: 'Get to know me',
      },
    },
    cierreKicker: 'And Raven?',
    cierre:
      'Raven is what happened when this conviction became a company. It has its own story — and its own website. Mine is this one.',
    cierreCta: 'My company',
  },

  historia: {
    h1: 'A designed career',
    h1Sufijo: '(turbulence included)',
    intro:
      'I like to say my career is designed, and it’s true — but don’t picture a clean blueprint. Designing isn’t controlling: it’s deciding deliberately at every crossroads, with the information at hand and the fear that comes with it. These are my crossroads.',
    capituloLabel: 'Crossroads',
    reconocimientosKicker: 'Recognition',
    premiosTitulo: 'Awards',
    reconocimientos:
      'I’m grateful for them and I don’t display them in the living room. I’ll say it the way I feel it: the best recognition is a leader writing six months after a talk to tell me what changed.',
    bioCta: 'Download my bio for events',
    bioFile: '/jj-de-la-torre-bio.pdf',
  },

  ideas: {
    h1: 'Ideas for designing change',
    intro:
      'I write about how people, companies and countries design — or suffer — their transformation. No magic recipes, no doomsaying: just what I’ve seen work across four continents.',
    lineasKicker: 'Three editorial lines',
    archivoKicker: 'What I’ve written',
    podcastKicker: 'The podcast',
    podcast: 'My podcast on Spotify: conversations about designed change.',
    podcastCta: 'Listen',
    newsTitle: 'Designed. One deliberate idea a month.',
    newsBody: 'No reheated takes, no “trends for next year”.',
    newsCta: 'Subscribe',
    newsPlaceholder: 'you@email.com',
    newsLegend: 'Email address',
    newsOk: 'Done. The first idea arrives with the next edition.',
    newsSubject: 'Newsletter Designed — signup (EN)',
    newsError: 'That doesn’t look like an email. Check it.',
    lectorKicker: 'What readers say',
    lectorSobre: 'On the article',
    lectorVer: 'See the full post on LinkedIn',
  },

  prensa: {
    h1: 'Press kit',
    intro:
      'Everything a journalist or an event organiser needs, in one place. If something is missing, write to me and I will send it the same day.',
    bioKicker: 'Bio',
    bioTexto: 'Bio for events and press releases, as a PDF.',
    bioCta: 'Download the bio',
    fotosKicker: 'Official photography',
    fotosTexto: 'Portraits and stage photography, high resolution, cleared for editorial use.',
    fotosPendiente: 'Official high-resolution photography',
    logosKicker: 'Logos',
    logosTexto: 'Personal brand and Raven wordmark, in vector format.',
    logoJJPendiente: 'JJ logo in vector format',
    logoRaven: 'Raven wordmark',
    materialesKicker: 'Materials',
    materialesTexto: 'Book cover, award seal and speaking dossier.',
    dossierPendiente: 'Speaking dossier',
    todoKicker: 'Everything together',
    todoPendiente: 'ZIP with the full kit',
    contactoCta: 'Request material by email',
    contactoAsunto: 'Press kit — material request',
  },

  noticias: {
    h1: 'In the media',
    intro:
      'Interviews, columns and press appearances from recent years, across four continents. Each card leads to its original publication.',
    kitLinea: 'Writing about JJ? You’ll find bio, photos and logos in the',
    filtroLabel: 'Filter by outlet',
    filtroTodos: 'All',
    vacio: 'No entries for this filter.',
    destacadasKicker: 'Featured press',
    recientesKicker: 'More coverage since 2020',
    hemerotecaKicker: 'Press archive',
    hemerotecaNota:
      'Coverage from before 2020, and pieces whose original link no longer exists. Kept as a record; where the link still works, it opens.',
  },

  archivo: {
    leerCompleto: 'Read the article',
    pendienteMaterial: 'Awaiting final material',
    historicoKicker: 'Historical archive',
    historicoNota:
      'Pieces whose original link no longer exists — the outlet closed or pulled the page. Kept here as a record.',
    leerEn: 'Read on',
    verEn: 'Watch on',
    verVideo: 'Watch the video',
    escucharEn: 'Listen on',
    publicadoEn: 'Originally published in',
    cargarVideo: 'Play the video',
    videoAviso: 'Playing it may let YouTube set cookies.',
    volver: 'Back to In the media',
  },

  libro: {
    eyebrow: 'Silver Award · Nonfiction Book Awards',
    h1: 'Transformation. Designed.',
    intro1:
      'My first book was born from an observation that chased me through twenty years of career: most transformations don’t fail for lack of strategy. They fail for lack of design. We say “transformation” and execute “chance with a budget”.',
    intro2:
      'Transformation. Designed. is the answer: a practical, human framework to design organizations capable of adapting, evolving and leading — with real cases of companies that did it (Vitality, Starbucks, Apple, Disney, Ikea, Red Bull) and a toolkit to apply it on Monday.',
    recorridoKicker: 'The journey',
    pruebaSocial:
      'Silver Award at the Nonfiction Book Awards, the Nonfiction Authors Association’s annual recognition of nonfiction works for their originality, clarity and contribution.',
    ctaAmazon: 'Buy it on Amazon',
    ctaCapitulo: 'Ask me for a free chapter',
    capituloMailSubject: 'A chapter of Transformation. Designed.',
    cierreKicker: 'What’s next',
    cierre:
      'The question I get most since it came out? “OK, now I know how to design transformation. How do I make it real?” I’m working on the answer. Subscribe and you’ll be the first to know.',
    cierreCta: 'Subscribe',
    coverAlt: 'Cover of Transformation. Designed., by Juan Jose de la Torre',
  },

  escenarios: {
    reelKicker: 'The reel',
    reelTitulo: 'See me before you book me',
    reelNota: 'Playing it may let YouTube set cookies.',
    bookingLinea: 'Running an event? Tell me the date, the format and who you have in the room.',
    bookingCta: 'Check availability',
    prensaKicker: 'In the media',
    prensaTitulo: 'What has been published',
    prensaCta: 'All appearances',
    testimoniosKicker: 'What they say',
    testimoniosTitulo: 'Those who already had me on their stage',
    eventosKicker: 'Recent stages',
    faqKicker: 'Frequently asked questions',
    faqTitulo: 'What organisers usually ask me',
    faq: [
      {
        q: 'What does JJ de la Torre speak about?',
        a: 'Designed transformation (the thesis of my book Transformation. Designed.), the digital transformation trap, design as an organisational capability, leading what can’t be predicted, and AI applied to the business model. Every talk is tailored to the audience: boards, teams or large audiences.',
      },
      {
        q: 'In which languages and formats?',
        a: 'In Spanish and English. Keynotes from 30 to 90 minutes, panels, workshops and online sessions.',
      },
      {
        q: 'Where has he spoken?',
        a: 'More than 100 talks across four continents, including Volcano Innovation Summit (Guatemala), Hangar360 (Valencia), ETM Day (Santiago, Chile), IAB Conecta (Mexico) and sessions for YPO.',
      },
      {
        q: 'How do I book a talk?',
        a: 'Through the form on this page or by writing to contact@jjdelatorre.co with the date, city and audience. I reply personally within 48 hours.',
      },
    ],
    testimoniosNota: '',
    eventoVer: { youtube: 'Watch the talk', linkedin: 'View on LinkedIn', instagram: 'View on Instagram' },

    h1: 'Bring me to your stage',
    intro:
      'I’ve given more than 100 talks across four continents, from innovation summits like Volcano Summit and Hangar360 to boardrooms and leadership forums like YPO. My commitment never changes: your audience won’t leave inspired — they’ll leave equipped. Inspiration lasts until the coffee afterwards; tools last quarters.',
    talksKicker: 'Signature talks',
    dondeKicker: 'Where I’ve been',
    dondeSufijo: '— among more than a hundred stages, in Spanish and English.',
    formTitle: 'Tell me about your event',
    fieldName: 'Name',
    fieldEmail: 'Email',
    fieldOrg: 'Organization',
    fieldFecha: 'Date and city',
    fieldMsg: 'What do you want to happen to your audience?',
    submit: 'Send',
    sending: 'Sending…',
    confirmation: 'Received. I’ll answer personally within 48 hours.',
    errorRequired: 'This one matters.',
    errorSend: 'Something jammed. Write me directly: contact@jjdelatorre.co',
  },

  mentoria: {
    h1: 'The part of my work that has given me the most',
    intro:
      'I’ve mentored more than 150 companies, invested in 14, founded two accelerators and sit on several boards. I don’t tell it as a trophy list: I tell it because it proves something I deeply believe — what you’ve learned only counts if you transfer it.',
    formasKicker: 'Three ways to work with me',
    formasNota: '(as a person, not as a firm)',
    formas: [
      {
        num: '01',
        titulo: 'Mentoring founders',
        cuerpo: 'A few companies a year, chosen for ambition and chemistry. The first question is always the same: did you decide this, or did it happen to you?',
      },
      {
        num: '02',
        titulo: 'Advisory for CEOs and boards',
        cuerpo: 'Personal accompaniment through transformation decisions. I bring judgment and scars; the decisions are yours.',
      },
      {
        num: '03',
        titulo: 'Angel investing',
        cuerpo: 'Occasional, in teams designing in markets where others see impossibles. If you built something where nobody believed it could be done, you already have my attention.',
      },
    ],
    avisoKicker: 'Honest notice',
    aviso: 'If what you need isn’t judgment but a full team to design, build and launch — that’s no longer me: it’s my company, Raven.',
    avisoCta: 'Meet it',
    contactoCta: 'Write me',
  },

  raven: {
    h1: 'My company',
    p1: 'In 2022 I asked myself the question I’d spent years asking others: what if, instead of advising change, I built it? The answer was Raven: a business disruption and acceleration company that designs, builds and takes to market — with a model of its own and a team that today exceeds 200 people across Latin America and Europe.',
    p2: 'Raven has its own voice, its own method and its own website. Here I’ll only tell you what it means to me: it is proof, at company scale, that change is designed. And the project I’m learning the most from.',
    cta: 'Visit raven.inc',
  },

  soy: {
    h1: 'What doesn’t fit in a LinkedIn profile',
    rasgos: [
      'María’s husband; father to Cayetano, Borja and Arantxa.',
      'The only project that doesn’t allow a version two.',
      'A Chilean in Madrid, with half a life between Dubai, Riyadh, Paris and Santiago.',
      'An accent nobody places. A conviction everybody does: the best ideas are born at the crossroads.',
    ],
    socialKicker: 'Follow me',
    cafeKicker: 'Coffee',
    cafe: 'My most reliable working tool. There is no transformation that didn’t start with a good conversation. If you pass through Madrid, the first round is on me.',
    musicaKicker: 'Music',
    musica: 'I was a professional DJ and I still produce. People are surprised; to me it’s pure coherence: a set and a strategy are the same thing — read the room, choose what comes in and what stays out, and design a journey people don’t want to leave.',
    sonidoOn: 'Play the vinyl',
    sonidoOff: 'Mute the vinyl',
    cta: 'Let’s have that coffee',
    cafeMailSubject: 'That coffee in Madrid',
  },

  footer: {
    linea: 'JJ de la Torre · Madrid — Chilean by passport, global by trade',
    colofon: 'This website is designed too: nothing in it is chance.',
    contacto: 'Contact',
    cookies: 'Cookies',
  },

  cookies: {
    titulo: 'Measurement cookies',
    texto:
      'I use Google Analytics to see which pages are read and improve them. It only turns on if you accept, and you can change your mind at any time.',
    aceptar: 'Accept',
    rechazar: 'Reject',
    cerrar: 'Your choice has been saved.',
  },

  notFound: {
    h1Lines: ['This page', 'doesn’t exist.'],
    sub: 'Things that matter don’t appear by accident — and things that don’t, neither.',
    cta: 'Back to start',
  },

  a11y: {
    newTab: 'opens in a new tab',
    fotoArchivo: 'Photograph from the personal archive',
    soundHint: 'Sound off by default',
    fotos: {
      santiago: 'View of Santiago, Chile',
      paris: 'View of Paris',
      riad: 'View of Riyadh',
      dubai: 'View of Dubai',
      madrid: 'View of Madrid',
      escenario: 'A theatre seen from the stage',
      cafe: 'A latte and a glass of water on a wooden table',
      vinilo: 'Two turntable tonearms over a vinyl record',
      jj: 'JJ de la Torre',
      retrato: 'Portrait of JJ de la Torre',
    },
    fotoEvento: 'JJ de la Torre at',
  },
};

const dictionaries: Record<Locale, typeof es> = { es, en };

/* La base del despliegue ('' en raíz; '/pre/jjbrand' en staging). */
const RAW_BASE = import.meta.env.BASE_URL ?? '/';
export const base = RAW_BASE === '/' ? '' : RAW_BASE.replace(/\/$/, '');

/** Prefija cualquier ruta absoluta del sitio con la base del despliegue. */
export const ruta = (p: string) => `${base}${p}`;

export const content = dictionaries;

export function t(locale: Locale) {
  return dictionaries[locale];
}

/** Prefija la ruta con el idioma y la base del despliegue. */
/** Barra final en rutas de PÁGINA (no en ficheros): el servidor sirve
 *  /historia/ y responde a /historia con una 301. Respeta #ancla y ?query. */
function conBarra(p: string): string {
  const i = p.search(/[#?]/);
  const camino = i >= 0 ? p.slice(0, i) : p;
  const resto = i >= 0 ? p.slice(i) : '';
  if (camino.endsWith('/') || /\.[a-z0-9]{2,5}$/i.test(camino)) return p;
  return `${camino}/${resto}`;
}

export function localePath(locale: Locale, path: string): string {
  if (locale === 'es') return ruta(path === '/' ? '/' : conBarra(path));
  return ruta(path === '/' ? '/en/' : conBarra(`/en${path}`));
}
