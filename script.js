const CLAVE_PREFERENCIA_TEMA = "logistica-eventos-tema-v2";
const ORDEN_TEMAS = Object.freeze(["system", "dark", "light"]);
const INFORMACION_TEMAS = Object.freeze({
    system: Object.freeze({ nombre: "Sistema", icono: "fa-desktop" }),
    dark: Object.freeze({ nombre: "Oscuro", icono: "fa-moon" }),
    light: Object.freeze({ nombre: "Claro", icono: "fa-sun" })
});
const ES_APLICACION_ANDROID = /Android/i.test(navigator.userAgent)
    && (location.protocol === "file:"
        || /\bwv\b/i.test(navigator.userAgent)
        || Boolean(window.Capacitor?.isNativePlatform?.()));

if(ES_APLICACION_ANDROID) document.documentElement.classList.add("app-native");

const consultaTemaOscuroSistema = window.matchMedia("(prefers-color-scheme: dark)");

function normalizarPreferenciaTema(preferencia) {
    return ORDEN_TEMAS.includes(preferencia) ? preferencia : "system";
}

function resolverTemaVisual(preferencia) {
    return preferencia === "system"
        ? (consultaTemaOscuroSistema.matches ? "dark" : "light")
        : preferencia;
}

function actualizarControlesTema(preferencia, temaResuelto) {
    const informacion = INFORMACION_TEMAS[preferencia];
    const indiceActual = ORDEN_TEMAS.indexOf(preferencia);
    const siguiente = ORDEN_TEMAS[(indiceActual + 1) % ORDEN_TEMAS.length];
    const descripcionSistema = preferencia === "system" ? ` (${temaResuelto === "dark" ? "oscuro" : "claro"} del dispositivo)` : "";

    document.querySelectorAll(".theme-toggle").forEach(boton => {
        const icono = boton.querySelector("i");
        const texto = boton.querySelector("span");

        if(icono) icono.className = `fa-solid ${informacion.icono}`;
        if(texto) texto.textContent = informacion.nombre;

        boton.dataset.themePreference = preferencia;
        boton.setAttribute("aria-label", `Tema actual: ${informacion.nombre}${descripcionSistema}. Pulsa para cambiar a ${INFORMACION_TEMAS[siguiente].nombre}.`);
        boton.title = `Tema: ${informacion.nombre}${descripcionSistema}`;
    });
}

function aplicarPreferenciaTema(preferencia, guardar = true) {
    const preferenciaNormalizada = normalizarPreferenciaTema(preferencia);
    const temaResuelto = resolverTemaVisual(preferenciaNormalizada);
    const raiz = document.documentElement;

    raiz.dataset.themePreference = preferenciaNormalizada;
    raiz.dataset.theme = temaResuelto;
    raiz.style.colorScheme = temaResuelto;

    const metaTema = document.getElementById("theme-color-meta");
    if(metaTema) metaTema.content = temaResuelto === "dark" ? "#05080f" : "#f4f8fc";

    if(guardar) {
        try {
            localStorage.setItem(CLAVE_PREFERENCIA_TEMA, preferenciaNormalizada);
        } catch(error) {
            console.warn("No fue posible guardar la preferencia visual", error);
        }
    }

    actualizarControlesTema(preferenciaNormalizada, temaResuelto);
}

function cambiarTema() {
    const preferenciaActual = normalizarPreferenciaTema(document.documentElement.dataset.themePreference);
    const indiceActual = ORDEN_TEMAS.indexOf(preferenciaActual);
    aplicarPreferenciaTema(ORDEN_TEMAS[(indiceActual + 1) % ORDEN_TEMAS.length]);
}

function sincronizarTemaConSistema() {
    const preferenciaActual = normalizarPreferenciaTema(document.documentElement.dataset.themePreference);
    if(preferenciaActual === "system") aplicarPreferenciaTema("system", false);
}

if(typeof consultaTemaOscuroSistema.addEventListener === "function") {
    consultaTemaOscuroSistema.addEventListener("change", sincronizarTemaConSistema);
} else if(typeof consultaTemaOscuroSistema.addListener === "function") {
    consultaTemaOscuroSistema.addListener(sincronizarTemaConSistema);
}

window.addEventListener("storage", evento => {
    if(evento.key === CLAVE_PREFERENCIA_TEMA) aplicarPreferenciaTema(evento.newValue || "system", false);
});

if(document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        aplicarPreferenciaTema(document.documentElement.dataset.themePreference, false);
    }, { once: true });
} else {
    aplicarPreferenciaTema(document.documentElement.dataset.themePreference, false);
}

const firebaseConfig = {
    apiKey: "AIzaSyAD_FPhpmmbuvnXUxKVlNpENdViPTIBaYU",
    authDomain: "sentinels-web.firebaseapp.com",
    projectId: "sentinels-web",
    storageBucket: "sentinels-web.firebasestorage.app",
    messagingSenderId: "565758042156",
    appId: "1:565758042156:web:2f63fe53f974acc43af189"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
const FIRESTORE_READY = (() => {
    try {
        db.settings({
            merge: true,
            cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED,
            experimentalAutoDetectLongPolling: true
        });
    } catch(error) {
        console.warn("Se usará la configuración de red estándar de Firestore", error);
    }

    if(typeof db.enablePersistence !== "function") return Promise.resolve();
    return db.enablePersistence({ synchronizeTabs: true }).catch(error => {
        console.warn("La caché persistente no está disponible; la app continuará en línea", error);
    });
})();
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(error => {
    console.warn("No fue posible fijar la persistencia local de la sesión", error);
});

function reactivarSincronizacionFirestore() {
    if(document.visibilityState === "visible" && navigator.onLine !== false) {
        FIRESTORE_READY
            .then(() => db.enableNetwork())
            .catch(error => console.warn("Firestore reintentará la conexión automáticamente", error));
    }
}

document.addEventListener("visibilitychange", reactivarSincronizacionFirestore, { passive: true });
window.addEventListener("online", reactivarSincronizacionFirestore, { passive: true });
const ADMIN_EMAIL = "franboy1221@gmail.com";
const EQUIPOS_POR_DEFECTO = Object.freeze(["Verde", "Naranja", "Azul", "Rojo"]);
const COLOR_EQUIPO_RESPALDO = "#64748b";
const COLORES_EQUIPO_VISUALES = Object.freeze({
    amarillo: "#eab308",
    azul: "#2563eb",
    blanco: "#e2e8f0",
    cafe: "#92400e",
    celeste: "#0ea5e9",
    cian: "#06b6d4",
    dorado: "#d97706",
    gris: "#64748b",
    magenta: "#db2777",
    morado: "#7c3aed",
    naranja: "#f97316",
    negro: "#111827",
    plateado: "#94a3b8",
    rojo: "#dc2626",
    rosado: "#ec4899",
    turquesa: "#0d9488",
    verde: "#16a34a",
    violeta: "#8b5cf6"
});
const CONFIGURACION_PAGOS_POR_DEFECTO = Object.freeze({
    llave: "3114918913",
    titular: "Euripides Cuervo",
    metodos: Object.freeze(["Nequi", "Daviplata", "Bre-B"]),
    contactos: Object.freeze({
        verde: Object.freeze({ nombre: "Fran Santamaria", numero: "3224343263" }),
        azul: Object.freeze({ nombre: "Nicky", numero: "3114918913" }),
        naranja: Object.freeze({ nombre: "Steven Romero", numero: "3026334657" })
    }),
    qr: ""
});
const CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO = Object.freeze({
    habilitado: false,
    ciclo: 1,
    ronda: 0,
    total: 0,
    asignadas: 0,
    entregasTotales: 0,
    catalogoIds: Object.freeze([]),
    disponiblesIds: Object.freeze([]),
    indiceVersion: 0,
    equiposPermitidos: Object.freeze(["Todos"])
});
const COLECCION_BOLETAS_VIRTUALES = "boletas_virtuales";
const MAXIMO_ARCHIVOS_BOLETAS_VIRTUALES = 100;
const MAXIMO_BYTES_ARCHIVO_IMAGEN = 50 * 1024 * 1024;
const MAXIMO_CARACTERES_IMAGEN_BOLETA_VIRTUAL = 820000;
const CLAVE_CACHE_EQUIPOS = "logistica-eventos-equipos-v1";
const CONTACTO_PUBLICO_WHATSAPP = "3224343263";
const COLECCION_GALERIA_PUBLICA = "galeria_publica";
const MAXIMO_PUBLICACIONES_GALERIA = 24;
const DOCUMENTO_CONFIGURACION_PAGINA_PUBLICA = "pagina_publica";
const DOCUMENTO_EQUIPO_VERDE = "equipo_verde";
const COLECCION_MEDIOS_EQUIPO_VERDE = "equipo_verde_medios";
const COLECCION_MUESTRAS_EQUIPO_VERDE = "equipo_verde_muestras";
const MAXIMO_MUESTRAS_EQUIPO_VERDE = 12;
const DOCUMENTO_RESULTADO_SORTEO = "resultado_sorteo";
const MAXIMO_ASESORES_PAGINA_PUBLICA = 30;
const MAXIMO_CATEGORIAS_EVENTOS_PUBLICOS = 24;
const MAXIMO_SERVICIOS_PAGINA_PUBLICA = 18;
const CLAVE_ASESOR_PUBLICO_SELECCIONADO = "logistica-eventos-asesor-publico-v1";
const CATEGORIAS_EVENTOS_PUBLICOS_POR_DEFECTO = Object.freeze([
    Object.freeze({ clave: "fiestas-infantiles", nombre: "Fiestas infantiles", icono: "fa-children" }),
    Object.freeze({ clave: "15-anos", nombre: "15 años", icono: "fa-crown" }),
    Object.freeze({ clave: "cumpleanos", nombre: "Cumpleaños", icono: "fa-cake-candles" }),
    Object.freeze({ clave: "bodas", nombre: "Bodas", icono: "fa-heart" }),
    Object.freeze({ clave: "fiestas-proms", nombre: "Fiestas Proms", icono: "fa-graduation-cap" }),
    Object.freeze({ clave: "eventos-empresariales", nombre: "Eventos empresariales", icono: "fa-briefcase" }),
    Object.freeze({ clave: "turismo", nombre: "Turismo", icono: "fa-umbrella-beach" })
]);
const SERVICIOS_PAGINA_PUBLICA_POR_DEFECTO = Object.freeze([
    Object.freeze({ titulo: "Recreación y animación", descripcion: "Dinámicas, integración, fiestas, actividades infantiles y experiencias para jóvenes.", icono: "fa-face-laugh-beam" }),
    Object.freeze({ titulo: "Logística y seguridad", descripcion: "Control de acceso, organización de asistentes, apoyo operativo y acompañamiento.", icono: "fa-shield-halved" }),
    Object.freeze({ titulo: "Meseros y buffet", descripcion: "Personal de servicio, apoyo de alimentos y atención organizada para tus invitados.", icono: "fa-utensils" }),
    Object.freeze({ titulo: "DJ y producción", descripcion: "Música, sonido, iluminación y operación técnica según las necesidades del evento.", icono: "fa-music" }),
    Object.freeze({ titulo: "Turismo y salidas", descripcion: "Apoyo logístico para planes grupales, integración, recorridos y experiencias.", icono: "fa-umbrella-beach" }),
    Object.freeze({ titulo: "Decoración y shows", descripcion: "Maquillaje, globoflexia, payasos, títeres y ambientación para cada ocasión.", icono: "fa-wand-magic-sparkles" })
]);
const CONTENIDO_PAGINA_PUBLICA_POR_DEFECTO = Object.freeze({
    ubicacion: "Bogotá y alrededores",
    heroEtiqueta: "LOGÍSTICA · PRODUCCIÓN · EXPERIENCIAS",
    heroTitulo: "Creamos eventos que la gente recuerda",
    heroDescripcion: "Personal capacitado para recreación, turismo, seguridad, meseros, DJ, decoración, animación y producción de eventos.",
    heroInsignia: "Equipo preparado",
    serviciosEtiqueta: "LO QUE HACEMOS",
    serviciosTitulo: "Soluciones para cada tipo de evento",
    serviciosDescripcion: "Organizamos el personal y los servicios necesarios para que tú disfrutes mientras nosotros cuidamos cada detalle.",
    servicios: SERVICIOS_PAGINA_PUBLICA_POR_DEFECTO,
    galeriaEtiqueta: "NUESTRO TRABAJO",
    galeriaTitulo: "Galería por tipo de evento",
    galeriaDescripcion: "Elige una categoría y conoce cómo son nuestras experiencias, montajes y celebraciones.",
    capacitacionEtiqueta: "FORMACIÓN DE EQUIPOS",
    capacitacionTitulo: "Capacitaciones prácticas",
    capacitacionDescripcion: "Preparamos al personal en atención al público, recreación, turismo, logística, seguridad y trabajo en equipo para responder profesionalmente en cada servicio.",
    capacitacionEtiquetas: Object.freeze(["Servicio al cliente", "Trabajo en equipo", "Operación de eventos", "Protocolos de seguridad"]),
    cotizacionEtiqueta: "COTIZA CON NOSOTROS",
    cotizacionTitulo: "Cuéntanos qué estás planeando",
    cotizacionDescripcion: "Completa los datos principales. Al enviar, se abrirá WhatsApp con la solicitud organizada para atenderte más rápido.",
    piePagina: "Organización, talento y experiencias."
});

const IMAGENES_EQUIPO_VERDE_POR_DEFECTO = Object.freeze({
    logo: "assets/equipo-verde-emblema.webp",
    rifa: "assets/equipo-verde-rifa.webp",
    "capacitacion-0": "assets/equipo-verde-capacitacion-0.jpg",
    "capacitacion-1": "assets/equipo-verde-capacitacion-1.jpg",
    "capacitacion-2": "assets/equipo-verde-capacitacion-2.jpg",
    "capacitacion-3": "assets/equipo-verde-capacitacion-3.webp"
});
const MUESTRAS_EQUIPO_VERDE_POR_DEFECTO = Object.freeze([
    Object.freeze({ titulo: "Recreación", descripcion: "Actividades para aprender, compartir y disfrutar.", contenido: IMAGENES_EQUIPO_VERDE_POR_DEFECTO["capacitacion-0"] }),
    Object.freeze({ titulo: "Turismo", descripcion: "Experiencias y salidas para vivir en equipo.", contenido: IMAGENES_EQUIPO_VERDE_POR_DEFECTO["capacitacion-1"] }),
    Object.freeze({ titulo: "Buffet", descripcion: "Atención y montaje para cada ocasión.", contenido: IMAGENES_EQUIPO_VERDE_POR_DEFECTO["capacitacion-2"] }),
    Object.freeze({ titulo: "Producción", descripcion: "Sonido, iluminación y detalles que hacen la diferencia.", contenido: IMAGENES_EQUIPO_VERDE_POR_DEFECTO["capacitacion-3"] })
]);
const EQUIPO_VERDE_POR_DEFECTO = Object.freeze({
    nombre: "EQUIPO VERDE",
    portadaEtiqueta: "EQUIPO VERDE · LOGÍSTICA & EVENTOS",
    introduccion: "Eventos que unen. Momentos que perduran.",
    portadaDescripcion: "Un equipo que reúne creatividad, preparación y energía para transformar cada encuentro en un gran recuerdo.",
    muestrasTitulo: "Experiencias en imágenes",
    muestrasDescripcion: "Conoce algunos momentos de nuestros eventos y capacitaciones.",
    rifaTitulo: "RIFA",
    rifaDescripcion: "Conoce nuestra rifa vigente y consulta todos los detalles con el equipo.",
    capacitacionesTitulo: "CAPACITACIONES",
    capacitacionesDescripcion: "Aprende haciendo y desarrolla habilidades para ofrecer experiencias de calidad.",
    eventosTitulo: "EVENTOS",
    eventosDescripcion: "Celebraciones y planes pensados para que cada detalle cuente.",
    contactosTitulo: "CONTACTOS",
    contactosDescripcion: "Cuéntanos qué necesitas y construyamos juntos una experiencia memorable.",
    capacitaciones: [
        { titulo: "RECREACIÓN", descripcion: "Formación teórica y práctica para planificar y dirigir actividades recreativas, dinámicas de grupo y entretenimiento." },
        { titulo: "TURISMO", descripcion: "Formación para mejorar la atención al cliente, diseñar experiencias y conocer destinos y patrimonio cultural y natural." },
        { titulo: "BUFFET", descripcion: "Planeación, montaje, presentación y manipulación de alimentos en servicios para eventos." },
        { titulo: "SONIDO E ILUMINACIÓN", descripcion: "Manejo de audio, luces y montaje técnico seguro para eventos y espectáculos." }
    ],
    eventos: ["15 AÑOS", "BODAS", "EXCURSIONES", "CUMPLEAÑOS", "PROMS", "PAYASOS"],
    contactoCargo: "Coordinador Equipo Verde",
    contactoNombre: "Fran Santamaria",
    contactoWhatsapp: "3224343263",
    direccion: "Tv. 35 #39-11, Bogotá",
    mapa: "https://maps.app.goo.gl/Uke3HuDGgrk3op8Q7"
});

function fechaServidor() {
    return firebase.firestore.FieldValue.serverTimestamp();
}

function convertirFechaFirestore(valor) {
    if(!valor) return null;
    if(typeof valor.toDate === "function") return valor.toDate();
    if(typeof valor.toMillis === "function") return new Date(valor.toMillis());

    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function obtenerMilisegundosFecha(valor) {
    const fecha = convertirFechaFirestore(valor);
    return fecha ? fecha.getTime() : 0;
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

function codificarDatoEvento(valor) {
    return encodeURIComponent(String(valor ?? "")).replace(/'/g, "%27");
}

function obtenerNombreCompletoUsuario(usuario = {}, respaldo = "Sin Nombre") {
    const nombre = String(usuario.nombre || "").trim();
    const apellido = String(usuario.apellido || "").trim();
    return [nombre, apellido].filter(Boolean).join(" ") || respaldo;
}

function normalizarClaveColor(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

function normalizarListaEquiposActivos(lista) {
    const equipos = [];
    const claves = new Set();

    (Array.isArray(lista) ? lista : []).forEach(valor => {
        const equipo = String(valor || "").trim();
        const clave = normalizarClaveColor(equipo);
        if(!equipo || !clave || claves.has(clave)) return;
        claves.add(clave);
        equipos.push(equipo);
    });

    const listaNormalizada = equipos.length ? equipos : [...EQUIPOS_POR_DEFECTO];
    if(!listaNormalizada.some(equipo => normalizarClaveColor(equipo) === "rojo")) {
        listaNormalizada.push("Rojo");
    }
    return listaNormalizada;
}

function cargarEquiposGuardados() {
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_CACHE_EQUIPOS) || "null");
        return {
            lista: normalizarListaEquiposActivos(datos?.lista),
            paleta: datos?.paleta && typeof datos.paleta === "object" ? datos.paleta : null
        };
    } catch(error) {
        return { lista: [...EQUIPOS_POR_DEFECTO], paleta: null };
    }
}

function guardarEquiposLocalmente(lista, paleta) {
    try {
        localStorage.setItem(CLAVE_CACHE_EQUIPOS, JSON.stringify({ lista, paleta }));
    } catch(error) {
        console.warn("No se pudo guardar la lista local de equipos", error);
    }
}

function normalizarColorHex(valor, respaldo = "") {
    const color = String(valor || "").trim().toLowerCase();
    return /^#[0-9a-f]{6}$/.test(color) ? color : respaldo;
}

function obtenerColorPredeterminadoEquipo(equipo) {
    return COLORES_EQUIPO_VISUALES[normalizarClaveColor(equipo)] || COLOR_EQUIPO_RESPALDO;
}

function normalizarPaletaEquipos(paletaRecibida, equipos = listadoEquipos) {
    const coloresRecibidos = {};

    if(Array.isArray(paletaRecibida)) {
        paletaRecibida.forEach(item => {
            const clave = normalizarClaveColor(item?.nombre || item?.equipo);
            const color = normalizarColorHex(item?.color);
            if(clave && color) coloresRecibidos[clave] = color;
        });
    } else if(paletaRecibida && typeof paletaRecibida === "object") {
        Object.entries(paletaRecibida).forEach(([equipo, valor]) => {
            const clave = normalizarClaveColor(equipo);
            const color = normalizarColorHex(valor);
            if(clave && color) coloresRecibidos[clave] = color;
        });
    }

    const paletaNormalizada = {};
    equipos.forEach(equipo => {
        const clave = normalizarClaveColor(equipo);
        if(clave) paletaNormalizada[clave] = coloresRecibidos[clave] || obtenerColorPredeterminadoEquipo(equipo);
    });
    return paletaNormalizada;
}

function crearPaletaEquipos(equipos = listadoEquipos, colores = coloresEquipos) {
    return equipos.map(nombre => ({
        nombre,
        color: normalizarColorHex(colores[normalizarClaveColor(nombre)], obtenerColorPredeterminadoEquipo(nombre))
    }));
}

function obtenerColorVisualEquipo(equipo, respaldo = COLOR_EQUIPO_RESPALDO) {
    const clave = normalizarClaveColor(equipo);
    return normalizarColorHex(coloresEquipos[clave], obtenerColorPredeterminadoEquipo(equipo) || respaldo);
}

function normalizarNumeroBoletaConsulta(valor) {
    return String(valor || "").replace(/\D/g, "");
}

function normalizarWhatsappConsulta(valor) {
    const digitos = String(valor || "").replace(/\D/g, "");
    return digitos.length === 12 && digitos.startsWith("57") ? digitos.slice(2) : digitos;
}

function normalizarNumeroBoletaGuardada(valor) {
    const digitos = normalizarNumeroBoletaConsulta(valor);
    return /^\d{1,3}$/.test(digitos) ? digitos.padStart(3, "0") : digitos;
}

async function obtenerHashConsultaBoleta(numeroBoleta, whatsapp) {
    const numeroNormalizado = normalizarNumeroBoletaConsulta(numeroBoleta);
    const whatsappNormalizado = normalizarWhatsappConsulta(whatsapp);
    if(!/^\d{3}$/.test(numeroNormalizado)) throw new Error("El número de boleta no es válido");
    if(!/^\d{10}$/.test(whatsappNormalizado)) throw new Error("El WhatsApp no es válido");
    if(!globalThis.crypto?.subtle || typeof TextEncoder === "undefined") {
        throw new Error("Este navegador no permite realizar la consulta segura");
    }

    const bytes = new TextEncoder().encode(`${numeroNormalizado}|${whatsappNormalizado}`);
    const hash = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function obtenerReferenciaConsultaBoleta(numeroBoleta, whatsapp) {
    const hash = await obtenerHashConsultaBoleta(numeroBoleta, whatsapp);
    return db.collection("consulta_boletas").doc(hash);
}

function crearDatosConsultaBoleta(boleta = {}, boletaId = "", permitirFechaServidor = false) {
    const n = normalizarNumeroBoletaGuardada(boleta.n);
    const comprador = String(boleta.c || boleta.comprador || "").trim();
    const whatsapp = normalizarWhatsappConsulta(boleta.t || boleta.whatsapp || boleta.telefono);
    const recreador = String(boleta.recreador || "").trim();
    // La regla de consulta comprueba este valor contra el teléfono original del perfil.
    // No se debe normalizar un teléfono con formato (+57, espacios, guiones), porque
    // eso cambia el valor y Firebase rechaza la transacción completa de venta.
    let telefonoVendedor = boleta.vendedorWhatsapp;
    if(telefonoVendedor === undefined || telefonoVendedor === null) {
        const esVendedorActual = normalizarEmailCuenta(auth.currentUser?.email) === normalizarEmailCuenta(boleta.vendedor);
        telefonoVendedor = esVendedorActual
            ? currentUserData?.tel
            : allUsers.find(usuario => normalizarEmailCuenta(usuario.id) === normalizarEmailCuenta(boleta.vendedor))?.tel;
    }
    telefonoVendedor = typeof telefonoVendedor === "string" ? telefonoVendedor.trim() : "";
    const vendedorWhatsapp = /^\d{10}$/.test(telefonoVendedor) ? telefonoVendedor : "";
    const equipo = String(boleta.equipo || boleta.color || "").trim();
    const fechaConvertida = convertirFechaFirestore(boleta.creado);
    const creado = fechaConvertida || (permitirFechaServidor ? boleta.creado : null);

    if(!boletaId || !/^\d{3}$/.test(n) || !/^\d{10}$/.test(whatsapp) || !comprador) return null;

    return {
        boletaId: String(boletaId),
        n,
        comprador,
        whatsapp,
        recreador,
        vendedorWhatsapp: /^\d{10}$/.test(vendedorWhatsapp) ? vendedorWhatsapp : "",
        equipo,
        estado: boleta.estado === "Activa" ? "Activa" : "Pendiente",
        creado,
        actualizado: fechaServidor()
    };
}

async function obtenerEquipoRegistradorBoleta(boleta = {}) {
    const equipoGuardado = String(boleta.equipo || boleta.color || "").trim();
    if(equipoGuardado) return equipoGuardado;

    const vendedor = String(boleta.vendedor || "").trim();
    if(!vendedor) return "";

    if(auth.currentUser?.email === vendedor && currentUserData?.color) {
        return String(currentUserData.color).trim();
    }

    const usuarioLocal = allUsers.find(usuario => usuario.id === vendedor);
    if(usuarioLocal?.color) return String(usuarioLocal.color).trim();

    try {
        const documento = await db.collection("usuarios").doc(vendedor).get();
        return documento.exists ? String(documento.data().color || "").trim() : "";
    } catch(error) {
        console.warn("No se pudo determinar el equipo de la boleta", vendedor, error);
        return "";
    }
}

function normalizarConfiguracionPagosLista(datos = {}) {
    const metodosRecibidos = Array.isArray(datos.metodos) ? datos.metodos : [];
    const metodos = metodosRecibidos
        .map(metodo => String(metodo || "").trim())
        .filter(Boolean)
        .slice(0, 10);
    const contactosRecibidos = datos.contactos && typeof datos.contactos === "object" ? datos.contactos : {};
    const contactosNormalizados = {};
    Object.entries(contactosRecibidos).forEach(([clave, contacto]) => {
        const claveNormalizada = normalizarClaveColor(clave);
        if(claveNormalizada) contactosNormalizados[claveNormalizada] = contacto;
    });
    const clavesContacto = new Set([
        ...Object.keys(CONFIGURACION_PAGOS_POR_DEFECTO.contactos),
        ...Object.keys(contactosNormalizados)
    ]);
    const contactos = {};

    clavesContacto.forEach(clave => {
        const tieneContactoGuardado = Object.prototype.hasOwnProperty.call(contactosNormalizados, clave);
        const origen = tieneContactoGuardado
            ? contactosNormalizados[clave]
            : CONFIGURACION_PAGOS_POR_DEFECTO.contactos[clave];

        contactos[clave] = {
            nombre: String(origen?.nombre || "").trim().slice(0, 80),
            numero: String(origen?.numero || "").replace(/\D/g, "").slice(0, 10)
        };
    });

    const qrRecibido = String(datos.qr || "");
    return {
        llave: String(datos.llave || CONFIGURACION_PAGOS_POR_DEFECTO.llave).trim().slice(0, 100),
        titular: String(datos.titular || CONFIGURACION_PAGOS_POR_DEFECTO.titular).trim().slice(0, 100),
        metodos: metodos.length ? metodos : [...CONFIGURACION_PAGOS_POR_DEFECTO.metodos],
        contactos,
        qr: esComprobanteSeguro(qrRecibido) ? qrRecibido : ""
    };
}

function renderConfiguracionPagosLista() {
    const metodosEl = document.getElementById("lista-pago-metodos");
    const llaveEl = document.getElementById("lista-pago-llave");
    const titularEl = document.getElementById("lista-pago-titular");
    const qrBoton = document.getElementById("lista-pago-qr-boton");
    const qrInline = document.getElementById("lista-pago-qr-inline");

    if(metodosEl) {
        const metodosTexto = configuracionPagoLista.metodos.join(" - ");
        metodosEl.textContent = metodosTexto;
        metodosEl.title = `Métodos aceptados: ${metodosTexto}`;
    }
    if(llaveEl) llaveEl.textContent = configuracionPagoLista.llave;
    if(titularEl) titularEl.textContent = configuracionPagoLista.titular;
    if(qrBoton) qrBoton.style.display = configuracionPagoLista.qr ? "block" : "none";
    if(qrInline) {
        if(configuracionPagoLista.qr) qrInline.src = configuracionPagoLista.qr;
        else qrInline.removeAttribute("src");
    }

    actualizarContactoPagoLista();
}

function actualizarContactoPagoLista() {
    const nombreEl = document.getElementById("lista-contacto-pago-nombre");
    const numeroEl = document.getElementById("lista-contacto-pago-numero");
    const enlaceEl = document.getElementById("lista-contacto-pago-whatsapp");
    const avisoEl = document.getElementById("lista-contacto-pago-aviso");
    if(!nombreEl || !numeroEl || !enlaceEl || !avisoEl) return;

    const colorUsuario = String(currentUserData?.color || "").trim();
    const contacto = configuracionPagoLista.contactos[normalizarClaveColor(colorUsuario)];
    const numeroContacto = String(contacto?.numero || "").replace(/\D/g, "");

    if(!contacto?.nombre || numeroContacto.length !== 10) {
        nombreEl.textContent = "Contacto no asignado";
        numeroEl.textContent = colorUsuario ? `Equipo ${colorUsuario}` : "Equipo sin color registrado";
        enlaceEl.removeAttribute("href");
        enlaceEl.setAttribute("aria-disabled", "true");
        enlaceEl.classList.add("is-disabled");
        avisoEl.textContent = "Este equipo todavía no tiene un número de WhatsApp asignado para confirmar pagos.";
        avisoEl.style.display = "block";
        return;
    }

    const nombreUsuario = obtenerNombreCompletoUsuario(currentUserData, "un integrante");
    const mensaje = `Hola ${contacto.nombre}, soy ${nombreUsuario}, del equipo ${colorUsuario}. Te envío mi comprobante de pago para confirmar.`;

    nombreEl.textContent = contacto.nombre;
    numeroEl.textContent = numeroContacto;
    enlaceEl.href = `https://wa.me/57${numeroContacto}?text=${encodeURIComponent(mensaje)}`;
    enlaceEl.removeAttribute("aria-disabled");
    enlaceEl.classList.remove("is-disabled");
    enlaceEl.setAttribute("aria-label", `Enviar comprobante de pago a ${contacto.nombre} por WhatsApp`);
    avisoEl.textContent = "";
    avisoEl.style.display = "none";
}

function abrirQrPago() {
    if(!esComprobanteSeguro(configuracionPagoLista.qr)) return notify("⚠️ No hay una imagen QR configurada");

    const modal = document.getElementById("modal-qr-pago");
    const imagen = document.getElementById("lista-pago-qr-imagen");
    if(!modal || !imagen) return;

    imagen.src = configuracionPagoLista.qr;
    modal.style.display = "flex";
}

function cerrarQrPago() {
    const modal = document.getElementById("modal-qr-pago");
    if(modal) modal.style.display = "none";
}

function obtenerUrlHttpSegura(valor) {
    const texto = String(valor ?? "").trim();
    if(!texto) return "";

    try {
        const url = new URL(texto);
        return (url.protocol === "http:" || url.protocol === "https:") ? url.href : "";
    } catch(error) {
        return "";
    }
}

function esUrlWhatsapp(valor) {
    const url = obtenerUrlHttpSegura(valor);
    if(!url) return false;

    try {
        const host = new URL(url).hostname.toLowerCase();
        return host === "wa.me" || host === "api.whatsapp.com" || host.endsWith(".whatsapp.com");
    } catch(error) {
        return false;
    }
}

function abrirWhatsappCompatibleAndroid(url) {
    const urlSegura = obtenerUrlHttpSegura(url);
    if(!urlSegura || !esUrlWhatsapp(urlSegura)) {
        notify("⚠️ No se pudo preparar el enlace de WhatsApp");
        return false;
    }

    // Los WebView Android de la APK no admiten pestañas nuevas. Navegar en la
    // misma vista permite que Android entregue el enlace a WhatsApp sin error.
    window.location.assign(urlSegura);
    return true;
}

function guardarArchivoCompatibleAndroid(nombre, tipoMime, contenidoBase64) {
    if(!ES_APLICACION_ANDROID || !window.LogisticaAndroid || typeof window.LogisticaAndroid.saveBase64File !== "function") {
        return false;
    }

    try {
        window.LogisticaAndroid.saveBase64File(String(nombre || "archivo"), String(tipoMime || "application/octet-stream"), String(contenidoBase64 || ""));
        return true;
    } catch(error) {
        console.warn("No se pudo entregar el archivo a Android", error);
        return false;
    }
}

function guardarLibroExcel(workbook, nombreArchivo) {
    if(ES_APLICACION_ANDROID && window.LogisticaAndroid && typeof window.LogisticaAndroid.saveBase64File === "function") {
        const contenido = XLSX.write(workbook, { bookType:"xlsx", type:"base64" });
        if(guardarArchivoCompatibleAndroid(nombreArchivo, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", contenido)) return;
    }
    XLSX.writeFile(workbook, nombreArchivo);
}

document.addEventListener("click", evento => {
    if(!ES_APLICACION_ANDROID) return;
    const objetivo = evento.target instanceof Element ? evento.target : null;
    const enlace = objetivo?.closest("a[href]");
    if(!enlace || !esUrlWhatsapp(enlace.href)) return;

    evento.preventDefault();
    abrirWhatsappCompatibleAndroid(enlace.href);
}, true);

function obtenerColorSeguro(valor, respaldo = "#64748b") {
    const color = String(valor ?? "").trim();
    const colorPredefinido = COLORES_EQUIPO_VISUALES[normalizarClaveColor(color)];
    if(colorPredefinido) return colorPredefinido;
    return window.CSS && window.CSS.supports("color", color) ? color : respaldo;
}

function esComprobanteSeguro(valor) {
    return /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(valor ?? ""));
}

function normalizarConfiguracionBoletasVirtuales(datos = {}) {
    const ciclo = Math.max(1, Math.floor(Number(datos.ciclo) || 1));
    const total = Math.max(0, Math.floor(Number(datos.total) || 0));
    const rondaBase = Math.max(0, Math.floor(Number(datos.ronda) || 0));
    const ronda = total === 0 ? 0 : Math.max(1, rondaBase);
    const asignadas = Math.min(total, Math.max(0, Math.floor(Number(datos.asignadas) || 0)));
    const entregasTotales = Math.max(asignadas, Math.floor(Number(datos.entregasTotales) || asignadas));
    const normalizarIds = lista => {
        const ids = [];
        const unicos = new Set();
        (Array.isArray(lista) ? lista : []).forEach(valor => {
            const id = String(valor || "").trim();
            if(!id || id.length > 180 || unicos.has(id)) return;
            unicos.add(id);
            ids.push(id);
        });
        return ids;
    };
    const catalogoIds = normalizarIds(datos.catalogoIds);
    const idsCatalogo = new Set(catalogoIds);
    const disponiblesIds = normalizarIds(datos.disponiblesIds).filter(id => idsCatalogo.has(id));
    const origenEquipos = Array.isArray(datos.equiposPermitidos)
        ? datos.equiposPermitidos
        : CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO.equiposPermitidos;
    const equiposPermitidos = [];
    const clavesEquipos = new Set();
    origenEquipos.forEach(valor => {
        const nombre = String(valor || "").trim();
        const clave = normalizarClaveColor(nombre);
        if(!nombre || !clave || clavesEquipos.has(clave)) return;
        clavesEquipos.add(clave);
        equiposPermitidos.push(clave === "todos" ? "Todos" : nombre);
    });
    if(equiposPermitidos.some(equipo => normalizarClaveColor(equipo) === "todos")) {
        equiposPermitidos.splice(0, equiposPermitidos.length, "Todos");
    }

    return {
        habilitado: datos.habilitado === true,
        ciclo,
        ronda,
        total,
        asignadas,
        entregasTotales,
        catalogoIds,
        disponiblesIds,
        indiceVersion: Math.max(0, Math.floor(Number(datos.indiceVersion) || 0)),
        equiposPermitidos
    };
}

function usuarioTieneBoletaVirtualEnCiclo(usuario = {}, configuracion = configuracionBoletasVirtuales) {
    if(!usuario || !configuracion || !usuario.boletaVirtualId) return false;
    const cicloUsuario = Math.max(0, Math.floor(Number(usuario.boletaVirtualCiclo) || 0));
    if(cicloUsuario === configuracion.ciclo) return true;

    // Compatibilidad con las boletas entregadas antes de existir el contador de ciclo.
    return configuracion.ciclo === 1
        && cicloUsuario === 0
        && Math.floor(Number(usuario.boletaVirtualRonda) || 0) > 0;
}

function indiceAleatorioSeguro(limite) {
    if(!Number.isSafeInteger(limite) || limite < 1) {
        throw crearErrorBoletaVirtual("virtual-ticket-sold-out", "No hay imágenes disponibles");
    }
    if(!globalThis.crypto?.getRandomValues) {
        throw crearErrorBoletaVirtual("virtual-ticket-random-unavailable", "Este dispositivo no permite realizar una selección aleatoria segura");
    }

    const rango = 0x100000000;
    const maximoAceptado = rango - (rango % limite);
    const valor = new Uint32Array(1);
    do globalThis.crypto.getRandomValues(valor);
    while(valor[0] >= maximoAceptado);
    return valor[0] % limite;
}

function equipoPuedeRecibirBoletaVirtual(usuario = {}, configuracion = configuracionBoletasVirtuales) {
    if(!usuario || !configuracion) return false;
    const permitidos = Array.isArray(configuracion.equiposPermitidos) ? configuracion.equiposPermitidos : ["Todos"];
    if(permitidos.some(equipo => normalizarClaveColor(equipo) === "todos")) return true;
    const equipoUsuario = normalizarClaveColor(usuario.color);
    return Boolean(equipoUsuario) && permitidos.some(equipo => normalizarClaveColor(equipo) === equipoUsuario);
}

let ultimoBotonAccion = null;
let momentoUltimoBoton = 0;

document.addEventListener("click", evento => {
    const objetivo = evento.target instanceof Element ? evento.target : null;
    const boton = objetivo ? objetivo.closest("button") : null;
    if(boton) {
        ultimoBotonAccion = boton;
        momentoUltimoBoton = Date.now();
    }
}, true);

function bloquearBotonActual(texto = "PROCESANDO...") {
    const activo = document.activeElement;
    const botonActivo = activo && activo.tagName === "BUTTON" ? activo : null;
    const botonReciente = Date.now() - momentoUltimoBoton < 1500 ? ultimoBotonAccion : null;
    const boton = botonActivo || botonReciente;

    if(!boton || boton.disabled) return () => {};

    const contenidoOriginal = boton.innerHTML;
    boton.disabled = true;
    boton.setAttribute("aria-busy", "true");
    boton.textContent = texto;

    return () => {
        if(!document.body.contains(boton)) return;
        boton.disabled = false;
        boton.removeAttribute("aria-busy");
        boton.innerHTML = contenidoOriginal;
    };
}

function esLimiteTemporalAuth(error) {
    const codigo = String(error?.code || "").toLowerCase();
    const mensaje = String(error?.message || error || "").toLowerCase();
    // Un 429 genérico también puede venir de Firestore. Solo clasificar como límite
    // de Authentication los códigos y mensajes propios del proveedor Auth.
    return codigo === "auth/too-many-requests"
        || codigo === "auth/too_many_attempts_try_later"
        || /too_many_attempts_try_later|auth\/too-many-requests/.test(mensaje);
}

function esLimiteFirestore(error) {
    const codigo = String(error?.code || "").toLowerCase();
    const mensaje = String(error?.message || error || "").toLowerCase();
    const estado = Number(error?.status ?? error?.customData?.httpStatus ?? error?.customData?.status);
    return codigo.includes("resource-exhausted")
        || codigo === "8"
        || estado === 429
        || /resource_exhausted|quota exceeded|quota.*exceeded|http\s*429|status\s*429/.test(mensaje);
}

function obtenerMensajeError(error) {
    const codigo = String(error?.code || "").toLowerCase();
    const mensaje = String(error?.message || "").toLowerCase();

    if(esLimiteTemporalAuth(error)) return "Firebase limitó temporalmente las solicitudes desde esta conexión. Espera antes de volver a intentarlo.";
    if(codigo.includes("resource-exhausted")) return "Firestore alcanzó un límite de recursos. El administrador debe revisar Firestore → Uso.";
    if(codigo.includes("permission-denied")) return "No tienes permisos para realizar esta acción.";
    if(codigo.includes("unavailable") || codigo.includes("network-request-failed")) return "No hay conexión con Firebase. Revisa tu internet.";
    if(codigo.includes("unauthenticated") || codigo.includes("user-token-expired") || codigo.includes("id-token-expired")) return "Tu sesión venció. Cierra sesión e ingresa nuevamente.";
    if(codigo.includes("wrong-password") || codigo.includes("user-not-found") || codigo.includes("invalid-credential") || codigo.includes("invalid-login-credentials") || /invalid_login_credentials|invalid_password|email_not_found/.test(mensaje)) return "Correo o contraseña incorrectos.";
    if(/api_key_invalid|api key not valid/.test(mensaje)) return "Firebase rechazó la configuración del sitio. Avisa al administrador (clave de API).";
    if(/requests from referer.*blocked|referer.*blocked|referer.*not allowed/.test(mensaje)) return "Firebase bloqueó el dominio de esta página. Avisa al administrador para revisar la restricción de la clave de API.";
    if(codigo.includes("invalid-email")) return "El correo electrónico no es válido.";
    if(codigo.includes("email-already-in-use")) return "Este correo ya está registrado.";
    if(codigo.includes("weak-password")) return "La contraseña debe tener al menos 6 caracteres.";
    if(codigo.includes("too-many-requests")) return "Demasiados intentos. Espera unos minutos antes de volver a intentar.";

    if(codigo.includes("password-does-not-meet-requirements")) return "Esta contraseña no cumple los requisitos de tu cuenta. Prueba con una más larga que combine mayúsculas, minúsculas, números y un símbolo.";
    if(codigo.includes("user-disabled")) return "Esta cuenta está deshabilitada. Contacta al administrador.";
    if(codigo.includes("operation-not-allowed") || codigo.includes("unauthorized-domain")) return "El acceso por correo no está habilitado en este sitio. Avisa al administrador.";
    if(codigo === "auth/invalid-api-key" || codigo === "auth/app-not-authorized" || codigo === "auth/requests-from-referer-null-are-blocked")
        return "El acceso de este sitio no está autorizado en Firebase. Avisa al administrador (" + codigo + ").";
    if(codigo.startsWith("auth/")) return "Firebase no pudo completar el acceso (" + codigo + "). Si se repite, comparte este código con el administrador.";
    return String(error?.message || "Ocurrió un error inesperado en el servidor.");
}

function manejarError(error, contexto = "No se pudo completar la acción") {
    console.error(contexto, error);
    notify(`❌ ${contexto}: ${obtenerMensajeError(error)}`);
}

function mostrarEstadoLista(id, mensaje, tipo = "carga", columnas = 1) {
    const contenedor = document.getElementById(id);
    if(!contenedor) return;

    const color = tipo === "error" ? "#ef4444" : "#94a3b8";
    contenedor.replaceChildren();

    if(contenedor.tagName === "TBODY") {
        const fila = document.createElement("tr");
        const celda = document.createElement("td");
        celda.colSpan = columnas;
        celda.textContent = mensaje;
        celda.style.cssText = `text-align:center; color:${color}; padding:20px;`;
        fila.appendChild(celda);
        contenedor.appendChild(fila);
        return;
    }

    const texto = document.createElement("p");
    texto.textContent = mensaje;
    texto.style.cssText = `text-align:center; font-size:0.65rem; color:${color}; padding:10px;`;
    contenedor.appendChild(texto);
}

// Variables de Estado (Manejo en Memoria RAM Local)
let currentUserData = null;
let allUsers = [];
let allBoletas = [];
let allComunicados = [];
const metricasComunicados = new Map();
const unsubscribeMetricasComunicados = new Map();
const comunicadosVistosSesion = new Set();
const respuestasEventosEnCurso = new Set();
let observerComunicados = null;
let temporizadorDisponibilidadEventos = null;
let errorMetricasComunicadosNotificado = false;
let comunicadoGuardando = false;
let configuracionPagoLista = normalizarConfiguracionPagosLista();
let qrPagoPendiente = "";
let configuracionBoletasVirtuales = normalizarConfiguracionBoletasVirtuales(CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO);
let catalogoBoletasVirtuales = [];
let boletaVirtualActual = null;
let sincronizacionCatalogoVirtualEnCurso = null;
let eliminacionCatalogoVirtualEnCurso = false;
let galeriaPublica = [];
let cargaGaleriaPublicaEnCurso = null;
let categoriaGaleriaPublicaActiva = "todos";
let configuracionPaginaPublica = normalizarConfiguracionPaginaPublica();
let configuracionPaginaPublicaCargada = false;
let cargaConfiguracionPaginaPublicaEnCurso = null;
let equipoVerde = normalizarEquipoVerde();
let mediosEquipoVerde = {};
let carruselEquipoVerdeIndice = 0;
let equipoVerdeCargado = false;
let cargaEquipoVerdeEnCurso = null;
let muestrasEquipoVerde = [];
let muestrasEquipoVerdeCargadas = false;
let cargaMuestrasEquipoVerdeEnCurso = null;
let muestraEquipoVerdeIndice = 0;
let muestraEquipoVerdeEnEdicionId = "";
let asesorPaginaPublicaSeleccionado = "";
let asesorPaginaPublicaEnEdicion = -1;
let ventaEnCurso = false;
let consultaCompradorEnCurso = false;
let resultadoSorteoActual = { publicado: false, numero: "", premio: "" };
let categoriaEventoPublicoEnEdicion = "";
let categoriasPaginaPublicaPendientes = false;
let servicioPaginaPublicaEnEdicion = -1;
let publicacionGaleriaEnEdicionId = "";

let listadoCodigos = [];
const equiposGuardadosIniciales = cargarEquiposGuardados();
let listadoEquipos = equiposGuardadosIniciales.lista;
let coloresEquipos = normalizarPaletaEquipos(equiposGuardadosIniciales.paleta, listadoEquipos);
let sesionIniciada = false;
let listenersActivos = false;
let registroEnCurso = false;
let ultimoIngresoActualizadoEmail = "";
let ultimoUidIdentidadEventos = "";
let emailsPorUidEventos = new Map();
let errorIdentidadesEventosNotificado = false;

let timerBusquedaPersonal;
let filtroCodigoGlobal = "Todos";

let unsubscribeEquipos = null;
let unsubscribeSeguridad = null;
let unsubscribeUsuarioActual = null;
let unsubscribeUsuarios = null;
let unsubscribeBoletas = null;
let unsubscribeComunicados = null;
let unsubscribeIdentidadesEventos = null;
let unsubscribeAnuncioFlotante = null;
let unsubscribeConfiguracionPagos = null;
let unsubscribeConfiguracionBoletasVirtuales = null;
let unsubscribeCatalogoBoletasVirtuales = null;
let unsubscribePagosPendientes = null;
let listenerHistorialPagos = null;
let comprobantesTemp = {};
let alcanceDatosActivo = null;
let frameRenderBoletas = null;
let frameRenderUsuarios = null;

function programarRenderBoletas() {
    if(frameRenderBoletas !== null) return;
    frameRenderBoletas = requestAnimationFrame(() => {
        frameRenderBoletas = null;
        renderBoletas();
    });
}

function programarRenderUsuarios() {
    if(frameRenderUsuarios !== null) return;
    frameRenderUsuarios = requestAnimationFrame(() => {
        frameRenderUsuarios = null;
        renderUsuarios();
    });
}

function normalizarEmailCuenta(valor = "") {
    return String(valor || "").trim().toLowerCase();
}

function normalizarRangoUsuario(valor = "") {
    const clave = String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

    if(clave === "administrador") return "Administrador";
    if(clave === "coordinador general") return "Coordinador General";
    if(clave === "coordinador") return "Coordinador";
    return "Recreador";
}

function obtenerRangoActual() {
    const email = normalizarEmailCuenta(auth.currentUser?.email);
    if(email && email === normalizarEmailCuenta(ADMIN_EMAIL)) return "Administrador";
    return normalizarRangoUsuario(currentUserData?.rango);
}

function esAdministradorActual() {
    return obtenerRangoActual() === "Administrador";
}

function puedeVerPaginaEquipoVerde() {
    return Boolean(auth.currentUser && currentUserData
        && currentUserData.email === auth.currentUser.email && normalizarClaveColor(currentUserData.color) === "verde");
}

function actualizarAccesosEquipoVerde() {
    const permitido = puedeVerPaginaEquipoVerde();
    const accesos = document.getElementById("team-quick-links");
    if(accesos) accesos.hidden = !permitido;
    document.body.classList.toggle("team-links-visible", permitido);
}

function puedeGestionarPagosActual() {
    const rango = obtenerRangoActual();
    return rango === "Administrador" || rango === "Coordinador General";
}

function puedeEnviarAvisosWhatsapp() {
    const rango = obtenerRangoActual();
    return rango === "Administrador"
        || rango === "Coordinador General"
        || rango === "Coordinador";
}

function detenerEscuchadoresDatos() {
    if(unsubscribeUsuarios) unsubscribeUsuarios();
    if(unsubscribeBoletas) unsubscribeBoletas();
    if(unsubscribeComunicados) unsubscribeComunicados();
    if(unsubscribeIdentidadesEventos) unsubscribeIdentidadesEventos();
    detenerMetricasComunicados();

    unsubscribeUsuarios = null;
    unsubscribeBoletas = null;
    unsubscribeComunicados = null;
    unsubscribeIdentidadesEventos = null;
    emailsPorUidEventos = new Map();
    errorIdentidadesEventosNotificado = false;
    alcanceDatosActivo = null;
    listenersActivos = false;

    if(frameRenderBoletas !== null) cancelAnimationFrame(frameRenderBoletas);
    if(frameRenderUsuarios !== null) cancelAnimationFrame(frameRenderUsuarios);
    frameRenderBoletas = null;
    frameRenderUsuarios = null;

    allUsers = [];
    allBoletas = [];
    allComunicados = [];
}

function detenerEscuchadorHistorialPagos() {
    if(listenerHistorialPagos) listenerHistorialPagos();
    listenerHistorialPagos = null;

    const historial = document.getElementById('admin-pagos-historial-wrapper');
    if(historial) historial.style.display = 'none';
}

function detenerEscuchadoresPagosAdministracion() {
    if(unsubscribePagosPendientes) unsubscribePagosPendientes();
    unsubscribePagosPendientes = null;
    detenerEscuchadorHistorialPagos();
    comprobantesTemp = {};
}

function detenerEscuchadoresPrivados(conservarPerfil = false) {
    if(unsubscribeSeguridad) unsubscribeSeguridad();
    if(!conservarPerfil && unsubscribeUsuarioActual) unsubscribeUsuarioActual();
    if(unsubscribeAnuncioFlotante) unsubscribeAnuncioFlotante();
    if(unsubscribeConfiguracionPagos) unsubscribeConfiguracionPagos();
    if(unsubscribeConfiguracionBoletasVirtuales) unsubscribeConfiguracionBoletasVirtuales();

    detenerAvisoImagen();
    detenerCicloAnunciosFlotantes();
    detenerCatalogoBoletasVirtuales();

    detenerEscuchadoresPagosAdministracion();

    detenerEscuchadoresDatos();

    unsubscribeSeguridad = null;
    if(!conservarPerfil) unsubscribeUsuarioActual = null;
    listadoCodigos = [];
    filtroCodigoGlobal = "Todos";
    unsubscribeAnuncioFlotante = null;
    unsubscribeConfiguracionPagos = null;
    unsubscribeConfiguracionBoletasVirtuales = null;
    configuracionBoletasVirtuales = normalizarConfiguracionBoletasVirtuales(CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO);
    boletaVirtualActual = null;
    actualizarPanelBoletaVirtualUsuario();
    ultimoIngresoActualizadoEmail = "";
    ultimoUidIdentidadEventos = "";
}

const IDS_PANTALLAS_ACCESO = { login: "auth-login", reg: "auth-register", reset: "auth-reset", perfil: "auth-account" };
let pantallaAcceso = "login";
let estadoPerfil = "espera";
let generacionPerfil = 0;
let temporizadorPerfil = null;
let detalleAlta = "";
let correoDelAlta = "";
let ultimoUidAcceso = null;

function avisoAcceso(texto = "", tipo = "") {
    const aviso = document.getElementById("auth-feedback");
    aviso.textContent = texto;
    aviso.dataset.tipo = tipo;
}

function alternarClave(boton, mostrar) {
    const campo = document.getElementById(boton.getAttribute("aria-controls"));
    const visible = mostrar === undefined ? campo.type === "password" : mostrar;
    campo.type = visible ? "text" : "password";
    boton.textContent = visible ? "Ocultar" : "Mostrar";
    boton.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña");
    boton.setAttribute("aria-pressed", String(visible));
}

function toggleAuth(vista, enfocar = false) {
    const reparando = vista === "reg" && Boolean(auth.currentUser) && estadoPerfil === "falta";
    const correoAnterior = document.getElementById(pantallaAcceso === "reg" ? "reg-email" : pantallaAcceso === "reset" ? "reset-email" : "login-email").value.trim();
    if(vista !== pantallaAcceso) {
        if(pantallaAcceso === "login") document.getElementById("login-pass").value = "";
        if(pantallaAcceso === "reg") document.getElementById("reg-pass").value = "";
    }
    pantallaAcceso = vista;
    for(const [clave, id] of Object.entries(IDS_PANTALLAS_ACCESO)) {
        document.getElementById(id).style.display = clave === vista ? "flex" : "none";
    }
    document.getElementById("reg-credenciales").hidden = reparando;
    document.getElementById("reg-email").disabled = reparando;
    document.getElementById("reg-pass").disabled = reparando;
    document.getElementById("reg-volver").hidden = reparando;
    document.getElementById("reg-salir").hidden = !reparando;
    document.getElementById("auth-user-back").hidden = reparando || vista === "perfil";
    document.getElementById("reg-titulo").textContent = reparando ? "Completa tu registro" : "Crea tu cuenta";
    document.getElementById("reg-explica").textContent = reparando
        ? "Tu sesión está abierta con " + auth.currentUser.email + ". Confirma estos datos para terminar."
        : "Necesitas el código de invitación que te dio tu coordinador.";
    document.getElementById("auth-register-submit").textContent = reparando ? "Guardar mi perfil" : "Crear cuenta";
    document.querySelectorAll(".auth-eye").forEach(boton => alternarClave(boton, false));
    avisoAcceso();
    if(enfocar) {
        const destino = vista === "reset" ? "reset-email" : vista === "login" ? "login-email" : "reg-nombre";
        if(vista === "reset" && correoAnterior) document.getElementById(destino).value = correoAnterior;
        if(vista === "login" && correoAnterior) document.getElementById(destino).value = correoAnterior;
        if(vista === "reg" && !document.getElementById("reg-email").value) document.getElementById("reg-email").value = correoAnterior;
        document.getElementById(destino)?.focus();
    }
}

function bloquearEnvioAcceso(id, texto) {
    const boton = document.getElementById(id);
    if(boton.disabled) return null;
    const original = boton.textContent;
    boton.disabled = true;
    boton.textContent = texto;
    boton.form.setAttribute("aria-busy", "true");
    return () => {
        boton.disabled = false;
        boton.textContent = original;
        boton.form.removeAttribute("aria-busy");
    };
}

function esperarAcceso(promesa, ms = 18000) {
    // Un plazo termina la espera visual; no implica que Firebase haya cancelado la operación.
    let timer;
    return Promise.race([promesa, new Promise((_, rechazar) => {
        timer = setTimeout(() => rechazar(Object.assign(new Error("Tiempo de espera agotado"), {code:"acceso/espera"})), ms);
    })]).finally(() => clearTimeout(timer));
}

function esErrorRedAcceso(err) {
    return /network-request-failed|unavailable|deadline-exceeded|acceso\/espera/.test(err?.code || "") || navigator.onLine === false;
}

function rutaAbiertaAlPublico() {
    return /^#(web|pagina|comprador)$/i.test(location.hash);
}

function mostrarPuertaPerfil() {
    if(!auth.currentUser || currentUserData || rutaAbiertaAlPublico()) return;
    const base = document.getElementById("view-auth");
    base.style.display = "block";
    base.classList.remove("public-site-open");
    base.closest(".main-wrapper")?.classList.remove("team-page-open");
    document.getElementById("view-home").style.display = "none";
    for(const id of ["auth-access-choice", "auth-buyer-access", "auth-public-access", "auth-team-access"]) {
        document.getElementById(id).style.display = "none";
    }
    document.getElementById("auth-user-access").style.display = "block";
    if(estadoPerfil === "falta") {
        toggleAuth("reg");
        if(detalleAlta) avisoAcceso(detalleAlta, "error");
        return;
    }
    toggleAuth("perfil");
    const espera = estadoPerfil === "espera";
    document.getElementById("estado-perfil-titulo").textContent = espera ? "Abriendo tu cuenta" : "No se pudo verificar tu perfil";
    document.getElementById("estado-perfil-texto").textContent = espera ? "Estamos comprobando tu registro."
        : estadoPerfil === "cuota" ? "Tu sesión está abierta. Firestore alcanzó un límite de recursos; avisa al administrador y reintenta más tarde."
        : estadoPerfil === "permiso" ? "Tu sesión está abierta, pero Firebase rechazó la lectura del perfil (permission-denied). Avisa al administrador."
        : estadoPerfil === "interfaz" ? "Tu sesión está abierta, pero la página no pudo mostrar el perfil. Recarga la página y avisa al administrador si se repite."
        : "Comprueba tu conexión y reintenta con la misma cuenta.";
    document.getElementById("estado-perfil-reintentar").hidden = espera;
}

function iniciarCargaPerfil() {
    if(!auth.currentUser) return;
    estadoPerfil = "espera";
    mostrarPuertaPerfil();
    loadUser();
}

function reintentarPerfil() {
    if(!registroEnCurso && auth.currentUser) iniciarCargaPerfil();
}

function limpiarCredencialesAcceso() {
    document.getElementById("reg-pass").value = "";
    document.getElementById("login-pass").value = "";
    document.querySelectorAll(".auth-eye").forEach(boton => alternarClave(boton, false));
}

auth.onAuthStateChanged(user => {
    if((auth.currentUser?.uid ?? null) !== (user?.uid ?? null)) return;
    const cambiaCuenta = ultimoUidAcceso !== (user?.uid ?? null);
    if(cambiaCuenta || !user) {
        ++generacionPerfil;
        clearTimeout(temporizadorPerfil);
        detenerEscuchadoresPrivados();
        currentUserData = null;
        sesionIniciada = false;
        estadoPerfil = "espera";
        actualizarAccesosEquipoVerde();
    }
    if(cambiaCuenta && !(registroEnCurso && user?.email && normalizarEmailCuenta(user.email) === correoDelAlta)) {
        detalleAlta = "";
        limpiarCredencialesAcceso();
        document.getElementById("auth-register").reset();
    }
    ultimoUidAcceso = user?.uid ?? null;
    if(user) {
        // El alta inicia sesión antes de la escritura. El finally retoma la verificación incluso si hubo error.
        if(registroEnCurso && normalizarEmailCuenta(user.email) === correoDelAlta) return;
        if(rutaAbiertaAlPublico()) aplicarRutaAccesoDesdeEnlace();
        iniciarCargaPerfil();
    } else {
        document.getElementById("view-home").style.display = "none";
        document.getElementById("view-auth").style.display = "block";
        if(cambiaCuenta) toggleAuth("login");
        aplicarRutaAccesoDesdeEnlace();
        listenEquipos();
    }
});

function aplicarDocumentoEquipos(doc) {
    const datos = doc.exists ? doc.data() : {};
    // Usar los valores autorizados por la configuración. Una lista vacía solo conserva Rojo.
    const lista = datos.lista === undefined ? EQUIPOS_POR_DEFECTO
        : Array.isArray(datos.lista) ? datos.lista : typeof datos.lista === "string" ? [datos.lista] : [];
    const validos = lista.filter(equipo => typeof equipo === "string" && equipo === equipo.trim() && equipo.length >= 3 && equipo.length <= 30);
    listadoEquipos = normalizarListaEquiposActivos(validos.length ? validos : ["Rojo"]);
    coloresEquipos = normalizarPaletaEquipos(datos.paleta || datos.colores, listadoEquipos);
    guardarEquiposLocalmente(listadoEquipos, coloresEquipos);
    actualizarDesplegablesEquipos();
    return listadoEquipos;
}

function listenEquipos() {
    if(unsubscribeEquipos) return;
    actualizarDesplegablesEquipos();
    unsubscribeEquipos = db.collection("configuracion").doc("equipos").onSnapshot(doc => {
        if(!doc.exists && doc.metadata.fromCache) return;
        aplicarDocumentoEquipos(doc);
    }, error => {
        unsubscribeEquipos = null;
        // Al enviar el registro se verifican los equipos en el servidor. Nunca se da de alta con la caché.
        console.warn("No se pudieron actualizar los equipos", error.code);
    });
}

function normalizarNombreEquipo(valor) {
    const nombre = String(valor || "").replace(/\s+/g, " ").trim();
    if(!nombre) return "";
    return nombre.charAt(0).toLocaleUpperCase("es-CO") + nombre.slice(1);
}

function validarNombreEquipo(valor, equipoOriginal = "") {
    const nombre = normalizarNombreEquipo(valor);
    const clave = normalizarClaveColor(nombre);
    const claveOriginal = normalizarClaveColor(equipoOriginal);

    if(nombre.length < 3 || nombre.length > 30) {
        notify("⚠️ El nombre del equipo debe tener entre 3 y 30 caracteres");
        return "";
    }
    if(clave === "todos") {
        notify('⚠️ "Todos" está reservado para los filtros');
        return "";
    }
    if(listadoEquipos.some(equipo => {
        const claveEquipo = normalizarClaveColor(equipo);
        return claveEquipo === clave && claveEquipo !== claveOriginal;
    })) {
        notify("⚠️ Ya existe un equipo con ese nombre");
        return "";
    }

    return nombre;
}

function obtenerContactosConClaveActualizada(contactosOriginales, equipoOriginal, equipoNuevo = "") {
    const claveOriginal = normalizarClaveColor(equipoOriginal);
    const claveNueva = normalizarClaveColor(equipoNuevo);
    const contactos = {};
    let contactoAnterior = null;

    Object.entries(contactosOriginales || {}).forEach(([clave, contacto]) => {
        if(normalizarClaveColor(clave) === claveOriginal) contactoAnterior = contacto;
        else contactos[normalizarClaveColor(clave)] = contacto;
    });

    if(claveNueva && contactoAnterior) contactos[claveNueva] = contactoAnterior;
    return contactos;
}

async function ejecutarOperacionesEquiposEnLotes(operaciones) {
    for(let inicio = 0; inicio < operaciones.length; inicio += 400) {
        const batch = db.batch();
        operaciones.slice(inicio, inicio + 400).forEach(operacion => {
            if(operacion.tipo === "update") batch.update(operacion.referencia, operacion.datos);
            else batch.set(operacion.referencia, operacion.datos, { merge: operacion.merge !== false });
        });
        await batch.commit();
    }
}

function sugerirColorNuevoEquipo() {
    const nombre = document.getElementById("admin-team-new-name");
    const selector = document.getElementById("admin-team-new-color");
    if(!nombre || !selector || selector.dataset.personalizado === "true") return;
    selector.value = obtenerColorPredeterminadoEquipo(nombre.value);
}

function marcarColorNuevoEquipoPersonalizado() {
    const selector = document.getElementById("admin-team-new-color");
    if(selector) selector.dataset.personalizado = "true";
}

function reiniciarFormularioNuevoEquipo() {
    const nombre = document.getElementById("admin-team-new-name");
    const selector = document.getElementById("admin-team-new-color");
    if(nombre) nombre.value = "";
    if(selector) {
        selector.value = COLOR_EQUIPO_RESPALDO;
        delete selector.dataset.personalizado;
    }
}

function renderAdministradorEquipos() {
    const contenedor = document.getElementById("admin-team-editor-list");
    if(!contenedor) return;

    contenedor.replaceChildren();
    if(!esAdministradorActual()) return;

    if(!listadoEquipos.length) {
        const vacio = document.createElement("p");
        vacio.className = "admin-team-list-empty";
        vacio.textContent = "No hay equipos configurados.";
        contenedor.appendChild(vacio);
        return;
    }

    listadoEquipos.forEach(equipo => {
        const fila = document.createElement("div");
        fila.className = "admin-team-editor-row";

        const selectorColor = document.createElement("input");
        selectorColor.type = "color";
        selectorColor.className = "admin-team-color-picker";
        selectorColor.value = obtenerColorVisualEquipo(equipo);
        selectorColor.setAttribute("aria-label", `Color visual del equipo ${equipo}`);
        selectorColor.title = `Cambiar el color del círculo de ${equipo}`;

        const input = document.createElement("input");
        input.type = "text";
        input.maxLength = 30;
        input.value = equipo;
        input.setAttribute("aria-label", `Nombre del equipo ${equipo}`);

        const acciones = document.createElement("div");
        acciones.className = "admin-team-row-actions";

        const guardar = document.createElement("button");
        guardar.type = "button";
        guardar.className = "btn-mini admin-team-save-button";
        guardar.innerHTML = '<i class="fa-solid fa-floppy-disk"></i><span>Guardar</span>';
        guardar.setAttribute("aria-label", `Guardar cambios del equipo ${equipo}`);
        guardar.addEventListener("click", () => renombrarEquipo(equipo, input.value, selectorColor.value));

        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "btn-mini btn-delete admin-team-delete-button";
        eliminar.innerHTML = '<i class="fa-solid fa-trash-can"></i><span>Eliminar</span>';
        eliminar.setAttribute("aria-label", `Eliminar el equipo ${equipo}`);
        eliminar.disabled = listadoEquipos.length <= 1;
        if(eliminar.disabled) eliminar.title = "Debe existir al menos un equipo";
        eliminar.addEventListener("click", () => eliminarEquipo(equipo));

        input.addEventListener("keydown", evento => {
            if(evento.key !== "Enter") return;
            evento.preventDefault();
            guardar.click();
        });

        acciones.append(guardar, eliminar);
        fila.append(selectorColor, input, acciones);
        contenedor.appendChild(fila);
    });
}

async function agregarEquipo(evento) {
    evento?.preventDefault();
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede gestionar los equipos");

    const input = document.getElementById("admin-team-new-name");
    const selectorColor = document.getElementById("admin-team-new-color");
    const nombre = validarNombreEquipo(input?.value || "");
    if(!nombre) return;
    const color = normalizarColorHex(selectorColor?.value, obtenerColorPredeterminadoEquipo(nombre));
    const listaActualizada = [...listadoEquipos, nombre];
    const coloresActualizados = { ...coloresEquipos, [normalizarClaveColor(nombre)]: color };

    const liberarBoton = bloquearBotonActual("AGREGANDO...");
    try {
        await db.collection("configuracion").doc("equipos").set({
            lista: listaActualizada,
            paleta: crearPaletaEquipos(listaActualizada, coloresActualizados),
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });
        reiniciarFormularioNuevoEquipo();
        notify(`✅ Equipo ${nombre} agregado`);
    } catch(error) {
        manejarError(error, "No se pudo agregar el equipo");
    } finally {
        liberarBoton();
    }
}

async function renombrarEquipo(equipoOriginal, valorNuevo, valorColor) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede gestionar los equipos");

    const claveOriginal = normalizarClaveColor(equipoOriginal);
    const indice = listadoEquipos.findIndex(equipo => normalizarClaveColor(equipo) === claveOriginal);
    if(indice < 0) return notify("⚠️ Ese equipo ya no está disponible");

    const nombreNuevo = validarNombreEquipo(valorNuevo, equipoOriginal);
    if(!nombreNuevo) return;
    const colorAnterior = obtenerColorVisualEquipo(equipoOriginal);
    const colorNuevo = normalizarColorHex(valorColor, colorAnterior);
    const cambioNombre = nombreNuevo !== listadoEquipos[indice];
    const cambioColor = colorNuevo !== colorAnterior;
    if(!cambioNombre && !cambioColor) return notify("ℹ️ El nombre y el color del equipo no cambiaron");

    const confirmacion = cambioNombre
        ? `¿Cambiar el equipo "${listadoEquipos[indice]}" por "${nombreNuevo}"? También se actualizarán sus registros asociados y el color de su círculo.`
        : `¿Cambiar el color del círculo del equipo "${equipoOriginal}"?`;
    if(!confirm(confirmacion)) return;

    const liberarBoton = bloquearBotonActual("GUARDANDO...");
    try {
        const listaActualizada = [...listadoEquipos];
        listaActualizada[indice] = nombreNuevo;
        const coloresActualizados = { ...coloresEquipos };
        delete coloresActualizados[claveOriginal];
        coloresActualizados[normalizarClaveColor(nombreNuevo)] = colorNuevo;

        if(!cambioNombre) {
            await db.collection("configuracion").doc("equipos").set({
                lista: listaActualizada,
                paleta: crearPaletaEquipos(listaActualizada, coloresActualizados),
                actualizado: fechaServidor(),
                actualizadoPor: auth.currentUser.email
            }, { merge: true });
            notify(`✅ Color del equipo ${equipoOriginal} actualizado`);
            return;
        }

        const [usuariosSnapshot, boletasSnapshot, solicitudesSnapshot, comunicadosSnapshot, pagosSnapshot] = await Promise.all([
            db.collection("usuarios").get(),
            db.collection("boletas").get(),
            db.collection("solicitudes_pago").get(),
            db.collection("comunicados").get(),
            db.collection("configuracion").doc("pagos_lista").get()
        ]);

        const usuariosAfectados = usuariosSnapshot.docs.filter(documento => normalizarClaveColor(documento.data().color) === claveOriginal);
        const idsUsuarios = new Set(usuariosAfectados.map(documento => documento.id));
        const boletasAfectadas = boletasSnapshot.docs.filter(documento => {
            const datos = documento.data();
            return idsUsuarios.has(datos.vendedor) || normalizarClaveColor(datos.equipo) === claveOriginal;
        });
        const operaciones = [];

        usuariosAfectados.forEach(documento => {
            operaciones.push({ tipo: "update", referencia: documento.ref, datos: { color: nombreNuevo } });
        });

        solicitudesSnapshot.docs.forEach(documento => {
            if(normalizarClaveColor(documento.data().equipo) === claveOriginal) {
                operaciones.push({ tipo: "update", referencia: documento.ref, datos: { equipo: nombreNuevo } });
            }
        });

        comunicadosSnapshot.docs.forEach(documento => {
            const destinatarios = Array.isArray(documento.data().destinatarios) ? documento.data().destinatarios : [];
            let cambio = false;
            const actualizados = destinatarios.map(destinatario => {
                if(normalizarClaveColor(destinatario) !== claveOriginal) return destinatario;
                cambio = true;
                return nombreNuevo;
            });
            if(cambio) operaciones.push({ tipo: "update", referencia: documento.ref, datos: { destinatarios: actualizados } });
        });

        for(const documento of boletasAfectadas) {
            const datos = documento.data();
            if(Object.prototype.hasOwnProperty.call(datos, "equipo")) {
                operaciones.push({ tipo: "update", referencia: documento.ref, datos: { equipo: nombreNuevo } });
            }

            const datosConsulta = crearDatosConsultaBoleta({ ...datos, equipo: nombreNuevo }, documento.id);
            if(!datosConsulta) continue;
            const referenciaConsulta = await obtenerReferenciaConsultaBoleta(datosConsulta.n, datosConsulta.whatsapp);
            operaciones.push({ tipo: "set", referencia: referenciaConsulta, datos: datosConsulta, merge: false });
        }

        const contactosBase = normalizarConfiguracionPagosLista(pagosSnapshot.exists ? pagosSnapshot.data() : {}).contactos;
        const contactosActualizados = obtenerContactosConClaveActualizada(contactosBase, equipoOriginal, nombreNuevo);

        operaciones.push(
            {
                tipo: "set",
                referencia: db.collection("configuracion").doc("pagos_lista"),
                datos: { contactos: contactosActualizados, actualizado: fechaServidor(), actualizadoPor: auth.currentUser.email }
            },
            {
                tipo: "set",
                referencia: db.collection("configuracion").doc("contactos_ayuda"),
                datos: { contactos: contactosActualizados, actualizado: fechaServidor(), actualizadoPor: auth.currentUser.email }
            },
            {
                tipo: "set",
                referencia: db.collection("configuracion").doc("equipos"),
                datos: {
                    lista: listaActualizada,
                    paleta: crearPaletaEquipos(listaActualizada, coloresActualizados),
                    actualizado: fechaServidor(),
                    actualizadoPor: auth.currentUser.email
                }
            }
        );

        await ejecutarOperacionesEquiposEnLotes(operaciones);
        notify(`✅ Equipo actualizado: ${equipoOriginal} → ${nombreNuevo}`);
    } catch(error) {
        manejarError(error, "No se pudo editar el equipo");
    } finally {
        liberarBoton();
    }
}

async function eliminarEquipo(equipo) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede gestionar los equipos");
    if(listadoEquipos.length <= 1) return notify("⚠️ Debe existir al menos un equipo");

    const clave = normalizarClaveColor(equipo);
    if(!listadoEquipos.some(actual => normalizarClaveColor(actual) === clave)) {
        return notify("⚠️ Ese equipo ya no está disponible");
    }
    if(!confirm(`¿Eliminar el equipo "${equipo}"?`)) return;

    const liberarBoton = bloquearBotonActual("REVISANDO...");
    try {
        const [usuariosSnapshot, boletasSnapshot, pagosSnapshot] = await Promise.all([
            db.collection("usuarios").get(),
            db.collection("boletas").get(),
            db.collection("configuracion").doc("pagos_lista").get()
        ]);
        const usuariosAsignados = usuariosSnapshot.docs.filter(documento => normalizarClaveColor(documento.data().color) === clave);
        const idsUsuarios = new Set(usuariosAsignados.map(documento => documento.id));
        const boletasAsignadas = boletasSnapshot.docs.filter(documento => {
            const datos = documento.data();
            return idsUsuarios.has(datos.vendedor) || normalizarClaveColor(datos.equipo) === clave;
        });

        if(usuariosAsignados.length || boletasAsignadas.length) {
            notify(`⚠️ No se puede eliminar: tiene ${usuariosAsignados.length} usuario(s) y ${boletasAsignadas.length} boleta(s) asociadas. Reasigna primero el personal.`);
            return;
        }

        const listaActualizada = listadoEquipos.filter(actual => normalizarClaveColor(actual) !== clave);
        const coloresActualizados = { ...coloresEquipos };
        delete coloresActualizados[clave];
        const contactosBase = normalizarConfiguracionPagosLista(pagosSnapshot.exists ? pagosSnapshot.data() : {}).contactos;
        const contactosActualizados = obtenerContactosConClaveActualizada(contactosBase, equipo);
        const batch = db.batch();
        batch.set(db.collection("configuracion").doc("equipos"), {
            lista: listaActualizada,
            paleta: crearPaletaEquipos(listaActualizada, coloresActualizados),
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });
        batch.set(db.collection("configuracion").doc("pagos_lista"), {
            contactos: contactosActualizados,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });
        batch.set(db.collection("configuracion").doc("contactos_ayuda"), {
            contactos: contactosActualizados,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });
        await batch.commit();
        notify(`🗑️ Equipo ${equipo} eliminado`);
    } catch(error) {
        manejarError(error, "No se pudo eliminar el equipo");
    } finally {
        liberarBoton();
    }
}

function referenciaConfiguracionBoletasVirtuales() {
    return db.collection("configuracion").doc("boletas_virtuales");
}

function crearErrorBoletaVirtual(codigo, mensaje) {
    const error = new Error(mensaje);
    error.code = codigo;
    return error;
}

function sincronizarSelectorEquiposBoletaVirtual(cambioTodos = false) {
    const contenedor = document.getElementById("admin-virtual-ticket-team-selector");
    if(!contenedor) return;
    const todos = contenedor.querySelector('input[data-equipo-virtual="Todos"]');
    const individuales = Array.from(contenedor.querySelectorAll('input[data-equipo-virtual]:not([data-equipo-virtual="Todos"])'));

    if(cambioTodos && todos) {
        individuales.forEach(input => {
            input.checked = todos.checked;
        });
        return;
    }
    if(todos) todos.checked = individuales.length > 0 && individuales.every(input => input.checked);
}

function renderSelectorEquiposBoletasVirtuales() {
    const contenedor = document.getElementById("admin-virtual-ticket-team-selector");
    if(!contenedor || !esAdministradorActual()) return;
    contenedor.replaceChildren();

    const permitidos = configuracionBoletasVirtuales.equiposPermitidos;
    const todosSeleccionados = permitidos.some(equipo => normalizarClaveColor(equipo) === "todos");
    const clavesPermitidas = new Set(permitidos.map(normalizarClaveColor));
    const opciones = ["Todos", ...listadoEquipos];

    opciones.forEach((equipo, indice) => {
        const etiqueta = document.createElement("label");
        etiqueta.className = `admin-virtual-ticket-team-option${indice === 0 ? " is-all" : ""}`;
        const input = document.createElement("input");
        input.type = "checkbox";
        input.dataset.equipoVirtual = equipo;
        input.checked = todosSeleccionados || clavesPermitidas.has(normalizarClaveColor(equipo));
        input.addEventListener("change", () => sincronizarSelectorEquiposBoletaVirtual(indice === 0));

        const indicador = document.createElement("span");
        if(indice === 0) {
            indicador.className = "admin-virtual-ticket-team-all-icon";
            indicador.innerHTML = '<i class="fa-solid fa-people-group"></i>';
        } else {
            indicador.className = "team-color-dot";
            indicador.style.backgroundColor = obtenerColorVisualEquipo(equipo);
        }

        const texto = document.createElement("strong");
        texto.textContent = indice === 0 ? "TODOS LOS EQUIPOS" : equipo.toUpperCase();
        etiqueta.append(input, indicador, texto);
        contenedor.appendChild(etiqueta);
    });

    if(!listadoEquipos.length) {
        const aviso = document.createElement("small");
        aviso.className = "admin-virtual-ticket-team-warning";
        aviso.textContent = "Todavía no hay equipos activos para seleccionar.";
        contenedor.appendChild(aviso);
    }
}

async function guardarEquiposBoletasVirtuales() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede elegir los equipos");
    const contenedor = document.getElementById("admin-virtual-ticket-team-selector");
    if(!contenedor) return;

    const todos = contenedor.querySelector('input[data-equipo-virtual="Todos"]');
    const equiposPermitidos = todos?.checked
        ? ["Todos"]
        : Array.from(contenedor.querySelectorAll('input[data-equipo-virtual]:checked'))
            .map(input => input.dataset.equipoVirtual)
            .filter(equipo => equipo && equipo !== "Todos");
    const liberarBoton = bloquearBotonActual("GUARDANDO...");

    try {
        await referenciaConfiguracionBoletasVirtuales().set({
            equiposPermitidos,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });
        if(equiposPermitidos.includes("Todos")) notify("✅ El botón se mostrará a todos los equipos");
        else if(equiposPermitidos.length) notify(`✅ Equipos autorizados: ${equiposPermitidos.join(", ")}`);
        else notify("ℹ️ No hay equipos autorizados; el botón quedará oculto");
    } catch(error) {
        manejarError(error, "No se pudieron guardar los equipos autorizados");
    } finally {
        liberarBoton();
    }
}

function actualizarPanelBoletaVirtualUsuario() {
    const tarjeta = document.getElementById("virtual-ticket-user-card");
    const boton = document.getElementById("virtual-ticket-user-button");
    const mensaje = document.getElementById("virtual-ticket-user-message");
    const resultado = document.getElementById("virtual-ticket-user-result");
    if(!tarjeta || !boton || !mensaje || !resultado) return;

    // La configuración puede llegar antes que el perfil o después de cerrar sesión.
    if(!auth.currentUser || !currentUserData) {
        tarjeta.style.display = "none";
        resultado.style.display = "none";
        boton.disabled = true;
        boletaVirtualActual = null;
        return;
    }
    const configuracion = configuracionBoletasVirtuales;
    const asignacionActual = usuarioTieneBoletaVirtualEnCiclo(currentUserData, configuracion);
    const equipoHabilitado = equipoPuedeRecibirBoletaVirtual(currentUserData, configuracion);

    tarjeta.style.display = auth.currentUser && currentUserData
        && (asignacionActual || (configuracion.habilitado && equipoHabilitado))
        ? "block"
        : "none";
    if(tarjeta.style.display === "none") {
        resultado.style.display = "none";
        boletaVirtualActual = null;
        return;
    }

    if(asignacionActual) {
        const rondaAsignacion = Math.max(1, Math.floor(Number(currentUserData.boletaVirtualRonda) || 1));
        boton.disabled = false;
        boton.innerHTML = '<i class="fa-solid fa-eye"></i> VER MI BOLETA VIRTUAL';
        mensaje.textContent = configuracion.habilitado
            ? `Ya recibiste tu única boleta en la ronda ${rondaAsignacion}. Siempre podrás ver y descargar la misma imagen.`
            : `La entrega está cerrada, pero tu boleta de la ronda ${rondaAsignacion} sigue disponible.`;
    } else if(configuracion.total === 0) {
        boton.disabled = true;
        boton.innerHTML = '<i class="fa-regular fa-images"></i> SIN IMÁGENES DISPONIBLES';
        mensaje.textContent = "El administrador todavía no ha cargado boletas virtuales.";
    } else {
        boton.disabled = false;
        const rondaAgotada = configuracion.indiceVersion >= 1
            ? configuracion.disponiblesIds.length === 0
            : configuracion.asignadas >= configuracion.total;
        boton.innerHTML = rondaAgotada
            ? '<i class="fa-solid fa-shuffle"></i> OBTENER BOLETA · NUEVA RONDA'
            : '<i class="fa-solid fa-wand-magic-sparkles"></i> OBTENER BOLETA VIRTUAL';
        mensaje.textContent = rondaAgotada
            ? "El catálogo se repetirá automáticamente y recibirás una imagen completamente al azar."
            : "Cada cuenta puede recibir una sola imagen, elegida completamente al azar.";
    }

    const coincideImagenMostrada = asignacionActual
        && boletaVirtualActual?.id === currentUserData.boletaVirtualId
        && boletaVirtualActual?.ciclo === configuracion.ciclo;
    resultado.style.display = coincideImagenMostrada ? "flex" : "none";
    boton.style.display = coincideImagenMostrada ? "none" : "inline-flex";
}

function renderAdministradorBoletasVirtuales() {
    if(!esAdministradorActual()) return;

    const configuracion = configuracionBoletasVirtuales;
    const disponibles = configuracion.indiceVersion >= 1
        ? configuracion.disponiblesIds.length
        : Math.max(0, configuracion.total - configuracion.asignadas);
    const interruptor = document.getElementById("admin-virtual-ticket-enabled");
    const estadoInterruptor = document.getElementById("admin-virtual-ticket-switch-status");
    const botonEliminarTodas = document.getElementById("admin-virtual-ticket-delete-all");
    const ayudaReinicio = document.getElementById("admin-virtual-ticket-reset-help");

    if(interruptor) interruptor.checked = configuracion.habilitado;
    renderSelectorEquiposBoletasVirtuales();
    if(estadoInterruptor) {
        estadoInterruptor.textContent = configuracion.habilitado ? "Activado" : "Desactivado";
        estadoInterruptor.classList.toggle("is-enabled", configuracion.habilitado);
    }
    if(document.getElementById("admin-virtual-ticket-total")) document.getElementById("admin-virtual-ticket-total").textContent = configuracion.total;
    if(document.getElementById("admin-virtual-ticket-assigned")) document.getElementById("admin-virtual-ticket-assigned").textContent = configuracion.entregasTotales;
    if(document.getElementById("admin-virtual-ticket-available")) document.getElementById("admin-virtual-ticket-available").textContent = disponibles;
    if(document.getElementById("admin-virtual-ticket-round")) document.getElementById("admin-virtual-ticket-round").textContent = configuracion.ronda;
    if(botonEliminarTodas) botonEliminarTodas.disabled = configuracion.total === 0 && catalogoBoletasVirtuales.length === 0;
    if(ayudaReinicio) {
        const repeticiones = Math.max(0, configuracion.ronda - 1);
        ayudaReinicio.textContent = configuracion.total === 0
            ? "Todos los contadores están en 0. La ronda 1 comenzará cuando cargues el nuevo catálogo."
            : repeticiones === 0
            ? "Ronda 1: se está usando el catálogo original sin repeticiones."
            : `Ronda ${configuracion.ronda}: las imágenes se han reutilizado ${repeticiones} ${repeticiones === 1 ? "vez" : "veces"}.`;
    }

    const contenedor = document.getElementById("admin-virtual-ticket-list");
    if(!contenedor || !unsubscribeCatalogoBoletasVirtuales) return;
    contenedor.replaceChildren();

    if(!catalogoBoletasVirtuales.length) {
        const vacio = document.createElement("p");
        vacio.className = "admin-virtual-ticket-empty";
        vacio.innerHTML = '<i class="fa-regular fa-images"></i> Todavía no has agregado imágenes.';
        contenedor.appendChild(vacio);
        return;
    }

    catalogoBoletasVirtuales.forEach(boleta => {
        const datos = boleta.datos;
        const cicloAsignado = Math.max(0, Math.floor(Number(datos.asignadaCiclo) || 0));
        const asignadaEnCiclo = cicloAsignado === configuracion.ciclo
            || (configuracion.ciclo === 1 && cicloAsignado === 0 && Number(datos.asignadaRonda) > 0);
        const asignadaEnRonda = asignadaEnCiclo && Number(datos.asignadaRonda) === configuracion.ronda;
        const tarjeta = document.createElement("article");
        tarjeta.className = "admin-virtual-ticket-item";

        const imagen = document.createElement("img");
        imagen.src = esComprobanteSeguro(datos.imagen) ? datos.imagen : "";
        imagen.alt = `Boleta virtual ${datos.nombreArchivo || boleta.id}`;
        imagen.loading = "lazy";

        const informacion = document.createElement("div");
        informacion.className = "admin-virtual-ticket-item-info";
        const nombre = document.createElement("strong");
        nombre.textContent = datos.nombreArchivo || "Boleta virtual";
        const persona = document.createElement("small");
        persona.textContent = asignadaEnRonda
            ? `${datos.asignadaNombre || "Usuario"} · ${datos.asignadaA || "sin correo"}`
            : asignadaEnCiclo
                ? `Disponible otra vez · usada en ronda ${datos.asignadaRonda}`
                : "Lista para entregar";
        informacion.append(nombre, persona);

        const estado = document.createElement("span");
        estado.className = `admin-virtual-ticket-item-state${asignadaEnRonda ? " is-assigned" : ""}`;
        estado.textContent = asignadaEnRonda ? "ENTREGADA" : "DISPONIBLE";

        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "btn-mini btn-delete";
        eliminar.disabled = asignadaEnCiclo;
        eliminar.innerHTML = '<i class="fa-solid fa-trash-can"></i> ELIMINAR';
        eliminar.title = asignadaEnCiclo
            ? "No se puede eliminar porque un usuario conserva esta imagen"
            : "Eliminar esta imagen";
        eliminar.addEventListener("click", () => eliminarBoletaVirtual(boleta.id, datos.nombreArchivo || "esta imagen"));

        tarjeta.append(imagen, informacion, estado, eliminar);
        contenedor.appendChild(tarjeta);
    });
}

function listenConfiguracionBoletasVirtuales() {
    if(unsubscribeConfiguracionBoletasVirtuales || !auth.currentUser) return;

    unsubscribeConfiguracionBoletasVirtuales = referenciaConfiguracionBoletasVirtuales().onSnapshot(documento => {
        configuracionBoletasVirtuales = normalizarConfiguracionBoletasVirtuales(
            documento.exists ? documento.data() : CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO
        );
        actualizarPanelBoletaVirtualUsuario();
        renderAdministradorBoletasVirtuales();
    }, error => {
        configuracionBoletasVirtuales = normalizarConfiguracionBoletasVirtuales(CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO);
        actualizarPanelBoletaVirtualUsuario();
        console.error("No se pudo cargar la configuración de boletas virtuales", error);
        if(esAdministradorActual()) manejarError(error, "No se pudo cargar la configuración de boletas virtuales");
    });
}

function listenCatalogoBoletasVirtuales() {
    if(unsubscribeCatalogoBoletasVirtuales || !auth.currentUser || !esAdministradorActual()) return;

    const contenedor = document.getElementById("admin-virtual-ticket-list");
    if(contenedor) contenedor.innerHTML = '<p class="admin-virtual-ticket-empty"><i class="fa-solid fa-spinner fa-spin"></i> Cargando imágenes...</p>';

    unsubscribeCatalogoBoletasVirtuales = db.collection(COLECCION_BOLETAS_VIRTUALES)
        .orderBy("creado", "asc")
        .onSnapshot(snapshot => {
            catalogoBoletasVirtuales = snapshot.docs.map(documento => ({ id: documento.id, datos: documento.data() }));
            renderAdministradorBoletasVirtuales();
            const idsConfigurados = new Set(configuracionBoletasVirtuales.catalogoIds);
            const indiceDesactualizado = configuracionBoletasVirtuales.indiceVersion < 1
                || idsConfigurados.size !== snapshot.size
                || snapshot.docs.some(documento => !idsConfigurados.has(documento.id));
            if(indiceDesactualizado && !eliminacionCatalogoVirtualEnCurso) {
                sincronizarIndiceCatalogoBoletasVirtuales(true).catch(error => {
                    manejarError(error, "No se pudo preparar el catálogo para la entrega aleatoria");
                });
            }
        }, error => {
            catalogoBoletasVirtuales = [];
            renderAdministradorBoletasVirtuales();
            manejarError(error, "No se pudieron cargar las imágenes de boletas virtuales");
        });
}

async function sincronizarIndiceCatalogoBoletasVirtuales(forzar = false) {
    if(!esAdministradorActual()) {
        throw crearErrorBoletaVirtual("virtual-ticket-admin-required", "Solo el administrador puede preparar el catálogo");
    }
    if(!forzar && configuracionBoletasVirtuales.indiceVersion >= 1) return configuracionBoletasVirtuales;
    if(sincronizacionCatalogoVirtualEnCurso) return sincronizacionCatalogoVirtualEnCurso;

    sincronizacionCatalogoVirtualEnCurso = (async () => {
        const configuracionRef = referenciaConfiguracionBoletasVirtuales();
        const [configuracionDoc, imagenesSnapshot, usuariosSnapshot] = await Promise.all([
            configuracionRef.get({ source: "server" }),
            db.collection(COLECCION_BOLETAS_VIRTUALES).get({ source: "server" }),
            db.collection("usuarios").get({ source: "server" })
        ]);
        const configuracion = normalizarConfiguracionBoletasVirtuales(
            configuracionDoc.exists ? configuracionDoc.data() : CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO
        );
        const catalogoIds = imagenesSnapshot.docs.map(documento => documento.id);
        const rondaPreparada = catalogoIds.length > 0 ? Math.max(1, configuracion.ronda) : 0;
        const disponiblesIds = imagenesSnapshot.docs
            .filter(documento => {
                const imagen = documento.data();
                const cicloImagen = Math.max(0, Math.floor(Number(imagen.asignadaCiclo) || 0));
                const perteneceAlCiclo = cicloImagen === configuracion.ciclo
                    || (configuracion.ciclo === 1 && cicloImagen === 0);
                return !(perteneceAlCiclo && Number(imagen.asignadaRonda) === rondaPreparada);
            })
            .map(documento => documento.id);
        const entregasTotales = usuariosSnapshot.docs.reduce((total, documento) => (
            total + (usuarioTieneBoletaVirtualEnCiclo(documento.data(), configuracion) ? 1 : 0)
        ), 0);

        await configuracionRef.set({
            ciclo: configuracion.ciclo,
            ronda: rondaPreparada,
            total: catalogoIds.length,
            asignadas: catalogoIds.length - disponiblesIds.length,
            entregasTotales,
            catalogoIds,
            disponiblesIds,
            indiceVersion: 1,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });

        return normalizarConfiguracionBoletasVirtuales({
            ...configuracion,
            ronda: rondaPreparada,
            total: catalogoIds.length,
            asignadas: catalogoIds.length - disponiblesIds.length,
            entregasTotales,
            catalogoIds,
            disponiblesIds,
            indiceVersion: 1
        });
    })().finally(() => {
        sincronizacionCatalogoVirtualEnCurso = null;
    });

    return sincronizacionCatalogoVirtualEnCurso;
}

function detenerCatalogoBoletasVirtuales() {
    if(unsubscribeCatalogoBoletasVirtuales) unsubscribeCatalogoBoletasVirtuales();
    unsubscribeCatalogoBoletasVirtuales = null;
    catalogoBoletasVirtuales = [];
}

async function cambiarEstadoBoletasVirtuales(habilitado) {
    if(!esAdministradorActual()) {
        renderAdministradorBoletasVirtuales();
        return notify("⛔ Solo el administrador puede cambiar este interruptor");
    }

    const interruptor = document.getElementById("admin-virtual-ticket-enabled");
    if(interruptor) interruptor.disabled = true;
    try {
        await referenciaConfiguracionBoletasVirtuales().set({
            habilitado: habilitado === true,
            ronda: configuracionBoletasVirtuales.ronda,
            total: configuracionBoletasVirtuales.total,
            asignadas: configuracionBoletasVirtuales.asignadas,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });
        notify(habilitado ? "✅ Botón de boleta virtual activado" : "ℹ️ Botón de boleta virtual desactivado");
    } catch(error) {
        renderAdministradorBoletasVirtuales();
        manejarError(error, "No se pudo cambiar el estado del botón");
    } finally {
        if(interruptor) interruptor.disabled = false;
    }
}

function leerArchivoComoDataUrl(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = evento => resolve(evento.target.result);
        lector.onerror = () => reject(new Error("No se pudo leer la imagen"));
        lector.readAsDataURL(archivo);
    });
}

function cargarImagenDesdeDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
        const imagen = new Image();
        imagen.onload = () => resolve(imagen);
        imagen.onerror = () => reject(new Error("La imagen no es válida"));
        imagen.src = dataUrl;
    });
}

async function cargarImagenDesdeArchivo(archivo) {
    if(typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
        return cargarImagenDesdeDataUrl(await leerArchivoComoDataUrl(archivo));
    }
    const urlLocal = URL.createObjectURL(archivo);
    try {
        return await cargarImagenDesdeDataUrl(urlLocal);
    } finally {
        URL.revokeObjectURL(urlLocal);
    }
}

async function procesarImagenBoletaVirtual(archivo) {
    if(!archivo?.type || !["image/png", "image/jpeg", "image/webp"].includes(archivo.type)) {
        throw new Error("Solo se permiten imágenes PNG, JPG o WEBP");
    }
    if(archivo.size > MAXIMO_BYTES_ARCHIVO_IMAGEN) {
        throw new Error("La imagen original supera el límite de 50 MB");
    }

    const imagen = await cargarImagenDesdeArchivo(archivo);
    let escala = Math.min(1, 1800 / Math.max(imagen.width, imagen.height));
    let resultado = "";

    for(let intento = 0; intento < 6; intento += 1) {
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(imagen.width * escala));
        canvas.height = Math.max(1, Math.round(imagen.height * escala));
        const contexto = canvas.getContext("2d");
        contexto.fillStyle = "#ffffff";
        contexto.fillRect(0, 0, canvas.width, canvas.height);
        contexto.imageSmoothingEnabled = true;
        contexto.imageSmoothingQuality = "high";
        contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);

        for(let calidad = 0.92; calidad >= 0.58; calidad -= 0.07) {
            resultado = canvas.toDataURL("image/webp", calidad);
            if(!resultado.startsWith("data:image/webp")) resultado = canvas.toDataURL("image/jpeg", calidad);
            if(resultado.length <= MAXIMO_CARACTERES_IMAGEN_BOLETA_VIRTUAL) break;
        }

        if(resultado.length <= MAXIMO_CARACTERES_IMAGEN_BOLETA_VIRTUAL) break;
        escala *= 0.82;
    }

    if(!esComprobanteSeguro(resultado) || resultado.length > MAXIMO_CARACTERES_IMAGEN_BOLETA_VIRTUAL) {
        throw new Error("No fue posible reducir la imagen al tamaño permitido");
    }
    return resultado;
}

async function agregarBoletasVirtuales(listaArchivos) {
    const input = document.getElementById("admin-virtual-ticket-files");
    const archivos = Array.from(listaArchivos || []);
    if(!esAdministradorActual()) {
        if(input) input.value = "";
        return notify("⛔ Solo el administrador puede agregar imágenes");
    }
    if(!archivos.length) return;
    if(archivos.length > MAXIMO_ARCHIVOS_BOLETAS_VIRTUALES) {
        if(input) input.value = "";
        return notify(`⚠️ Selecciona máximo ${MAXIMO_ARCHIVOS_BOLETAS_VIRTUALES} imágenes por vez`);
    }

    try {
        if(configuracionBoletasVirtuales.indiceVersion < 1) {
            await sincronizarIndiceCatalogoBoletasVirtuales();
        }
    } catch(error) {
        if(input) input.value = "";
        return manejarError(error, "No se pudo preparar el catálogo antes de agregar las imágenes");
    }

    const ayuda = document.getElementById("admin-virtual-ticket-reset-help");
    if(input) input.disabled = true;
    let guardadas = 0;
    const errores = [];

    for(let indice = 0; indice < archivos.length; indice += 1) {
        const archivo = archivos[indice];
        if(ayuda) ayuda.textContent = `Procesando imagen ${indice + 1} de ${archivos.length}...`;
        try {
            const imagen = await procesarImagenBoletaVirtual(archivo);
            const imagenRef = db.collection(COLECCION_BOLETAS_VIRTUALES).doc();
            await db.runTransaction(async transaction => {
                const configuracionRef = referenciaConfiguracionBoletasVirtuales();
                const configuracionDoc = await transaction.get(configuracionRef);
                const configuracion = normalizarConfiguracionBoletasVirtuales(
                    configuracionDoc.exists ? configuracionDoc.data() : CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO
                );
                const catalogoIds = Array.from(new Set([...configuracion.catalogoIds, imagenRef.id]));
                const disponiblesIds = Array.from(new Set([...configuracion.disponiblesIds, imagenRef.id]));

                transaction.set(imagenRef, {
                    imagen,
                    nombreArchivo: String(archivo.name || `boleta-${Date.now()}`).slice(0, 120),
                    asignadaCiclo: 0,
                    asignadaRonda: 0,
                    asignadaA: "",
                    asignadaNombre: "",
                    creado: fechaServidor(),
                    creadoPor: auth.currentUser.email
                });
                transaction.set(configuracionRef, {
                    habilitado: configuracion.habilitado,
                    ciclo: configuracion.ciclo,
                    ronda: configuracion.total === 0 ? 1 : Math.max(1, configuracion.ronda),
                    total: catalogoIds.length,
                    asignadas: catalogoIds.length - disponiblesIds.length,
                    entregasTotales: configuracion.entregasTotales,
                    catalogoIds,
                    disponiblesIds,
                    indiceVersion: 1,
                    actualizado: fechaServidor(),
                    actualizadoPor: auth.currentUser.email
                }, { merge: true });
            });
            guardadas += 1;
        } catch(error) {
            errores.push(`${archivo.name || "Imagen"}: ${error.message || "no se pudo guardar"}`);
            console.error("No se pudo agregar una boleta virtual", archivo.name, error);
        }
    }

    if(input) {
        input.value = "";
        input.disabled = false;
    }
    renderAdministradorBoletasVirtuales();

    if(guardadas) notify(`✅ ${guardadas} imagen${guardadas === 1 ? " agregada" : "es agregadas"}`);
    if(errores.length) notify(`⚠️ ${errores.length} imagen${errores.length === 1 ? " no se pudo guardar" : "es no se pudieron guardar"}`);
}

async function eliminarBoletaVirtual(id, nombre) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar imágenes");
    if(!confirm(`¿Eliminar la boleta virtual “${nombre}”?`)) return;

    const liberarBoton = bloquearBotonActual("ELIMINANDO...");
    try {
        const imagenRef = db.collection(COLECCION_BOLETAS_VIRTUALES).doc(id);
        await db.runTransaction(async transaction => {
            const configuracionRef = referenciaConfiguracionBoletasVirtuales();
            const [configuracionDoc, imagenDoc] = await Promise.all([
                transaction.get(configuracionRef),
                transaction.get(imagenRef)
            ]);
            if(!imagenDoc.exists) throw crearErrorBoletaVirtual("virtual-ticket-missing", "La imagen ya no existe");

            const configuracion = normalizarConfiguracionBoletasVirtuales(
                configuracionDoc.exists ? configuracionDoc.data() : CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO
            );
            const imagen = imagenDoc.data();
            const cicloImagen = Math.max(0, Math.floor(Number(imagen.asignadaCiclo) || 0));
            const asignadaEnCiclo = cicloImagen === configuracion.ciclo
                || (configuracion.ciclo === 1 && cicloImagen === 0 && Number(imagen.asignadaRonda) > 0);
            if(asignadaEnCiclo) {
                throw crearErrorBoletaVirtual("virtual-ticket-assigned", "No puedes eliminar una imagen que ya fue entregada en la distribución actual");
            }

            const catalogoIds = configuracion.catalogoIds.filter(imagenId => imagenId !== id);
            const disponiblesIds = configuracion.disponiblesIds.filter(imagenId => imagenId !== id);

            transaction.delete(imagenRef);
            transaction.set(configuracionRef, {
                total: catalogoIds.length,
                asignadas: catalogoIds.length - disponiblesIds.length,
                catalogoIds,
                disponiblesIds,
                indiceVersion: 1,
                actualizado: fechaServidor(),
                actualizadoPor: auth.currentUser.email
            }, { merge: true });
        });
        notify("🗑️ Imagen eliminada");
    } catch(error) {
        if(String(error?.code || "").startsWith("virtual-ticket-")) notify(`⚠️ ${error.message}`);
        else manejarError(error, "No se pudo eliminar la imagen");
    } finally {
        liberarBoton();
    }
}

async function eliminarTodasBoletasVirtuales() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar todas las imágenes");

    let snapshot;
    try {
        snapshot = await db.collection(COLECCION_BOLETAS_VIRTUALES).get({ source: "server" });
    } catch(error) {
        return manejarError(error, "No se pudo consultar el catálogo de imágenes");
    }

    if(snapshot.empty) return notify("ℹ️ No hay imágenes para eliminar");
    const totalImagenes = snapshot.size;
    const confirmado = confirm(
        `¿Eliminar definitivamente las ${totalImagenes} imágenes de boletas virtuales?\n\n` +
        "La entrega se desactivará y se iniciará una distribución nueva y vacía. Esta acción no se puede deshacer."
    );
    if(!confirmado) return;

    const liberarBoton = bloquearBotonActual("ELIMINANDO...");
    const configuracionRef = referenciaConfiguracionBoletasVirtuales();
    const ayuda = document.getElementById("admin-virtual-ticket-reset-help");
    eliminacionCatalogoVirtualEnCurso = true;

    try {
        const configuracionDoc = await configuracionRef.get({ source: "server" });
        const configuracion = normalizarConfiguracionBoletasVirtuales(
            configuracionDoc.exists ? configuracionDoc.data() : CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO
        );

        await configuracionRef.set({
            habilitado: false,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });

        if(ayuda) ayuda.textContent = `Eliminando ${totalImagenes} imágenes...`;
        await eliminarReferenciasFirestoreEnLotes(snapshot.docs.map(documento => documento.ref), 400);

        await configuracionRef.set({
            habilitado: false,
            ciclo: configuracion.ciclo + 1,
            ronda: 0,
            total: 0,
            asignadas: 0,
            entregasTotales: 0,
            catalogoIds: [],
            disponiblesIds: [],
            indiceVersion: 1,
            ultimaAsignacion: firebase.firestore.FieldValue.delete(),
            ultimaRonda: firebase.firestore.FieldValue.delete(),
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        }, { merge: true });

        boletaVirtualActual = null;
        catalogoBoletasVirtuales = [];
        actualizarPanelBoletaVirtualUsuario();
        renderAdministradorBoletasVirtuales();
        notify(`🗑️ Se eliminaron ${totalImagenes} imágenes y la entrega quedó desactivada`);
    } catch(error) {
        manejarError(error, "No se pudieron eliminar todas las imágenes");
    } finally {
        eliminacionCatalogoVirtualEnCurso = false;
        liberarBoton();
    }
}

async function cargarBoletaVirtualAsignada(id, ronda, ciclo) {
    if(!id) throw crearErrorBoletaVirtual("virtual-ticket-missing", "No se encontró la boleta asignada");
    const documento = await db.collection(COLECCION_BOLETAS_VIRTUALES).doc(id).get({ source: "server" });
    if(!documento.exists || !esComprobanteSeguro(documento.data().imagen)) {
        throw crearErrorBoletaVirtual("virtual-ticket-missing", "La imagen asignada ya no está disponible");
    }

    boletaVirtualActual = { id: documento.id, ronda, ciclo, ...documento.data() };
    if(currentUserData) {
        currentUserData.boletaVirtualCiclo = ciclo;
        currentUserData.boletaVirtualRonda = ronda;
        currentUserData.boletaVirtualId = documento.id;
    }
    const imagen = document.getElementById("virtual-ticket-user-image");
    if(imagen) imagen.src = boletaVirtualActual.imagen;
    actualizarPanelBoletaVirtualUsuario();
}

function confirmarObtencionBoletaVirtual() {
    if(!auth.currentUser || !currentUserData) {
        return notify("⚠️ Inicia sesión para obtener tu boleta virtual");
    }

    const yaTieneBoleta = usuarioTieneBoletaVirtualEnCiclo(currentUserData, configuracionBoletasVirtuales);

    if(!yaTieneBoleta) {
        const confirmado = confirm(
            "Dale click al botón solo si no tienes boletas físicas.\n\n" +
            "¿Confirmas que no tienes boletas físicas?"
        );
        if(!confirmado) return;
    }

    obtenerBoletaVirtual();
}

async function obtenerBoletaVirtual() {
    if(!auth.currentUser || !currentUserData) return notify("⚠️ Inicia sesión para obtener tu boleta virtual");
    const liberarBoton = bloquearBotonActual("ASIGNANDO...");

    try {
        const email = auth.currentUser.email;
        const usuarioRef = db.collection("usuarios").doc(email);
        const configuracionRef = referenciaConfiguracionBoletasVirtuales();
        const asignacion = await db.runTransaction(async transaction => {
            const [configuracionDoc, usuarioDoc] = await Promise.all([
                transaction.get(configuracionRef),
                transaction.get(usuarioRef)
            ]);
            const configuracion = normalizarConfiguracionBoletasVirtuales(
                configuracionDoc.exists ? configuracionDoc.data() : CONFIGURACION_BOLETAS_VIRTUALES_POR_DEFECTO
            );
            const usuario = usuarioDoc.exists ? usuarioDoc.data() : {};

            if(usuarioTieneBoletaVirtualEnCiclo(usuario, configuracion)) {
                const cicloUsuario = Math.max(0, Math.floor(Number(usuario.boletaVirtualCiclo) || 0)) || configuracion.ciclo;
                return {
                    id: usuario.boletaVirtualId,
                    ronda: Math.max(1, Math.floor(Number(usuario.boletaVirtualRonda) || 1)),
                    ciclo: cicloUsuario,
                    nueva: false
                };
            }
            if(!configuracion.habilitado) {
                throw crearErrorBoletaVirtual("virtual-ticket-disabled", "La entrega está desactivada por el administrador");
            }
            if(!equipoPuedeRecibirBoletaVirtual(usuario, configuracion)) {
                throw crearErrorBoletaVirtual("virtual-ticket-team-disabled", "Tu equipo no está habilitado para recibir boletas virtuales");
            }
            if(configuracion.indiceVersion < 1) {
                throw crearErrorBoletaVirtual("virtual-ticket-catalog-pending", "El administrador debe abrir Administración una vez para preparar el catálogo");
            }

            const catalogoIds = configuracion.catalogoIds;
            if(!catalogoIds.length || configuracion.total === 0) {
                throw crearErrorBoletaVirtual("virtual-ticket-sold-out", "No hay imágenes de boletas virtuales cargadas");
            }

            let rondaEntrega = configuracion.ronda;
            let disponiblesIds = [...configuracion.disponiblesIds];
            let inicioNuevaRonda = false;
            if(disponiblesIds.length === 0) {
                rondaEntrega += 1;
                disponiblesIds = [...catalogoIds];
                inicioNuevaRonda = true;
            }

            const indice = indiceAleatorioSeguro(disponiblesIds.length);
            const imagenId = disponiblesIds[indice];
            const imagenRef = db.collection(COLECCION_BOLETAS_VIRTUALES).doc(imagenId);
            const imagenDoc = await transaction.get(imagenRef);
            if(!imagenDoc.exists || !esComprobanteSeguro(imagenDoc.data().imagen)) {
                throw crearErrorBoletaVirtual("virtual-ticket-catalog-invalid", "El catálogo contiene una imagen no disponible; avisa al administrador");
            }

            disponiblesIds.splice(indice, 1);
            const ahora = fechaServidor();
            const nombreUsuario = obtenerNombreCompletoUsuario(usuario, email);
            transaction.update(imagenRef, {
                asignadaCiclo: configuracion.ciclo,
                asignadaRonda: rondaEntrega,
                asignadaA: email,
                asignadaNombre: nombreUsuario,
                asignadaEn: ahora
            });
            transaction.set(usuarioRef, {
                boletaVirtualCiclo: configuracion.ciclo,
                boletaVirtualRonda: rondaEntrega,
                boletaVirtualId: imagenId,
                boletaVirtualAsignadaEn: ahora
            }, { merge: true });

            const cambiosConfiguracion = {
                ciclo: configuracion.ciclo,
                ronda: rondaEntrega,
                total: catalogoIds.length,
                asignadas: catalogoIds.length - disponiblesIds.length,
                entregasTotales: configuracion.entregasTotales + 1,
                catalogoIds,
                disponiblesIds,
                indiceVersion: 1,
                ultimaAsignacion: ahora
            };
            if(inicioNuevaRonda) cambiosConfiguracion.ultimaRonda = ahora;
            transaction.set(configuracionRef, cambiosConfiguracion, { merge: true });

            return {
                id: imagenId,
                ronda: rondaEntrega,
                ciclo: configuracion.ciclo,
                nueva: true
            };
        });

        await cargarBoletaVirtualAsignada(asignacion.id, asignacion.ronda, asignacion.ciclo);
        if(asignacion.nueva) {
            notify(`✅ Tu boleta virtual fue asignada al azar en la ronda ${asignacion.ronda}`);
        }
    } catch(error) {
        if(String(error?.code || "").startsWith("virtual-ticket-")) notify(`⚠️ ${error.message}`);
        else manejarError(error, "No se pudo obtener la boleta virtual");
    } finally {
        liberarBoton();
        actualizarPanelBoletaVirtualUsuario();
    }
}

function descargarBoletaVirtual() {
    if(!boletaVirtualActual || !esComprobanteSeguro(boletaVirtualActual.imagen)) return notify("⚠️ Primero abre tu boleta virtual");
    const tipo = boletaVirtualActual.imagen.match(/^data:image\/(jpeg|png|webp);/)?.[1] || "jpg";
    const extension = tipo === "jpeg" ? "jpg" : tipo;
    const nombreArchivo = `boleta-virtual-${boletaVirtualActual.ciclo}-ronda-${boletaVirtualActual.ronda}.${extension}`;
    const contenidoBase64 = boletaVirtualActual.imagen.split(",", 2)[1] || "";
    if(guardarArchivoCompatibleAndroid(nombreArchivo, `image/${tipo}`, contenidoBase64)) {
        notify("Selecciona dónde guardar tu boleta virtual");
        return;
    }
    const enlace = document.createElement("a");
    enlace.href = boletaVirtualActual.imagen;
    enlace.download = nombreArchivo;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
}

function abrirBoletaVirtual() {
    if(!boletaVirtualActual || !esComprobanteSeguro(boletaVirtualActual.imagen)) return notify("⚠️ Primero abre tu boleta virtual");
    const ventana = window.open("", "_blank");
    if(!ventana) return notify("⚠️ El navegador bloqueó la ventana de la imagen");
    ventana.opener = null;
    ventana.document.title = "Mi boleta virtual";
    ventana.document.body.style.cssText = "margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#05080f;padding:12px;box-sizing:border-box;";
    const imagen = ventana.document.createElement("img");
    imagen.src = boletaVirtualActual.imagen;
    imagen.alt = "Mi boleta virtual";
    imagen.style.cssText = "display:block;max-width:100%;max-height:calc(100vh - 24px);object-fit:contain;border-radius:12px;background:white;";
    ventana.document.body.appendChild(imagen);
}

function actualizarDesplegablesEquipos() {
    const selects = document.querySelectorAll('.dynamic-colors');
    selects.forEach(sel => {
        const currentVal = sel.dataset.pendiente || sel.value;
        const isFilter = sel.id.includes('filter');
        const isReg = sel.id === 'reg-color';
        sel.innerHTML = "";
        if(isFilter) sel.innerHTML = `<option value="Todos">Todos los Equipos</option>`;
        if(isReg) sel.innerHTML = `<option value="" disabled ${!currentVal ? 'selected' : ''}>Selecciona tu equipo</option>`;
        listadoEquipos.forEach(col => {
            const colSegura = escaparHTML(col);
            sel.innerHTML += `<option value="${colSegura}">${colSegura}</option>`;
        });
        if(currentVal && Array.from(sel.options).some(opcion => opcion.value === currentVal)) {
            sel.value = currentVal;
            delete sel.dataset.pendiente;
        } else if(sel.dataset.pendiente) sel.selectedIndex = -1;
        else if(isReg) sel.value = "";
        else if(isFilter) sel.value = "Todos";
    });
    const container = document.getElementById('com-destinatarios-list');
    if(container) {
        const anteriores = new Set([...container.querySelectorAll('input[name="dest-color"]:checked')].map(casilla => casilla.value));
        if(!anteriores.size) anteriores.add("Todos");
        container.innerHTML = `<label><input type="checkbox" name="dest-color" value="Todos" onchange="sincronizarDestinatariosComunicado(this)" ${anteriores.has("Todos") ? "checked" : ""}><span>TODOS</span></label>`;
        listadoEquipos.forEach(col => {
            const colSegura = escaparHTML(col);
            container.innerHTML += `<label><input type="checkbox" name="dest-color" value="${colSegura}" onchange="sincronizarDestinatariosComunicado(this)" ${anteriores.has(col) ? "checked" : ""}><span>${escaparHTML(String(col).toUpperCase())}</span></label>`;
        });
        sincronizarDestinatariosComunicado();
    }

    if(esAdministradorActual()) {
        renderEditorContactosPago();
        renderAdministradorEquipos();
        renderSelectorEquiposBoletasVirtuales();
    }
}

function listenConfiguracionPagosLista() {
    if(unsubscribeConfiguracionPagos || !auth.currentUser) return;

    unsubscribeConfiguracionPagos = db.collection("configuracion").doc("pagos_lista").onSnapshot(doc => {
        configuracionPagoLista = normalizarConfiguracionPagosLista(doc.exists ? doc.data() : {});
        qrPagoPendiente = configuracionPagoLista.qr;
        renderConfiguracionPagosLista();
        if(esAdministradorActual()) cargarFormularioConfiguracionPagos();
    }, error => {
        configuracionPagoLista = normalizarConfiguracionPagosLista();
        qrPagoPendiente = configuracionPagoLista.qr;
        renderConfiguracionPagosLista();
        if(esAdministradorActual()) manejarError(error, "No se pudo cargar la configuración de pagos");
    });
}

function obtenerColoresEditorPagos() {
    const colores = new Map();

    listadoEquipos.forEach(color => {
        const etiqueta = String(color || "").trim();
        const clave = normalizarClaveColor(etiqueta);
        if(clave) colores.set(clave, etiqueta);
    });

    return [...colores.entries()];
}

function renderEditorContactosPago() {
    const contenedor = document.getElementById("admin-pago-contactos");
    if(!contenedor || !esAdministradorActual()) return;

    contenedor.replaceChildren();
    obtenerColoresEditorPagos().forEach(([clave, etiqueta]) => {
        const contacto = configuracionPagoLista.contactos[clave] || { nombre: "", numero: "" };
        const fila = document.createElement("div");
        fila.className = "admin-payment-contact-row";
        fila.dataset.colorPago = clave;

        const equipo = document.createElement("strong");
        equipo.textContent = `Equipo ${etiqueta}`;

        const nombre = document.createElement("input");
        nombre.type = "text";
        nombre.className = "admin-pago-contacto-nombre";
        nombre.maxLength = 80;
        nombre.placeholder = "Nombre del contacto";
        nombre.value = contacto.nombre;

        const numero = document.createElement("input");
        numero.type = "tel";
        numero.inputMode = "numeric";
        numero.className = "admin-pago-contacto-numero";
        numero.maxLength = 10;
        numero.placeholder = "WhatsApp de 10 dígitos";
        numero.value = contacto.numero;

        fila.append(equipo, nombre, numero);
        contenedor.appendChild(fila);
    });
}

function actualizarPrevisualizacionQrPago() {
    const envoltura = document.getElementById("admin-pago-qr-preview-wrap");
    const imagen = document.getElementById("admin-pago-qr-preview");
    if(!envoltura || !imagen) return;

    const tieneQr = esComprobanteSeguro(qrPagoPendiente);
    envoltura.style.display = tieneQr ? "flex" : "none";
    if(tieneQr) imagen.src = qrPagoPendiente;
    else imagen.removeAttribute("src");
}

function cargarFormularioConfiguracionPagos() {
    if(!esAdministradorActual()) return;

    const llave = document.getElementById("admin-pago-llave");
    const titular = document.getElementById("admin-pago-titular");
    const metodos = document.getElementById("admin-pago-metodos");
    if(llave) llave.value = configuracionPagoLista.llave;
    if(titular) titular.value = configuracionPagoLista.titular;
    if(metodos) metodos.value = configuracionPagoLista.metodos.join(", ");

    qrPagoPendiente = configuracionPagoLista.qr;
    renderEditorContactosPago();
    actualizarPrevisualizacionQrPago();
}

async function seleccionarQrPago(archivo) {
    const input = document.getElementById("admin-pago-qr-input");
    if(!esAdministradorActual()) {
        if(input) input.value = "";
        return notify("⚠️ Solo el administrador puede modificar el QR");
    }
    if(!archivo) return;
    if(!archivo.type || !["image/png", "image/jpeg", "image/webp"].includes(archivo.type)) {
        if(input) input.value = "";
        return notify("⚠️ Selecciona una imagen PNG, JPG o WEBP");
    }
    if(archivo.size > MAXIMO_BYTES_ARCHIVO_IMAGEN) {
        if(input) input.value = "";
        return notify("⚠️ La imagen original no puede superar 50 MB");
    }

    try {
        const imagen = await cargarImagenDesdeArchivo(archivo);

        const maximo = 600;
        const escala = Math.min(1, maximo / Math.max(imagen.width, imagen.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(imagen.width * escala));
        canvas.height = Math.max(1, Math.round(imagen.height * escala));
        const contexto = canvas.getContext("2d");
        contexto.fillStyle = "#ffffff";
        contexto.fillRect(0, 0, canvas.width, canvas.height);
        contexto.imageSmoothingEnabled = false;
        contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);

        let qrProcesado = canvas.toDataURL("image/png");
        if(qrProcesado.length > 700000) qrProcesado = canvas.toDataURL("image/jpeg", 0.88);
        if(qrProcesado.length > 750000 || !esComprobanteSeguro(qrProcesado)) {
            throw new Error("La imagen sigue siendo demasiado pesada después de comprimirla");
        }

        qrPagoPendiente = qrProcesado;
        actualizarPrevisualizacionQrPago();
        notify("✅ Imagen QR preparada. Pulsa Guardar datos de pago.");
    } catch(error) {
        manejarError(error, "No se pudo procesar la imagen QR");
    } finally {
        if(input) input.value = "";
    }
}

function quitarQrPago() {
    if(!esAdministradorActual()) return notify("⚠️ Solo el administrador puede modificar el QR");
    qrPagoPendiente = "";
    actualizarPrevisualizacionQrPago();
    notify("ℹ️ QR retirado. Pulsa Guardar datos de pago para confirmar.");
}

async function guardarConfiguracionPagosLista() {
    if(!esAdministradorActual()) return notify("⚠️ Solo el administrador puede editar los datos de pago");

    const llave = document.getElementById("admin-pago-llave").value.trim();
    const titular = document.getElementById("admin-pago-titular").value.trim();
    const metodosTexto = document.getElementById("admin-pago-metodos").value;
    const metodos = [];

    metodosTexto.split(/[,;\n]+/).forEach(valor => {
        const metodo = valor.trim();
        if(metodo && !metodos.some(actual => actual.toLowerCase() === metodo.toLowerCase())) metodos.push(metodo);
    });

    if(llave.length < 3 || llave.length > 100) return notify("⚠️ Ingresa una llave de pago válida");
    if(titular.length < 2 || titular.length > 100) return notify("⚠️ Ingresa el nombre del titular");
    if(!metodos.length || metodos.length > 10 || metodos.some(metodo => metodo.length > 40)) {
        return notify("⚠️ Ingresa entre 1 y 10 métodos de pago válidos");
    }

    const contactos = {};
    const clavesEquiposActivos = new Set(listadoEquipos.map(normalizarClaveColor));
    Object.entries(configuracionPagoLista.contactos).forEach(([clave, contacto]) => {
        if(!clavesEquiposActivos.has(normalizarClaveColor(clave))) contactos[normalizarClaveColor(clave)] = contacto;
    });
    const filas = document.querySelectorAll("#admin-pago-contactos .admin-payment-contact-row");
    for(const fila of filas) {
        const clave = normalizarClaveColor(fila.dataset.colorPago);
        const nombre = fila.querySelector(".admin-pago-contacto-nombre").value.trim();
        const numero = fila.querySelector(".admin-pago-contacto-numero").value.replace(/\D/g, "");

        if((nombre || numero) && (!nombre || numero.length !== 10)) {
            return notify(`⚠️ Completa el nombre y WhatsApp de 10 dígitos para el equipo ${clave}`);
        }
        contactos[clave] = { nombre: nombre.slice(0, 80), numero };
    }

    if(qrPagoPendiente && (!esComprobanteSeguro(qrPagoPendiente) || qrPagoPendiente.length > 750000)) {
        return notify("⚠️ La imagen QR no es válida o es demasiado pesada");
    }

    const liberarBoton = bloquearBotonActual("GUARDANDO...");
    try {
        const batch = db.batch();
        batch.set(db.collection("configuracion").doc("pagos_lista"), {
            llave,
            titular,
            metodos,
            contactos,
            qr: qrPagoPendiente,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        });
        batch.set(db.collection("configuracion").doc("contactos_ayuda"), {
            contactos,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        });
        await batch.commit();
        notify("✅ Datos de pago actualizados");
    } catch(error) {
        manejarError(error, "No se pudieron guardar los datos de pago");
    } finally {
        liberarBoton();
    }
}

function codigosDeConfiguracion(datos) {
    const activos = datos.listaCodigos === undefined ? datos.codigoInvitacion : datos.listaCodigos;
    const valores = Array.isArray(activos) ? activos : [activos];
    return [...new Set(valores.filter(codigo => typeof codigo === "string" && codigo.length >= 4))];
}

function listenInviteCode() {
    if(unsubscribeSeguridad) return;
    unsubscribeSeguridad = db.collection("configuracion").doc("seguridad").onSnapshot(doc => {
        listadoCodigos = codigosDeConfiguracion(doc.exists ? doc.data() : {});
        actualizarPanelCodigosMultiples();
        actualizarFiltroGlobalCodigos();
    }, error => {
        unsubscribeSeguridad = null;
        manejarError(error, "No se pudieron cargar los códigos de acceso");
    });
}

// Leer y escribir la misma versión evita que dos administradores descarten los códigos del otro.
async function actualizarCodigosActivos(modificar) {
    const ref = db.collection("configuracion").doc("seguridad");
    await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        const listaCodigos = modificar(codigosDeConfiguracion(snap.exists ? snap.data() : {}));
        tx.set(ref, { listaCodigos, actualizadoPor:auth.currentUser.email, fechaCambio:fechaServidor() }, {merge:true});
    });
}

function actualizarFiltroGlobalCodigos() {
    const sel = document.getElementById('global-code-filter');
    if(!sel) return;
    const prev = sel.value;
    sel.innerHTML = `<option value="Todos">★ TODOS LOS GRUPOS</option>`;
    listadoCodigos.forEach(cod => {
        const codigoSeguro = escaparHTML(cod);
        sel.innerHTML += `<option value="${codigoSeguro}">GRUPO: ${codigoSeguro}</option>`;
    });
    if(prev && (listadoCodigos.includes(prev) || prev === "Todos")) {
        sel.value = prev;
    }
}

function aplicarFiltroCodigoGlobal() {
    filtroCodigoGlobal = document.getElementById('global-code-filter').value;
    renderUsuarios();
    renderBoletas();
}

function actualizarPanelCodigosMultiples() {
    const listDiv = document.getElementById('admin-invite-codes-list');
    if(listDiv) {
        listDiv.innerHTML = "";
        if(!listadoCodigos.length) listDiv.textContent = "Crea el primer código para habilitar nuevos registros.";
        listadoCodigos.forEach(cod => {
            const codigoSeguro = escaparHTML(cod);
            const codigoEvento = codificarDatoEvento(cod);
            listDiv.innerHTML += `<div class="team-mini-badge" style="background:rgba(245, 158, 11, 0.2); border: 1px solid #f59e0b; color:#fcd34d;">${codigoSeguro} <span onclick="eliminarCodigoInvitacion(decodeURIComponent('${codigoEvento}'))"><i class="fa-solid fa-xmark"></i></span></div>`;
        });
    }

    const delSelect = document.getElementById('del-staff-code-select');
    if (delSelect) {
        delSelect.innerHTML = `<option value="" disabled selected>Selecciona un código</option>`;
        listadoCodigos.forEach(cod => {
            const codigoSeguro = escaparHTML(cod);
            delSelect.innerHTML += `<option value="${codigoSeguro}">${codigoSeguro}</option>`;
        });
    }
}

async function agregarCodigoInvitacion() {
    const input = document.getElementById('new-invite-code');
    const nuevoCodigo = input.value.trim();
    if(nuevoCodigo.length < 4) return notify("⚠️ El código debe ser más largo");
    const liberarBoton = bloquearBotonActual("GUARDANDO...");

    try {
        await actualizarCodigosActivos(activos => {
            if(activos.includes(nuevoCodigo)) throw new Error("Ese código ya existe.");
            return [...activos, nuevoCodigo];
        });
        notify("✅ Código añadido"); 
        input.value = ""; 
    } catch(error) {
        manejarError(error, "No se pudo agregar el código");
    } finally {
        liberarBoton();
    }
}

function actualizarCodigoInvitacion() {
    agregarCodigoInvitacion();
}

async function eliminarCodigoInvitacion(cod) {
    if(listadoCodigos.length <= 1) return notify("⚠️ Debe haber al menos un código");
    if(!confirm(`¿Eliminar el código "${cod}"?`)) return;
    const liberarBoton = bloquearBotonActual("ELIMINANDO...");

    try {
        await actualizarCodigosActivos(activos => {
            if(activos.length <= 1) throw new Error("Conserva al menos un código activo.");
            if(!activos.includes(cod)) throw new Error("Este código ya no está activo.");
            return activos.filter(actual => actual !== cod);
        });
        notify("🗑️ Código eliminado");
    } catch(error) {
        manejarError(error, "No se pudo eliminar el código");
    } finally {
        liberarBoton();
    }
}

function loadUser() {
    const usuario = auth.currentUser;
    if(!usuario) return;
    const email = usuario.email;
    const intento = ++generacionPerfil;
    const vigente = () => auth.currentUser?.uid === usuario.uid && intento === generacionPerfil;
    if(unsubscribeUsuarioActual) unsubscribeUsuarioActual();
    clearTimeout(temporizadorPerfil);
    temporizadorPerfil = setTimeout(() => {
        if(vigente() && !currentUserData && estadoPerfil === "espera") {
            estadoPerfil = "red";
            mostrarPuertaPerfil();
        }
    }, 12000);

    const usuarioRef = db.collection("usuarios").doc(email);
    unsubscribeUsuarioActual = usuarioRef.onSnapshot({ includeMetadataChanges:true }, doc => {
        if(!vigente()) return;
        try {
        // Un resultado de caché vacío no demuestra que falte el perfil. Tampoco abrir datos privados
        // desde un perfil no confirmado o una escritura local aún no aceptada por el servidor.
        if(doc.metadata.fromCache || doc.metadata.hasPendingWrites) return;
        clearTimeout(temporizadorPerfil);
        if(!doc.exists) {
            if(currentUserData) detenerEscuchadoresPrivados(true);
            currentUserData = null;
            sesionIniciada = false;
            estadoPerfil = "falta";
            actualizarAccesosEquipoVerde();
            listenEquipos();
            if(!registroEnCurso) mostrarPuertaPerfil();
            return;
        }
        estadoPerfil = "listo";

        const d = doc.data();
        const nombre = String(d.nombre || "").trim();
        const apellido = String(d.apellido || "").trim();
        const nombreCompleto = obtenerNombreCompletoUsuario(d, "PERFIL INCOMPLETO");

        const accesoEquipoAnterior = puedeVerPaginaEquipoVerde();
        const perfilAnteriorCargado = Boolean(currentUserData);
        currentUserData = d;
        currentUserData.email = email;
        sincronizarEscuchadorIdentidadesEventos();
        actualizarAccesosEquipoVerde();
        if(!perfilAnteriorCargado) {
            detalleAlta = "";
            limpiarCredencialesAcceso();
            document.getElementById("auth-register").reset();
            document.getElementById("edit-doc").value = d.doc || "";
            document.getElementById("edit-tel").value = d.tel || "";
            document.getElementById("edit-nacimiento").value = d.nacimiento || "";
            const selectEquipo = document.getElementById("edit-color");
            selectEquipo.dataset.pendiente = d.color || "";
            actualizarDesplegablesEquipos();
            listenConfiguracionPagosLista();
            listenConfiguracionBoletasVirtuales();
            aplicarRutaAccesoDesdeEnlace();
        } else if(/^#team-verde/i.test(location.hash) && accesoEquipoAnterior !== puedeVerPaginaEquipoVerde()) {
            aplicarRutaAccesoDesdeEnlace();
        }
        actualizarContactoPagoLista();
        actualizarPanelBoletaVirtualUsuario();
        listenEquipos();

        const ultimoIngresoMs = convertirFechaFirestore(d.lastLogin)?.getTime() || 0;
        if(ultimoIngresoActualizadoEmail !== email && Date.now() - ultimoIngresoMs > 60 * 60 * 1000) {
            ultimoIngresoActualizadoEmail = email;
            usuarioRef.update({ lastLogin: fechaServidor() }).catch(error => {
                if(vigente()) manejarError(error, "No se pudo actualizar la hora de conexión");
            });
        }
        if(ultimoUidIdentidadEventos !== usuario.uid) {
            ultimoUidIdentidadEventos = usuario.uid;
            db.collection("usuarios_identificadores").doc(usuario.uid).set({ correo:email, actualizado:fechaServidor() }, { merge:true }).catch(error => {
                if(vigente()) console.warn("No se pudo sincronizar el identificador privado del usuario", error.code);
            });
        }

        const rango = obtenerRangoActual();
        document.getElementById('p-full-name').innerText = nombreCompleto.toUpperCase();
        document.getElementById('p-rango-view').innerText = rango.toUpperCase();
        document.getElementById('p-initials').innerText = nombre ? nombre[0].toUpperCase() : "S";
        document.getElementById('p-equipo-view').innerText = String(d.color || "---").toUpperCase();
        document.getElementById('p-doc-view').innerText = d.doc || "---";
        document.getElementById('p-tel-view').innerText = d.tel || "---";
        document.getElementById('p-nac-view').innerText = d.nacimiento || "---";
        document.getElementById('p-edad-view').innerText = calcularEdad(d.nacimiento).toUpperCase();
        const fechaUltimoIngreso = convertirFechaFirestore(d.lastLogin);
        const lastLoginStr = fechaUltimoIngreso ? fechaUltimoIngreso.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "---";
        document.getElementById('p-conexion-view').innerText = lastLoginStr;
        document.getElementById('user-rank-badge').innerText = rango.toUpperCase();
        
        const esAdmin = (rango === "Administrador"), esCGeneral = (rango === "Coordinador General"), esCoordinador = (rango === "Coordinador"), esRecreador = (rango === "Recreador");
        const nuevoAlcanceDatos = esRecreador ? "propio" : "global";

        if(listenersActivos && alcanceDatosActivo !== nuevoAlcanceDatos) {
            detenerEscuchadoresDatos();
        }

        if(!esRecreador) listenInviteCode();
        listenAnuncioFlotante();
        listenAvisoImagen();

        if(esCGeneral || esAdmin) {
            const seccionResumen = document.getElementById('sec-resumen');
            if(seccionResumen && seccionResumen.style.display === 'block') {
                listenPagosPendientes();
            }
        } else {
            detenerEscuchadoresPagosAdministracion();
        }

        if(esRecreador) {
            allUsers = [{ id: email, ...currentUserData }];
        }

        const buscadorGlobal = document.getElementById('container-buscador-global');
        if(buscadorGlobal) buscadorGlobal.style.display = esAdmin ? 'block' : 'none';

        prepararSeccionResumen();

        document.getElementById('btn-abrir-venta').hidden = !esRecreador;
        document.getElementById('nav-resumen').style.display = esRecreador ? 'none' : 'block';
        document.getElementById('nav-usuarios-adm').style.display = (!esRecreador) ? 'block' : 'none';
        
        const panelEntregadas = document.getElementById('panel-boletas-entregadas');
        if (panelEntregadas) panelEntregadas.style.display = esRecreador ? 'grid' : 'none';

        const navAdmin = document.getElementById('nav-administracion');
        navAdmin.style.display = esAdmin ? 'block' : 'none';
        document.getElementById('nav-atajos').style.display = esAdmin ? 'block' : 'none';
        document.getElementById('admin-edit-panel-code').style.display = esAdmin ? 'block' : 'none';
        document.getElementById('admin-delete-staff-code-panel').style.display = esAdmin ? 'block' : 'none';
        document.getElementById('global-code-filter').style.display = esRecreador ? 'none' : 'block';
        document.getElementById('admin-com-form').style.display = (esAdmin || esCGeneral) ? 'block' : 'none';
        document.getElementById('admin-floating-announcement').style.display = esAdmin ? 'block' : 'none';
        document.getElementById('admin-payment-settings').style.display = esAdmin ? 'block' : 'none';
        if(esAdmin) {
            cargarFormularioConfiguracionPagos();
            renderAdministradorEquipos();
            renderAdministradorBoletasVirtuales();
            // El catálogo se comprueba al abrir Administración. No recorrer usuarios
            // e imágenes durante el ingreso, antes de recibir la configuración real.
        }

        const panelPagos = document.getElementById('admin-pagos-list')?.closest('.admin-card');
        if(panelPagos) panelPagos.style.display = (esAdmin || esCGeneral) ? 'block' : 'none';

        const botonVaciarHistorial = document.querySelector('button[onclick="borrarTodoHistorialPagos()"]');
        if(botonVaciarHistorial) botonVaciarHistorial.style.display = esAdmin ? 'flex' : 'none';

        document.getElementById('filter-color').style.display = (esRecreador) ? 'none' : 'block';
        const canExport = (esAdmin || esCGeneral);
        document.getElementById('btn-rep-ventas').style.display = canExport ? 'block' : 'none';
        document.getElementById('btn-rep-personal').style.display = canExport ? 'block' : 'none';

        const formEdit = document.getElementById('perfil-edit-form');
        const faltanDatos = !(d.doc && d.tel && d.nacimiento);

        if (faltanDatos) {
            formEdit.style.display = 'flex';
            document.querySelectorAll('.nav-item').forEach(btn => {
                btn.style.pointerEvents = 'none';
                btn.style.opacity = '0.3';
            });
            showSection('perfil');
            if (!sesionIniciada) notify("⚠️ Completa tu perfil para acceder al sistema");
            sesionIniciada = true;
        } else {
            formEdit.style.display = 'none';
            
            const estabaBloqueado = document.getElementById('nav-comunicados').style.pointerEvents === 'none';
            
            document.querySelectorAll('.nav-item').forEach(btn => {
                btn.style.pointerEvents = 'auto';
                btn.style.opacity = '1';
            });
            
            if (!listenersActivos) {
                initDataListeners();
                listenersActivos = true;
            } else {
                programarRenderBoletas();
                programarRenderUsuarios();
                renderComunicados();
            }
            
            if (!sesionIniciada || estabaBloqueado) {
                showSection('comunicados');
                if (estabaBloqueado) notify("✅ Perfil completado. Sistema desbloqueado.");
            }
            sesionIniciada = true;
        }
        } catch(error) {
            console.error("No se pudo preparar la interfaz del perfil", error);
            clearTimeout(temporizadorPerfil);
            detenerEscuchadoresPrivados(true);
            currentUserData = null;
            sesionIniciada = false;
            estadoPerfil = "interfaz";
            mostrarPuertaPerfil();
        }
    }, error => {
        if(!vigente()) return;
        clearTimeout(temporizadorPerfil);
        if(unsubscribeUsuarioActual) unsubscribeUsuarioActual();
        unsubscribeUsuarioActual = null;
        console.warn("No se pudo leer el perfil", error.code || "unknown");
        if(currentUserData) detenerEscuchadoresPrivados(true);
        currentUserData = null;
        sesionIniciada = false;
        estadoPerfil = error.code === "permission-denied" ? "permiso"
            : esLimiteFirestore(error) ? "cuota" : "red";
        actualizarAccesosEquipoVerde();
        mostrarPuertaPerfil();
    });
}

function initDataListeners() {
    const email = auth.currentUser.email;
    const rango = obtenerRangoActual();
    const puedeVerTodo = rango === "Administrador" || rango === "Coordinador General" || rango === "Coordinador";

    alcanceDatosActivo = puedeVerTodo ? "global" : "propio";

    if(puedeVerTodo) {
        mostrarEstadoLista("lista-usuarios-body", "Cargando personal...", "carga", 10);
        unsubscribeUsuarios = db.collection("usuarios").orderBy("creado", "desc").onSnapshot(snap => {
            allUsers = [];
            snap.forEach(doc => allUsers.push({ id: doc.id, ...doc.data() }));
            allUsers.sort((a, b) => obtenerMilisegundosFecha(b.creado) - obtenerMilisegundosFecha(a.creado));
            programarRenderUsuarios();
            programarRenderBoletas();
            renderComunicados();
        }, error => {
            mostrarEstadoLista("lista-usuarios-body", "No fue posible cargar el personal.", "error", 10);
            manejarError(error, "No se pudo cargar el personal");
        });
    } else {
        allUsers = [{ id: email, ...currentUserData }];
    }

    sincronizarEscuchadorIdentidadesEventos();

    const consultaBoletas = puedeVerTodo
        ? db.collection("boletas").orderBy("creado", "desc")
        : db.collection("boletas").where("vendedor", "==", email);

    mostrarEstadoLista("lista-boletas-body", "Cargando boletas...", "carga", 7);
    unsubscribeBoletas = consultaBoletas.onSnapshot(snap => {
        allBoletas = [];
        snap.forEach(doc => allBoletas.push({ id: doc.id, ...doc.data() }));
        allBoletas.sort((a, b) => obtenerMilisegundosFecha(b.creado) - obtenerMilisegundosFecha(a.creado));
        programarRenderBoletas();
    }, error => {
        mostrarEstadoLista("lista-boletas-body", "No fue posible cargar las boletas.", "error", 7);
        manejarError(error, "No se pudieron cargar las boletas");
    });

    mostrarEstadoLista("comunicados-list", "Cargando comunicados...");
    mostrarEstadoLista("eventos-list", "Cargando eventos...");
    unsubscribeComunicados = db.collection("comunicados").orderBy("fecha", "desc").onSnapshot(snap => {
        allComunicados = [];
        snap.forEach(doc => allComunicados.push({ id: doc.id, ...doc.data() }));
        allComunicados.sort((a, b) => obtenerMilisegundosFecha(b.fecha) - obtenerMilisegundosFecha(a.fecha));
        renderComunicados();
    }, error => {
        mostrarEstadoLista("comunicados-list", "No fue posible cargar los comunicados.", "error");
        mostrarEstadoLista("eventos-list", "No fue posible cargar los eventos.", "error");
        manejarError(error, "No se pudieron cargar los comunicados");
    });
}

function establecerEstadoSeccionAdmin(tarjeta, abierta) {
    if(!tarjeta) return;

    const boton = tarjeta.querySelector(".admin-collapsible-toggle");
    const contenido = tarjeta.querySelector(".admin-collapsible-body");
    if(!boton || !contenido) return;

    tarjeta.classList.toggle("is-open", abierta);
    contenido.hidden = !abierta;
    boton.setAttribute("aria-expanded", String(abierta));

    const estado = boton.querySelector(".admin-collapsible-state");
    if(estado) estado.textContent = abierta ? "Cerrar" : "Abrir";
}

function prepararSeccionResumen() {
    const contenedor = document.getElementById("resumen-admin-grid");
    if(!contenedor) return;

    [
        "admin-summary-general-card",
        "admin-team-breakdown-card",
        "admin-payment-validation-card"
    ].forEach(id => {
        const tarjeta = document.getElementById(id);
        if(tarjeta && tarjeta.parentElement !== contenedor) contenedor.appendChild(tarjeta);
    });
}

function toggleSeccionAdministrativa(boton) {
    const tarjeta = boton?.closest(".admin-collapsible-card");
    if(!tarjeta) return;

    const abrir = !tarjeta.classList.contains("is-open");
    if(abrir) {
        const seccion = tarjeta.closest(".section-content");
        seccion?.querySelectorAll(".admin-collapsible-card.is-open").forEach(otraTarjeta => {
            if(otraTarjeta !== tarjeta) establecerEstadoSeccionAdmin(otraTarjeta, false);
        });
    }

    establecerEstadoSeccionAdmin(tarjeta, abrir);
}

function inicializarSeccionesAdminPlegables() {
    prepararSeccionResumen();
    const tarjetas = document.querySelectorAll("#sec-administracion .grid-admin > .admin-card");

    tarjetas.forEach((tarjeta, indice) => {
        if(tarjeta.dataset.adminCollapsibleReady === "true") return;

        const tituloDirecto = Array.from(tarjeta.children).find(elemento => elemento.classList?.contains("admin-card-title"));
        const tituloFlotante = tarjeta.querySelector(".floating-admin-heading h3");
        const titulo = String(tituloDirecto?.textContent || tituloFlotante?.textContent || "Herramienta administrativa").trim();
        const iconoOrigen = tituloDirecto?.querySelector("i") || tarjeta.querySelector(".floating-admin-icon i");
        const claseIcono = iconoOrigen?.className || "fa-solid fa-sliders";
        const seccionId = tarjeta.closest(".section-content")?.id || "admin";
        const contenidoId = `${seccionId}-collapsible-content-${indice + 1}`;

        const contenido = document.createElement("div");
        contenido.className = "admin-collapsible-body";
        contenido.id = contenidoId;
        contenido.hidden = true;
        while(tarjeta.firstChild) contenido.appendChild(tarjeta.firstChild);

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "admin-collapsible-toggle";
        boton.setAttribute("aria-expanded", "false");
        boton.setAttribute("aria-controls", contenidoId);
        boton.innerHTML = `
            <span class="admin-collapsible-icon"><i class="${escaparHTML(claseIcono)}"></i></span>
            <span class="admin-collapsible-title">${escaparHTML(titulo)}</span>
            <span class="admin-collapsible-action"><span class="admin-collapsible-state">Abrir</span><i class="fa-solid fa-chevron-down"></i></span>`;
        boton.addEventListener("click", () => toggleSeccionAdministrativa(boton));

        tarjeta.classList.add("admin-collapsible-card");
        tarjeta.dataset.adminCollapsibleReady = "true";
        tarjeta.append(boton, contenido);
    });
}

// Los atajos apuntan a las tarjetas originales y se guardan por cuenta en este dispositivo.
let atajosAdminMemoria = new Set();
let atajosAdminCuenta = "";

function claveAtajosAdmin() {
    return "logistica-admin-atajos-v1:" + (auth.currentUser?.uid || "");
}

function tarjetasParaAtajosAdmin() {
    return [...document.querySelectorAll("#sec-administracion .grid-admin > .admin-card[id]")]
        .filter(tarjeta => tarjeta.style.display !== "none" && !tarjeta.hidden)
        .map(tarjeta => ({
            id: tarjeta.id,
            nombre: tarjeta.id === "admin-aviso-imagen" ? "Avisos con imagen"
                : (tarjeta.querySelector(".admin-collapsible-title")?.textContent.trim() || tarjeta.id)
        }));
}

// Las tarjetas se trasladan sin duplicar sus formularios y se devuelven al salir.
const tarjetasAtajosTrasladadas = [];

function restaurarTarjetasAtajos() {
    tarjetasAtajosTrasladadas.forEach(({tarjeta, lugar}) => {
        if(lugar.parentNode) lugar.replaceWith(tarjeta);
    });
    tarjetasAtajosTrasladadas.length = 0;
    document.getElementById("atajos-herramientas")?.replaceChildren();
}

function cargarPreferenciasAtajos() {
    if(!auth.currentUser) return;
    const clave = claveAtajosAdmin();
    if(atajosAdminCuenta === clave) return;
    atajosAdminCuenta = clave;
    try {
        const guardados = JSON.parse(localStorage.getItem(clave) || "[]");
        atajosAdminMemoria = new Set(Array.isArray(guardados) ? guardados.filter(x => typeof x === "string") : []);
    } catch(error) { atajosAdminMemoria = new Set(); }
}

function mostrarTarjetasAtajos() {
    const destino = document.getElementById("atajos-herramientas");
    if(!destino || !esAdministradorActual() || !auth.currentUser) return;
    cargarPreferenciasAtajos();
    inicializarSeccionesAdminPlegables();
    const tarjetas = tarjetasParaAtajosAdmin().filter(t => atajosAdminMemoria.has(t.id));
    if(!tarjetas.length) {
        const ayuda = document.createElement("p");
        ayuda.textContent = "No tienes atajos seleccionados. Agrégalos desde Administración.";
        destino.append(ayuda);
        return;
    }
    tarjetas.forEach(({id}) => {
        const tarjeta = document.getElementById(id);
        if(!tarjeta) return;
        const lugar = document.createComment("ubicación de " + id);
        tarjeta.replaceWith(lugar);
        tarjetasAtajosTrasladadas.push({tarjeta, lugar});
        destino.append(tarjeta);
    });
}

function renderAtajosAdmin() {
    if(!esAdministradorActual() || !auth.currentUser) return;
    const opciones = document.getElementById("admin-atajos-opciones");
    if(!opciones) return;
    cargarPreferenciasAtajos();
    opciones.replaceChildren();
    tarjetasParaAtajosAdmin().forEach(t => {
        const etiqueta = document.createElement("label");
        const casilla = document.createElement("input");
        casilla.type = "checkbox";
        casilla.checked = atajosAdminMemoria.has(t.id);
        casilla.onchange = () => {
            if(casilla.checked) atajosAdminMemoria.add(t.id);
            else atajosAdminMemoria.delete(t.id);
            try { localStorage.setItem(claveAtajosAdmin(), JSON.stringify([...atajosAdminMemoria])); } catch(error) {}
        };
        etiqueta.append(casilla, document.createTextNode(t.nombre));
        opciones.append(etiqueta);
    });
}

function tipoComunicadoDeSeccion(id) {
    return id === "eventos" ? "evento" : "anuncio";
}

function seccionEditorComunicadoActual() {
    return document.getElementById("admin-com-form")?.parentElement?.id === "com-composer-slot-events"
        ? "eventos"
        : "comunicados";
}

function actualizarPresentacionEditorComunicado(tipo) {
    const esEvento = tipo === "evento";
    const editando = Boolean(document.getElementById("com-edit-id")?.value);
    const titulo = document.getElementById("com-composer-summary-title");
    const ayuda = document.getElementById("com-composer-summary-help");
    const icono = document.getElementById("com-composer-summary-icon");
    if(titulo) titulo.textContent = `${editando ? "Editar" : "Crear"} ${esEvento ? "evento" : "anuncio"}`;
    if(ayuda) ayuda.textContent = esEvento
        ? "Publica los datos del evento y recibe las respuestas de asistencia."
        : "Publica información para los equipos seleccionados.";
    if(icono) icono.className = esEvento ? "fa-solid fa-calendar-check" : "fa-solid fa-bullhorn";
}

function prepararEditorComunicadoParaSeccion(id) {
    if(id !== "comunicados" && id !== "eventos") return;
    const panel = document.getElementById("admin-com-form");
    const formulario = document.getElementById("com-editor-form");
    const destino = document.getElementById(id === "eventos" ? "com-composer-slot-events" : "com-composer-slot-home");
    if(!panel || !formulario || !destino) return;

    const tipo = tipoComunicadoDeSeccion(id);
    const editId = document.getElementById("com-edit-id").value;
    const comunicadoEditado = editId ? allComunicados.find(item => item.id === editId) : null;
    if(comunicadoEditado && normalizarTipoComunicado(comunicadoEditado) !== tipo) {
        formulario.reset();
        document.getElementById("com-edit-id").value = "";
        document.getElementById("com-cancelar-edicion").hidden = true;
        document.querySelectorAll('input[name="dest-color"]').forEach(casilla => { casilla.checked = casilla.value === "Todos"; });
        panel.open = false;
    }

    if(panel.parentElement !== destino) destino.appendChild(panel);
    cambiarTipoComunicado(tipo);
    actualizarPresentacionEditorComunicado(tipo);
}

function showSection(id) {
    restaurarTarjetasAtajos();
    const rango = obtenerRangoActual();
    // Perfil solo se abre para completar datos obligatorios durante el ingreso.
    if(id === 'perfil' && !currentUserData) return;
    if(id === 'perfil' && currentUserData.doc && currentUserData.tel && currentUserData.nacimiento) id = 'comunicados';
    if(id === 'boletas-ins') id = 'boletas-list';
    if(id === 'atajos' && rango !== 'Administrador') id = 'resumen';
    if(rango === 'Recreador' && (id === 'resumen' || id === 'administracion')) id = 'boletas-list';
    if(rango !== 'Recreador' && rango !== 'Administrador' && id === 'administracion') id = 'resumen';

    prepararSeccionResumen();
    document.querySelectorAll('.section-content').forEach(s => s.style.display = 'none');
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    const target = document.getElementById('sec-' + id);
    if(target) target.style.display = 'block';
    const nav = document.getElementById('nav-' + id);
    if(nav) nav.classList.add('active');
    prepararEditorComunicadoParaSeccion(id);

    if(id === 'atajos') mostrarTarjetasAtajos();
    if(id === 'administracion' || id === 'atajos') {
        if(id === 'administracion') {
            inicializarSeccionesAdminPlegables();
            renderAtajosAdmin();
        }
        listenCatalogoBoletasVirtuales();
        cargarGaleriaPublica(true);
        cargarConfiguracionPaginaPublica(true);
        cargarEquipoVerde(true);
        cargarMuestrasEquipoVerde(true);
        cargarResultadoSorteoAdmin();
    } else {
        detenerCatalogoBoletasVirtuales();
    }
    if(id === 'resumen' && puedeGestionarPagosActual()) listenPagosPendientes();
    else detenerEscuchadoresPagosAdministracion();
    if(auth.currentUser && currentUserData) {
        sincronizarEscuchadorIdentidadesEventos();
        renderComunicados();
    }
}

async function registrarConCodigo() {
    if(registroEnCurso) return;
    const form = document.getElementById("auth-register");
    if(!form.reportValidity()) return;
    const anterior = auth.currentUser;
    if(anterior && estadoPerfil !== "falta") { reintentarPerfil(); return; }
    const campo = id => document.getElementById(id);
    const nombre = campo("reg-nombre").value.trim(), apellido = campo("reg-apellido").value.trim();
    const equipoElegido = campo("reg-color").value;
    const clave = anterior ? "" : campo("reg-pass").value;
    const codigo = campo("reg-invite").value.trim(); // Conservar exactamente el código del coordinador.
    const correo = normalizarEmailCuenta(anterior?.email || campo("reg-email").value);
    if(!nombre || !apellido || nombre.length > 80 || apellido.length > 80)
        return avisoAcceso("Escribe tu nombre y apellido, de hasta 80 caracteres cada uno.", "error");
    if(codigo.length < 4) return avisoAcceso("El código de invitación debe tener al menos 4 caracteres.", "error");
    if(!equipoElegido) return avisoAcceso("Selecciona tu equipo.", "error");
    if(navigator.onLine === false) return avisoAcceso("Conéctate a internet para guardar tu registro. Tus datos siguen en el formulario.", "error");

    const liberar = bloquearEnvioAcceso("auth-register-submit", "Comprobando…");
    if(!liberar) return;
    registroEnCurso = true;
    correoDelAlta = correo;
    let etapa = "equipos", mensaje = "";
    try {
        avisoAcceso("Comprobando que tu equipo sigue activo…");
        const equiposDoc = await esperarAcceso(db.collection("configuracion").doc("equipos").get({source:"server"}));
        const equiposAhora = aplicarDocumentoEquipos(equiposDoc);
        const color = equiposAhora.find(equipo => normalizarClaveColor(equipo) === normalizarClaveColor(equipoElegido));
        if(!color) throw Object.assign(new Error("Ese equipo ya no está activo. Selecciona uno de la lista actualizada."), {code:"acceso/equipo"});
        if(anterior ? auth.currentUser?.uid !== anterior.uid : Boolean(auth.currentUser))
            throw Object.assign(new Error("La sesión cambió. Vuelve a ingresar con tu cuenta."), {code:"acceso/sesion"});
        etapa = "cuenta";
        avisoAcceso(anterior ? "Comprobando tu sesión…" : "Creando tu cuenta…");
        const user = anterior || (await esperarAcceso(auth.createUserWithEmailAndPassword(correo, clave))).user;
        limpiarCredencialesAcceso();
        etapa = "perfil";
        await esperarAcceso(user.getIdToken());
        if(auth.currentUser?.uid !== user.uid) throw Object.assign(new Error("La sesión cambió. Ingresa de nuevo."), {code:"acceso/sesion"});
        avisoAcceso("Guardando tu perfil…");
        const ref = db.collection("usuarios").doc(user.email);
        await esperarAcceso(db.runTransaction(async tx => {
            if(auth.currentUser?.uid !== user.uid) throw Object.assign(new Error("La sesión cambió. Ingresa de nuevo."), {code:"acceso/sesion"});
            const snap = await tx.get(ref);
            if(!snap.exists) tx.set(ref, { nombre, apellido, color, creado: fechaServidor(),
                rango:"Recreador", inscripcion:"NO", codigoInvitacion:codigo });
        }));
        detalleAlta = "";
    } catch(err) {
        if(esLimiteTemporalAuth(err)) mensaje = etapa === "cuenta"
            ? "Firebase pausó temporalmente la creación de cuentas desde esta conexión (429). Espera antes de volver a intentar y evita repetir el registro. No es un error de las reglas de Firestore. Si necesitas muchas altas hoy, el administrador puede programar un aumento temporal del límite en Firebase Authentication."
            : "Firebase limitó temporalmente las solicitudes desde esta conexión (429). Espera antes de volver a intentarlo.";
        else if(esLimiteFirestore(err)) mensaje = etapa === "perfil"
            ? "La cuenta de acceso pudo crearse, pero Firestore no pudo guardar el perfil porque el proyecto alcanzó un límite temporal o diario. No vuelvas a crear la cuenta: ingresa con el mismo correo y completa el registro cuando se restablezca el servicio."
            : "Firestore alcanzó un límite temporal o diario del proyecto. No se creó una cuenta nueva; espera a que se restablezca el servicio y vuelve a intentarlo.";
        else if(esErrorRedAcceso(err)) mensaje = etapa === "cuenta"
            ? "No pudimos confirmar si la cuenta se creó. Comprueba internet e intenta ingresar con este mismo correo."
            : "No pudimos confirmar el registro. Comprueba tu conexión y reintenta con el mismo correo.";
        else if(String(err?.code || "").includes("permission-denied")) mensaje = etapa === "perfil"
            ? "Firebase rechazó el perfil. Confirma que estén publicadas las reglas compatibles con v3.16.2 o posterior y que el código de invitación siga activo y esté escrito exactamente igual."
            : "Firebase no permitió consultar los equipos. Confirma que estén publicadas las reglas compatibles con v3.16.2 o posterior y vuelve a intentarlo.";
        else if(err.code === "auth/email-already-in-use") {
            campo("login-email").value = correo;
            toggleAuth("login");
            mensaje = "Este correo ya tiene una cuenta. Ingresa para continuar tu registro o pulsa «Olvidé mi contraseña».";
        } else mensaje = obtenerMensajeError(err);
        detalleAlta = mensaje;
        avisoAcceso(mensaje, "error");
    } finally {
        registroEnCurso = false;
        correoDelAlta = "";
        liberar();
        if(auth.currentUser && normalizarEmailCuenta(auth.currentUser.email) === correo) iniciarCargaPerfil();
    }
}

function crearControlAvisoWhatsappBoleta(boleta = {}) {
    const telefono = normalizarWhatsappConsulta(boleta.t || boleta.whatsapp);
    const telefonoVisible = escaparHTML(telefono || boleta.t || boleta.whatsapp || "---");
    const pendiente = boleta.estado !== "Activa";
    if(!puedeEnviarAvisosWhatsapp() || !pendiente || !boleta.id || !/^\d{10}$/.test(telefono)) {
        return `<span class="ticket-list-phone-plain">${telefonoVisible}</span>`;
    }

    const boletaIdEvento = codificarDatoEvento(boleta.id);
    return `<button type="button" class="ticket-list-whatsapp ticket-list-whatsapp-notice" onclick="enviarAvisoWhatsappBoletaPendiente(decodeURIComponent('${boletaIdEvento}'))" title="Enviar aviso profesional de pago pendiente" aria-label="Enviar aviso de pago pendiente al WhatsApp ${telefonoVisible}">
        <i class="fa-brands fa-whatsapp"></i>
        <span>${telefonoVisible}</span>
        <small>AVISAR</small>
    </button>`;
}

function renderBoletas() {
    if(!currentUserData) return;
    const email = auth.currentUser.email;
    const r = (email === ADMIN_EMAIL) ? "Administrador" : (currentUserData.rango || "Recreador");
    const esAdmin = (r === "Administrador"), esCGeneral = (r === "Coordinador General"), esCoordinador = (r === "Coordinador"), esRecreador = (r === "Recreador");
    
    const filterCol = document.getElementById('filter-color').value;
    const filterEst = 'Todos';
    const encabezado = document.getElementById('lista-boletas-head-row');

    if(esRecreador) {
        if(encabezado) {
            encabezado.innerHTML = `
                <th>N° Boleta</th>
                <th>Comprador</th>
                <th>WhatsApp</th>
                <th>Estado</th>`;
        }

        const boletasPropias = allBoletas.filter(boleta => boleta.vendedor === email);
        const boletasMostradas = boletasPropias.filter(boleta => {
            if(filterEst === "Activa") return boleta.estado === "Activa";
            if(filterEst === "Pendiente") return boleta.estado !== "Activa";
            return true;
        });
        const numerosVendidos = new Set(
            boletasPropias
                .map(boleta => String(boleta.n || "").trim())
                .filter(Boolean)
        );

        let htmlBoletasPropias = "";
        boletasMostradas.forEach(boleta => {
            const numero = escaparHTML(boleta.n || "---");
            const comprador = escaparHTML(boleta.c || boleta.comprador || "---");
            const activa = boleta.estado === "Activa";
            const contactoWhatsapp = crearControlAvisoWhatsappBoleta(boleta);
            const estado = activa ? "Activa" : "Pendiente";
            const colorEstado = activa ? "var(--success-text)" : "var(--warning-text)";

            htmlBoletasPropias += `
                <tr>
                    <td style="font-weight:900; color:var(--accent);">${numero}</td>
                    <td style="font-weight:800; color:var(--text-main);">${comprador}</td>
                    <td><span class="ticket-list-contact">${contactoWhatsapp}</span></td>
                    <td style="font-weight:900; color:${colorEstado};">${estado}</td>
                </tr>`;
        });

        if(!htmlBoletasPropias) {
            const mensaje = boletasPropias.length
                ? "No tienes boletas con el estado seleccionado."
                : "Todavía no tienes boletas registradas.";
            htmlBoletasPropias = `<tr><td colspan="4" style="padding:24px; color:var(--text-muted); font-weight:800;">${mensaje}</td></tr>`;
        }

        document.getElementById('lista-boletas-body').innerHTML = htmlBoletasPropias;
        const conteo = document.getElementById('conteo-boletas-total');
        if(conteo) conteo.innerText = filterEst === "Todos"
            ? `Total boletas: ${boletasPropias.length}`
            : `Boletas mostradas: ${boletasMostradas.length} de ${boletasPropias.length}`;
        actualizarListaEntregadasVisual(numerosVendidos);
        return;
    }

    if(encabezado) {
        encabezado.innerHTML = `
            <th>N°</th>
            <th>Equipo</th>
            <th>Recreador</th>
            <th>Entregadas</th>
            <th>Vendidas</th>
            <th>Acción</th>`;
    }

    const mapaColor = {}; 
    const mapaEntregadas = {};
    const mapaRecreadores = Object.create(null); 
    const mapaCodigos = {};
    const mapaNombres = {}; // NUEVO: Mapa para guardar los nombres del perfil

    allUsers.forEach(u => {
        mapaColor[u.id] = u.color || 'Gris';
        mapaEntregadas[u.id] = u.boletasEntregadas || [];
        mapaCodigos[u.id] = u.codigoInvitacion || '---';
        // NUEVO: Guardamos el nombre y apellido registrado en el perfil
        mapaNombres[u.id] = obtenerNombreCompletoUsuario(u);
    });
    
    let contadorTotal = 0, activas = 0, pendientes = 0;
    let boletasPorEquipo = Object.create(null);
    let setBoletasVendidasGlobal = new Set();

    allBoletas.forEach(b => {
        const codigoVendedor = mapaCodigos[b.vendedor] || '---';
        
        if (filtroCodigoGlobal !== "Todos" && codigoVendedor !== filtroCodigoGlobal) return;

        const col = mapaColor[b.vendedor] || 'Gris';
        if(b.n) setBoletasVendidasGlobal.add(b.n.toString());

        // MODIFICACIÓN APLICADA: Agrupa usando el nombre del perfil (mapaNombres) o 'Sin Nombre' si no hay.
        const recKey = b.vendedor || `sin-vendedor:${b.id}`;
        
        if(!mapaRecreadores[recKey]) {
            mapaRecreadores[recKey] = { 
                nombre: mapaNombres[b.vendedor] || b.recreador || "Sin Nombre",
                color: col, 
                total: 0, 
                activas: 0, 
                pendientes: 0, 
                ids: [], 
                emailVendedor: b.vendedor,
                entregadas: mapaEntregadas[b.vendedor] ? mapaEntregadas[b.vendedor].length : 0,
                fechaVenta: convertirFechaFirestore(b.creado)?.toLocaleDateString() || '---'
            };
        }

        contadorTotal++;
        if(b.estado === 'Activa') { activas++; mapaRecreadores[recKey].activas++; } 
        else { pendientes++; mapaRecreadores[recKey].pendientes++; }
        
        mapaRecreadores[recKey].total++;
        mapaRecreadores[recKey].ids.push(b);

        if(!boletasPorEquipo[col]) boletasPorEquipo[col] = { total: 0, activas: 0, pendientes: 0 };
        boletasPorEquipo[col].total++;
        if(b.estado === 'Activa') boletasPorEquipo[col].activas++; else boletasPorEquipo[col].pendientes++;
    });

    let index = 1;
    let htmlBoletas = "";
    
    for (let nombre in mapaRecreadores) {
        const data = mapaRecreadores[nombre];
        if(!(esAdmin || esCGeneral || esCoordinador) && data.emailVendedor !== email) continue;
        if(filterCol !== "Todos" && data.color !== filterCol) continue;
        
        if(filterEst === "Activa" && data.activas === 0) continue;
        if(filterEst === "Pendiente" && data.pendientes === 0) continue;

        const nombreSeguro = escaparHTML(String(data.nombre).toUpperCase());
        const nombreEvento = codificarDatoEvento(data.emailVendedor);
        const colorTextoSeguro = escaparHTML(data.color);
        const colorVisualSeguro = obtenerColorVisualEquipo(data.color);

        const accionHtml = (esAdmin) 
            ? `<td><button class="btn-status btn-delete" style="padding: 4px 8px; font-size: 0.5rem;" onclick="eliminarTodosRegistrosRecreador(decodeURIComponent('${nombreEvento}'))"><i class="fa-solid fa-trash"></i></button></td>`
            : `<td><span class="badge-rango" style="background:rgba(255,255,255,0.05); font-size:0.5rem;">${data.emailVendedor === email ? 'MIS VENTAS' : 'REGISTRO'}</span></td>`;

        htmlBoletas += `
            <tr>
                <td style="font-weight:800;">${index++}</td>
                <td><span class="team-dot" style="background:${colorVisualSeguro}"></span> ${colorTextoSeguro}</td>
                <td style="font-weight:800; color:var(--accent); cursor:pointer; text-decoration:underline;" onclick="abrirGestionBoletas(decodeURIComponent('${nombreEvento}'))">
                    ${nombreSeguro}
                </td>
                <td style="font-weight:800; color:#6366f1;">${data.entregadas}</td>
                <td><b>${data.total}</b> (A:${data.activas} | P:${data.pendientes})</td>
                ${accionHtml}
            </tr>`;
    }

    document.getElementById('lista-boletas-body').innerHTML = htmlBoletas;
    if(document.getElementById('conteo-boletas-total')) document.getElementById('conteo-boletas-total').innerText = "Total boletas: " + contadorTotal + " · Recreadores: " + (index - 1);
    actualizarListaEntregadasVisual(setBoletasVendidasGlobal);
    
    if(esAdmin || esCGeneral || esCoordinador) {
        if(document.getElementById('admin-tot-boletas')) document.getElementById('admin-tot-boletas').innerText = contadorTotal;
        if(document.getElementById('admin-tot-activas')) document.getElementById('admin-tot-activas').innerText = activas;
        if(document.getElementById('admin-tot-pendientes')) document.getElementById('admin-tot-pendientes').innerText = pendientes;
        
        let htmlBoletasE = "<p class='mini-title'>BOLETAS POR EQUIPO</p>";
        for(let eq in boletasPorEquipo) {
            htmlBoletasE += `<div class='summary-row'><span>${escaparHTML(eq)}</span><b>${boletasPorEquipo[eq].total} (A:${boletasPorEquipo[eq].activas})</b></div>`;
        }
        if(document.getElementById('resumen-boletas-equipos')) document.getElementById('resumen-boletas-equipos').innerHTML = htmlBoletasE;
    
    }

}

function puedeGestionarComunicadosActual() {
    return puedeGestionarPagosActual();
}

function sincronizarEscuchadorIdentidadesEventos() {
    const eventosAbiertos = document.getElementById("sec-eventos")?.style.display === "block";
    if(puedeGestionarComunicadosActual() && eventosAbiertos && !unsubscribeIdentidadesEventos) {
        unsubscribeIdentidadesEventos = db.collection("usuarios_identificadores").onSnapshot(snap => {
            emailsPorUidEventos = new Map();
            snap.forEach(doc => {
                const correo = String(doc.data()?.correo || "").trim();
                if(correo) emailsPorUidEventos.set(doc.id, correo);
            });
            renderComunicados();
        }, error => {
            console.warn("No se pudieron cargar las identidades de respuestas a eventos", error.code);
            if(!errorIdentidadesEventosNotificado && error.code === "permission-denied") {
                errorIdentidadesEventosNotificado = true;
                notify("Publica las reglas Firebase v3.16.5 para consultar los nombres de las personas.");
            }
        });
    } else if((!puedeGestionarComunicadosActual() || !eventosAbiertos) && unsubscribeIdentidadesEventos) {
        unsubscribeIdentidadesEventos();
        unsubscribeIdentidadesEventos = null;
        emailsPorUidEventos = new Map();
        errorIdentidadesEventosNotificado = false;
    }
}

function puedeVerContadorVisualizacionesActual() {
    const rango = obtenerRangoActual();
    return rango === "Administrador" || rango === "Coordinador General";
}

function normalizarTipoComunicado(comunicado = {}) {
    return comunicado.tipo === "evento" ? "evento" : "anuncio";
}

function comunicadoVisibleParaUsuario(comunicado = {}) {
    if(puedeGestionarComunicadosActual()) return true;
    const destinatarios = Array.isArray(comunicado.destinatarios) ? comunicado.destinatarios : ["Todos"];
    if(destinatarios.includes("Todos")) return true;
    const equipoActual = normalizarClaveColor(currentUserData?.color);
    return destinatarios.some(equipo => normalizarClaveColor(equipo) === equipoActual);
}

function formatearFechaComunicado(valor) {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(valor || ""))) return "---";
    const [anio, mes, dia] = String(valor).split("-").map(Number);
    return new Intl.DateTimeFormat("es-CO", { day:"2-digit", month:"short", year:"numeric" }).format(new Date(anio, mes - 1, dia));
}

function formatearPagoComunicado(valor) {
    const total = Number(valor);
    return Number.isFinite(total) && total >= 0
        ? new Intl.NumberFormat("es-CO", { style:"currency", currency:"COP", maximumFractionDigits:0 }).format(total)
        : "$0";
}

function obtenerFechaLimiteRespuestaEvento(comunicado = {}) {
    return convertirFechaFirestore(comunicado.respuestaHasta);
}

function formatearFechaHoraEvento(valor, alternativa = "Sin fecha límite") {
    const fecha = convertirFechaFirestore(valor);
    if(!fecha) return alternativa;
    return new Intl.DateTimeFormat("es-CO", {
        day:"2-digit", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit"
    }).format(fecha);
}

function formatearFechaHoraEventoParaInput(valor) {
    const fecha = convertirFechaFirestore(valor);
    if(!fecha) return "";
    const local = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
}

function obtenerInicioEvento(comunicado = {}) {
    const fecha = String(comunicado.fechaInicio || "");
    const hora = String(comunicado.horaInicio || "");
    if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !/^\d{2}:\d{2}$/.test(hora)) return null;
    const inicio = new Date(`${fecha}T${hora}:00`);
    return Number.isNaN(inicio.getTime()) ? null : inicio;
}

function eventoAceptaRespuestas(comunicado = {}, ahora = Date.now()) {
    const limite = obtenerFechaLimiteRespuestaEvento(comunicado);
    return !limite || limite.getTime() >= ahora;
}

function programarActualizacionDisponibilidadEventos(eventos = []) {
    if(temporizadorDisponibilidadEventos) clearTimeout(temporizadorDisponibilidadEventos);
    temporizadorDisponibilidadEventos = null;
    const ahora = Date.now();
    const siguiente = eventos
        .map(obtenerFechaLimiteRespuestaEvento)
        .filter(fecha => fecha && fecha.getTime() > ahora)
        .reduce((menor, fecha) => Math.min(menor, fecha.getTime()), Infinity);
    if(!Number.isFinite(siguiente)) return;
    const espera = Math.max(1000, Math.min(60000, siguiente - ahora + 500));
    temporizadorDisponibilidadEventos = setTimeout(renderComunicados, espera);
}

function normalizarPagoTotalEvento(valor) {
    const digitos = String(valor ?? "").replace(/\D/g, "");
    if(!digitos) return NaN;
    const total = Number(digitos);
    return Number.isSafeInteger(total) ? total : NaN;
}

function formatearCampoPagoEvento(campo) {
    if(!campo) return;
    const total = normalizarPagoTotalEvento(campo.value);
    campo.value = Number.isSafeInteger(total)
        ? new Intl.NumberFormat("es-CO", { maximumFractionDigits:0 }).format(total)
        : "";
}

function obtenerMetricasComunicado(id) {
    return metricasComunicados.get(id) || { vistos:0, asisten:0, noAsisten:0, miRespuesta:"", vistosIds:[], asistenIds:[], noAsistenIds:[], cargado:false };
}

function detenerMetricasComunicados() {
    unsubscribeMetricasComunicados.forEach(cancelar => cancelar());
    unsubscribeMetricasComunicados.clear();
    metricasComunicados.clear();
    comunicadosVistosSesion.clear();
    respuestasEventosEnCurso.clear();
    if(observerComunicados) observerComunicados.disconnect();
    observerComunicados = null;
    if(temporizadorDisponibilidadEventos) clearTimeout(temporizadorDisponibilidadEventos);
    temporizadorDisponibilidadEventos = null;
    errorMetricasComunicadosNotificado = false;
}

function escucharMetricasComunicado(id) {
    if(!auth.currentUser || unsubscribeMetricasComunicados.has(id)) return;
    const uid = auth.currentUser.uid;
    const mostrarIdentidades = puedeGestionarComunicadosActual();
    const respuestasRef = db.collection("comunicados").doc(id).collection("respuestas");
    const actualizarMetricas = snapshot => {
        const metricas = { vistos:0, asisten:0, noAsisten:0, miRespuesta:"", vistosIds:[], asistenIds:[], noAsistenIds:[], cargado:true };
        // El personal solo necesita su respuesta individual. Descargar todas las
        // respuestas de cada evento multiplicaba las lecturas por cada usuario.
        const documentos = mostrarIdentidades
            ? snapshot.docs
            : snapshot.exists ? [{ id:uid, data:() => snapshot.data() }] : [];
        documentos.forEach(documento => {
            const respuesta = documento.data() || {};
            if(respuesta.visto === true) {
                metricas.vistos++;
                if(mostrarIdentidades) metricas.vistosIds.push(documento.id);
            }
            if(respuesta.respuesta === "asiste") {
                metricas.asisten++;
                if(mostrarIdentidades) metricas.asistenIds.push(documento.id);
            }
            if(respuesta.respuesta === "no_asiste") {
                metricas.noAsisten++;
                if(mostrarIdentidades) metricas.noAsistenIds.push(documento.id);
            }
            if(documento.id === uid) metricas.miRespuesta = ["asiste", "no_asiste"].includes(respuesta.respuesta) ? respuesta.respuesta : "";
        });
        metricasComunicados.set(id, metricas);
        renderComunicados();
    };
    const manejarErrorMetricas = error => {
        metricasComunicados.set(id, { vistos:0, asisten:0, noAsisten:0, miRespuesta:"", vistosIds:[], asistenIds:[], noAsistenIds:[], cargado:true });
        renderComunicados();
        console.warn("No se pudieron cargar las métricas del comunicado", id, error.code);
        if(!errorMetricasComunicadosNotificado && puedeGestionarComunicadosActual()) {
            errorMetricasComunicadosNotificado = true;
            notify("Publica las reglas incluidas en esta versión para activar vistas y asistencias.");
        }
    };
    const cancelar = mostrarIdentidades
        ? respuestasRef.onSnapshot(actualizarMetricas, manejarErrorMetricas)
        : respuestasRef.doc(uid).onSnapshot(actualizarMetricas, manejarErrorMetricas);
    unsubscribeMetricasComunicados.set(id, cancelar);
}

function sincronizarMetricasComunicados(comunicadosVisibles) {
    const eventosAbiertos = document.getElementById("sec-eventos")?.style.display === "block";
    const ids = new Set(eventosAbiertos
        ? comunicadosVisibles.filter(comunicado => normalizarTipoComunicado(comunicado) === "evento").map(comunicado => comunicado.id)
        : []);
    unsubscribeMetricasComunicados.forEach((cancelar, id) => {
        if(ids.has(id)) return;
        cancelar();
        unsubscribeMetricasComunicados.delete(id);
        metricasComunicados.delete(id);
    });
    ids.forEach(escucharMetricasComunicado);
}

async function registrarVistaComunicado(id) {
    const usuario = auth.currentUser;
    if(!usuario || !currentUserData) return;
    const clave = `${usuario.uid}:${id}`;
    if(comunicadosVistosSesion.has(clave)) return;
    comunicadosVistosSesion.add(clave);
    const referencia = db.collection("comunicados").doc(id).collection("respuestas").doc(usuario.uid);
    try {
        await db.runTransaction(async transaction => {
            const documento = await transaction.get(referencia);
            if(documento.exists && documento.data().visto === true) return;
            const datos = { visto:true, actualizado:fechaServidor() };
            if(!documento.exists) datos.respuesta = "";
            transaction.set(referencia, datos, { merge:true });
        });
    } catch(error) {
        comunicadosVistosSesion.delete(clave);
        console.warn("No se pudo registrar la vista", id, error.code);
    }
}

function observarComunicadosVisibles() {
    if(observerComunicados) observerComunicados.disconnect();
    const tarjetas = [...document.querySelectorAll(".com-card[data-com-id], .events-admin-event[data-com-id]")];
    if(typeof IntersectionObserver !== "function") {
        tarjetas.forEach(tarjeta => registrarVistaComunicado(tarjeta.dataset.comId));
        return;
    }
    observerComunicados = new IntersectionObserver(entradas => {
        entradas.forEach(entrada => {
            if(!entrada.isIntersecting || entrada.intersectionRatio < 0.35) return;
            registrarVistaComunicado(entrada.target.dataset.comId);
            observerComunicados?.unobserve(entrada.target);
        });
    }, { threshold:[0.35] });
    tarjetas.forEach(tarjeta => observerComunicados.observe(tarjeta));
}

async function responderAsistenciaComunicado(id, respuesta) {
    if(!["asiste", "no_asiste"].includes(respuesta)) return;
    if(respuestasEventosEnCurso.has(id)) return;
    const usuario = auth.currentUser;
    const comunicado = allComunicados.find(item => item.id === id);
    if(!usuario || !currentUserData) return notify("Inicia sesión para responder.");
    if(!comunicado || normalizarTipoComunicado(comunicado) !== "evento" || !comunicadoVisibleParaUsuario(comunicado)) {
        return notify("Este evento ya no está disponible para tu equipo.");
    }
    if(!eventoAceptaRespuestas(comunicado)) return notify("El plazo para responder este evento ya terminó.");
    const metricasActuales = obtenerMetricasComunicado(id);
    if(metricasActuales.miRespuesta) return notify("Ya registraste tu respuesta para este evento.");
    const referencia = db.collection("comunicados").doc(id).collection("respuestas").doc(usuario.uid);
    const liberar = bloquearBotonActual("GUARDANDO…");
    respuestasEventosEnCurso.add(id);
    try {
        await referencia.set({ visto:true, respuesta, actualizado:fechaServidor() }, { merge:true });
        comunicadosVistosSesion.add(`${usuario.uid}:${id}`);
        metricasComunicados.set(id, {
            ...metricasActuales,
            miRespuesta:respuesta,
            asisten:metricasActuales.asisten + (respuesta === "asiste" ? 1 : 0),
            noAsisten:metricasActuales.noAsisten + (respuesta === "no_asiste" ? 1 : 0)
        });
        renderComunicados();
        notify(respuesta === "asiste" ? "✅ Confirmaste tu asistencia" : "Respuesta guardada: no asistiré");
    } catch(error) {
        manejarError(error, "No se pudo guardar tu respuesta");
    } finally {
        respuestasEventosEnCurso.delete(id);
        liberar();
    }
}

function ordenarEventosPorInicio(a, b) {
    const inicioA = obtenerInicioEvento(a)?.getTime() || Number.MAX_SAFE_INTEGER;
    const inicioB = obtenerInicioEvento(b)?.getTime() || Number.MAX_SAFE_INTEGER;
    return inicioA - inicioB;
}

function renderEventoGuardado(comunicado) {
    const estado = comunicado.estadoEvento === "Confirmado" ? "CONFIRMADO" : "POR CONFIRMAR";
    const enlace = obtenerUrlHttpSegura(comunicado.linkDoc);
    const documento = enlace ? `<a href="${escaparHTML(enlace)}" target="_blank" rel="noopener noreferrer" class="com-doc-link"><i class="fa-solid fa-paperclip"></i> Abrir enlace o documento</a>` : "";
    return `<article class="events-saved-item">
        <div class="events-saved-item-header"><h4>${escaparHTML(comunicado.titulo || "Evento")}</h4><span class="events-saved-item-status">${estado}</span></div>
        <p class="events-saved-item-message">${escaparHTML(comunicado.mensaje || "")}</p>
        <div class="events-saved-item-data">
            <span>Fecha<strong>${escaparHTML(formatearFechaComunicado(comunicado.fechaInicio))} – ${escaparHTML(formatearFechaComunicado(comunicado.fechaFin))}</strong></span>
            <span>Hora de inicio<strong>${escaparHTML(comunicado.horaInicio || "Por definir")}</strong></span>
            <span>Ubicación<strong>${escaparHTML(comunicado.ubicacion || "Por definir")}</strong></span>
            <span>Punto de encuentro<strong>${escaparHTML(comunicado.puntoEncuentro || "Por definir")}</strong></span>
            <span>Pago total<strong>${escaparHTML(formatearPagoComunicado(comunicado.pagoTotal))}</strong></span>
        </div>${documento}
    </article>`;
}

function obtenerPerfilesPorUidEvento() {
    const perfiles = new Map();
    const perfilesPorCorreo = new Map();
    (Array.isArray(allUsers) ? allUsers : []).forEach(perfil => {
        const correo = normalizarEmailCuenta(perfil?.id || perfil?.email);
        if(correo) perfilesPorCorreo.set(correo, perfil);
    });
    if(puedeGestionarComunicadosActual()) emailsPorUidEventos.forEach((correo, uid) => {
        const perfil = perfilesPorCorreo.get(normalizarEmailCuenta(correo));
        if(perfil) perfiles.set(uid, perfil);
    });
    const usuario = auth.currentUser;
    if(usuario?.uid && currentUserData) perfiles.set(usuario.uid, { ...currentUserData, email:usuario.email });
    return perfiles;
}

function renderListaPersonasEvento(comunicadoId, tipo, titulo, icono, ids = [], abiertas = new Set()) {
    const perfiles = obtenerPerfilesPorUidEvento();
    const personas = [...new Set(ids.map(uid => String(uid || "").trim()).filter(Boolean))].map((uid, indice) => {
        const perfil = perfiles.get(uid);
        return perfil
            ? { nombre:obtenerNombreCompletoUsuario(perfil, "Perfil sin nombre"), equipo:String(perfil.color || "").trim(), pendiente:false }
            : { nombre:`Usuario pendiente de identificar ${indice + 1}`, equipo:"", pendiente:true };
    }).sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity:"base" }));
    const filas = personas.length
        ? personas.map(persona => `<li><span>${escaparHTML(persona.nombre)}</span>${persona.equipo ? `<small>${escaparHTML(persona.equipo)}</small>` : ""}</li>`).join("")
        : `<li class="events-admin-person-empty">Todavía no hay personas en esta lista.</li>`;
    const nota = personas.some(persona => persona.pendiente)
        ? `<p class="events-admin-identity-note">El nombre aparecerá cuando esa persona ingrese una vez con la aplicación actualizada.</p>`
        : "";
    const clavePanel = `${comunicadoId}:${tipo}`;
    return `<details class="events-admin-people-list is-${tipo}" data-com-event-id="${escaparHTML(comunicadoId)}" data-com-people-kind="${escaparHTML(tipo)}" ${abiertas.has(clavePanel) ? "open" : ""}>
        <summary><span><i class="fa-solid ${icono}" aria-hidden="true"></i>${escaparHTML(titulo)}</span><strong>${personas.length}</strong><i class="fa-solid fa-chevron-down events-admin-list-chevron" aria-hidden="true"></i></summary>
        <div class="events-admin-people-body"><ul>${filas}</ul>${nota}</div>
    </details>`;
}

function renderEventoAdministrador(comunicado, metricas, eventosAbiertos, listasAbiertas) {
    const idEvento = codificarDatoEvento(comunicado.id);
    const estado = comunicado.estadoEvento === "Confirmado" ? "Confirmado" : "Por confirmar";
    const confirmado = estado === "Confirmado";
    const enlace = obtenerUrlHttpSegura(comunicado.linkDoc);
    const documento = enlace ? `<a href="${escaparHTML(enlace)}" target="_blank" rel="noopener noreferrer" class="com-doc-link"><i class="fa-solid fa-paperclip"></i> Abrir enlace o documento</a>` : "";
    const destinatarios = Array.isArray(comunicado.destinatarios) && comunicado.destinatarios.length ? comunicado.destinatarios : ["Todos"];
    const fecha = formatearFechaComunicado(comunicado.fechaInicio);
    const fechaLimite = obtenerFechaLimiteRespuestaEvento(comunicado);
    const estadoRespuesta = !fechaLimite ? "Sin fecha límite" : eventoAceptaRespuestas(comunicado) ? `Respuestas hasta ${formatearFechaHoraEvento(fechaLimite)}` : `Respuestas cerradas · ${formatearFechaHoraEvento(fechaLimite)}`;
    const estadistica = (numero, titulo, icono, tipo) => `<span class="events-admin-stat is-${tipo}" title="${titulo}"><i class="fa-solid ${icono}" aria-hidden="true"></i><strong>${numero}</strong><small>${titulo}</small></span>`;
    const lists = [
        renderListaPersonasEvento(comunicado.id, "vistos", "Lo vieron", "fa-eye", metricas.vistosIds || [], listasAbiertas),
        renderListaPersonasEvento(comunicado.id, "asisten", "Asistirán", "fa-user-check", metricas.asistenIds || [], listasAbiertas),
        renderListaPersonasEvento(comunicado.id, "no-asisten", "No asistirán", "fa-user-xmark", metricas.noAsistenIds || [], listasAbiertas)
    ].join("");
    const acciones = `<div class="events-admin-actions" aria-label="Acciones del evento">
        <button type="button" class="com-card-action" onclick="editarComunicado(decodeURIComponent('${idEvento}'))" aria-label="Editar evento" title="Editar evento"><i class="fa-solid fa-pen"></i></button>
        <button type="button" class="com-card-action is-delete" onclick="eliminarComunicado(decodeURIComponent('${idEvento}'))" aria-label="Eliminar evento" title="Eliminar evento"><i class="fa-solid fa-trash"></i></button>
    </div>`;
    return `<article class="events-admin-event" data-com-id="${escaparHTML(comunicado.id)}" style="--event-status-color:${confirmado ? "var(--success)" : "var(--warning)"}">
        <details class="events-admin-disclosure" data-com-event-id="${escaparHTML(comunicado.id)}" ${eventosAbiertos.has(comunicado.id) ? "open" : ""}>
            <summary>
                <span class="events-admin-summary-copy"><strong>${escaparHTML(comunicado.titulo || "Sin título")}</strong><small><span class="com-event-status ${confirmado ? "confirmed" : "pending"}">${escaparHTML(estado.toUpperCase())}</span>${escaparHTML(fecha)} · ${escaparHTML(comunicado.horaInicio || "Hora por definir")}</small></span>
                <span class="events-admin-summary-stats">${estadistica(metricas.vistos, "Vieron", "fa-eye", "vistos")}${estadistica(metricas.asisten, "Asisten", "fa-user-check", "asisten")}${estadistica(metricas.noAsisten, "No asisten", "fa-user-xmark", "no-asisten")}</span>
                <i class="fa-solid fa-chevron-down events-admin-chevron" aria-hidden="true"></i>
            </summary>
            <div class="events-admin-expanded">
                <p class="events-admin-message">${escaparHTML(comunicado.mensaje || "")}</p>
                <div class="com-event-details">
                    <div class="com-event-detail"><i class="fa-solid fa-location-dot"></i><div><span>Ubicación</span><strong>${escaparHTML(comunicado.ubicacion || "Por definir")}</strong></div></div>
                    <div class="com-event-detail"><i class="fa-solid fa-people-group"></i><div><span>Punto de encuentro</span><strong>${escaparHTML(comunicado.puntoEncuentro || "Por definir")}</strong></div></div>
                    <div class="com-event-detail"><i class="fa-regular fa-calendar"></i><div><span>Fecha</span><strong>${escaparHTML(formatearFechaComunicado(comunicado.fechaInicio))} – ${escaparHTML(formatearFechaComunicado(comunicado.fechaFin))}</strong></div></div>
                    <div class="com-event-detail"><i class="fa-regular fa-clock"></i><div><span>Hora de inicio</span><strong>${escaparHTML(comunicado.horaInicio || "Por definir")}</strong></div></div>
                    <div class="com-event-detail is-payment"><i class="fa-solid fa-money-bill-wave"></i><div><span>Pago total</span><strong>${escaparHTML(formatearPagoComunicado(comunicado.pagoTotal))}</strong></div></div>
                    <div class="com-event-detail is-deadline"><i class="fa-solid fa-hourglass-half"></i><div><span>Disponibilidad</span><strong>${escaparHTML(estadoRespuesta)}</strong></div></div>
                </div>
                <p class="com-targets"><i class="fa-solid fa-users"></i> Visible para: ${escaparHTML(destinatarios.join(", "))}</p>
                ${documento}
                <div class="events-admin-people-grid">${lists}</div>
            </div>
        </details>
        ${acciones}
    </article>`;
}

function renderGestionEventos(eventos) {
    return eventos.map(comunicado => {
        const idEvento = codificarDatoEvento(comunicado.id);
        const limite = obtenerFechaLimiteRespuestaEvento(comunicado);
        const estadoRespuesta = !limite
            ? "Sin fecha límite"
            : eventoAceptaRespuestas(comunicado)
                ? `Respuestas hasta ${formatearFechaHoraEvento(limite)}`
                : `Respuestas cerradas · ${formatearFechaHoraEvento(limite)}`;
        return `<div class="events-management-item">
            <span><strong>${escaparHTML(comunicado.titulo || "Evento")}</strong><small>${escaparHTML(estadoRespuesta)}</small></span>
            <div class="events-management-actions">
                <button type="button" class="com-card-action" onclick="editarComunicado(decodeURIComponent('${idEvento}'))" aria-label="Editar evento"><i class="fa-solid fa-pen"></i></button>
                <button type="button" class="com-card-action is-delete" onclick="eliminarComunicado(decodeURIComponent('${idEvento}'))" aria-label="Eliminar evento"><i class="fa-solid fa-trash"></i></button>
            </div>
        </div>`;
    }).join("");
}

function renderComunicados() {
    const contenedorAnuncios = document.getElementById("comunicados-list");
    const contenedorEventos = document.getElementById("eventos-list");
    if((!contenedorAnuncios && !contenedorEventos) || !currentUserData || !auth.currentUser) return;
    const puedeGestionar = puedeGestionarComunicadosActual();
    const esVistaGestionEventos = puedeGestionar;
    const puedeVerVisualizaciones = puedeVerContadorVisualizacionesActual();
    const eventosAbiertos = new Set(Array.from(contenedorEventos?.querySelectorAll(".events-admin-disclosure[open]") || []).map(elemento => elemento.dataset.comEventId));
    const listasAbiertas = new Set(Array.from(contenedorEventos?.querySelectorAll(".events-admin-people-list[open]") || []).map(elemento => `${elemento.dataset.comEventId}:${elemento.dataset.comPeopleKind}`));
    const visibles = allComunicados.filter(comunicadoVisibleParaUsuario);
    sincronizarMetricasComunicados(visibles);
    const anuncios = visibles.filter(comunicado => normalizarTipoComunicado(comunicado) === "anuncio");
    const eventos = visibles.filter(comunicado => normalizarTipoComunicado(comunicado) === "evento");
    const respuestasCargadas = eventos.every(comunicado => metricasComunicados.has(comunicado.id));
    const eventosDisponibles = respuestasCargadas ? eventos
        .filter(comunicado => !obtenerMetricasComunicado(comunicado.id).miRespuesta && eventoAceptaRespuestas(comunicado))
        .sort(ordenarEventosPorInicio) : [];
    const eventosAsiste = respuestasCargadas ? eventos
        .filter(comunicado => obtenerMetricasComunicado(comunicado.id).miRespuesta === "asiste")
        .sort(ordenarEventosPorInicio) : [];
    const eventosNoAsiste = respuestasCargadas ? eventos
        .filter(comunicado => obtenerMetricasComunicado(comunicado.id).miRespuesta === "no_asiste") : [];
    programarActualizacionDisponibilidadEventos(eventos);

    const renderTarjetas = lista => lista.map(comunicado => {
        const idEvento = codificarDatoEvento(comunicado.id);
        const tipo = normalizarTipoComunicado(comunicado);
        const esEvento = tipo === "evento";
        const estado = comunicado.estadoEvento === "Confirmado" ? "Confirmado" : "Por confirmar";
        const confirmado = estado === "Confirmado";
        const enlace = obtenerUrlHttpSegura(comunicado.linkDoc);
        const metricas = obtenerMetricasComunicado(comunicado.id);
        if(esEvento && esVistaGestionEventos) return renderEventoAdministrador(comunicado, metricas, eventosAbiertos, listasAbiertas);
        const destinatarios = Array.isArray(comunicado.destinatarios) && comunicado.destinatarios.length ? comunicado.destinatarios : ["Todos"];
        const fechaPublicacion = convertirFechaFirestore(comunicado.fecha);
        const claseGestion = puedeGestionar ? " has-management" : "";
        const mostrarContadorVisualizaciones = puedeVerVisualizaciones && !esVistaGestionEventos;
        const accionesGestion = puedeGestionar ? `<div class="com-card-actions">
            <button type="button" class="com-card-action" onclick="editarComunicado(decodeURIComponent('${idEvento}'))" aria-label="Editar publicación"><i class="fa-solid fa-pen"></i></button>
            <button type="button" class="com-card-action is-delete" onclick="eliminarComunicado(decodeURIComponent('${idEvento}'))" aria-label="Eliminar publicación"><i class="fa-solid fa-trash"></i></button>
        </div>` : "";
        const estadoHtml = esEvento ? `<span class="com-event-status ${confirmado ? "confirmed" : "pending"}"><i class="fa-solid fa-circle"></i>${escaparHTML(estado.toUpperCase())}</span>` : "";
        const detalles = esEvento ? `<div class="com-event-details">
            <div class="com-event-detail"><i class="fa-solid fa-location-dot"></i><div><span>Ubicación</span><strong>${escaparHTML(comunicado.ubicacion || "Por definir")}</strong></div></div>
            <div class="com-event-detail"><i class="fa-solid fa-people-group"></i><div><span>Punto de encuentro</span><strong>${escaparHTML(comunicado.puntoEncuentro || "Por definir")}</strong></div></div>
            <div class="com-event-detail"><i class="fa-regular fa-calendar"></i><div><span>Fecha</span><strong>${escaparHTML(formatearFechaComunicado(comunicado.fechaInicio))} – ${escaparHTML(formatearFechaComunicado(comunicado.fechaFin))}</strong></div></div>
            <div class="com-event-detail"><i class="fa-regular fa-clock"></i><div><span>Hora de inicio</span><strong>${escaparHTML(comunicado.horaInicio || "Por definir")}</strong></div></div>
            <div class="com-event-detail is-payment"><i class="fa-solid fa-money-bill-wave"></i><div><span>Pago total</span><strong>${escaparHTML(formatearPagoComunicado(comunicado.pagoTotal))}</strong></div></div>
            <div class="com-event-detail is-deadline"><i class="fa-solid fa-hourglass-half"></i><div><span>Responde hasta</span><strong>${escaparHTML(formatearFechaHoraEvento(comunicado.respuestaHasta))}</strong></div></div>
        </div>` : "";
        const documento = enlace ? `<a href="${escaparHTML(enlace)}" target="_blank" rel="noopener noreferrer" class="com-doc-link"><i class="fa-solid fa-paperclip"></i> Abrir enlace o documento</a>` : "";
        const asistencia = esEvento && !esVistaGestionEventos ? `<div class="com-response-panel">
            <strong>¿Asistirás a este evento?</strong>
            <div class="com-response-actions">
                <button type="button" class="com-response-button is-yes" aria-pressed="false" onclick="responderAsistenciaComunicado(decodeURIComponent('${idEvento}'),'asiste')"><i class="fa-solid fa-check"></i> Sí asistiré</button>
                <button type="button" class="com-response-button is-no" aria-pressed="false" onclick="responderAsistenciaComunicado(decodeURIComponent('${idEvento}'),'no_asiste')"><i class="fa-solid fa-xmark"></i> No asistiré</button>
            </div>
        </div>` : "";
        const contadorVisualizaciones = mostrarContadorVisualizaciones
            ? `<span class="com-view-counter" title="${metricas.vistos} visualizaciones" aria-label="${metricas.vistos} visualizaciones"><i class="fa-regular fa-eye" aria-hidden="true"></i><strong>${metricas.vistos}</strong></span>`
            : "";
        const estadisticas = esEvento && esVistaGestionEventos ? `<div class="com-stats is-attendance is-overview" aria-label="Estadísticas del evento">
            <span class="com-stat"><i class="fa-regular fa-eye"></i><strong>${metricas.vistos}</strong><small>Vieron</small></span>
            <span class="com-stat"><i class="fa-solid fa-user-check"></i><strong>${metricas.asisten}</strong><small>Asisten</small></span>
            <span class="com-stat"><i class="fa-solid fa-user-xmark"></i><strong>${metricas.noAsisten}</strong><small>No asisten</small></span>
        </div>` : "";

        return `<article class="com-card ${esEvento ? "is-event" : "is-announcement"}${claseGestion}${mostrarContadorVisualizaciones ? " has-view-counter" : ""}" data-com-id="${escaparHTML(comunicado.id)}" style="--event-status-color:${confirmado ? "var(--success)" : "var(--warning)"}">
            ${accionesGestion}
            <div class="com-header"><span class="com-tag">${esEvento ? "EVENTO" : "INFO"}</span>${estadoHtml}<h3>${escaparHTML(comunicado.titulo || "Sin título")}</h3></div>
            <p class="com-body">${escaparHTML(comunicado.mensaje || "")}</p>
            ${detalles}${documento}
            <p class="com-targets"><i class="fa-solid fa-users"></i> Visible para: ${escaparHTML(destinatarios.join(", "))}</p>
            ${asistencia}${estadisticas}
            ${contadorVisualizaciones}
            <div class="com-footer">Publicado: ${fechaPublicacion ? fechaPublicacion.toLocaleDateString("es-CO") : "---"}</div>
        </article>`;
    }).join("");

    if(contenedorAnuncios) {
        contenedorAnuncios.innerHTML = anuncios.length
            ? renderTarjetas(anuncios)
            : '<div class="com-empty"><i class="fa-regular fa-bell-slash"></i><p>No hay anuncios para tu equipo.</p></div>';
    }
    if(contenedorEventos) {
        const descripcionEventos = document.getElementById("eventos-descripcion");
        if(descripcionEventos) descripcionEventos.textContent = esVistaGestionEventos
            ? "Consulta por evento las visualizaciones y respuestas de asistencia."
            : "Consulta los próximos eventos y confirma si asistirás.";

        const contadorDisponibles = document.getElementById("eventos-contador-disponibles");
        const contadorAsiste = document.getElementById("eventos-contador-asiste");
        const contadorNoAsiste = document.getElementById("eventos-contador-no-asiste");
        if(contadorDisponibles) contadorDisponibles.textContent = respuestasCargadas ? eventosDisponibles.length : "…";
        if(contadorAsiste) contadorAsiste.textContent = respuestasCargadas ? eventosAsiste.length : "…";
        if(contadorNoAsiste) contadorNoAsiste.textContent = respuestasCargadas ? eventosNoAsiste.length : "…";

        const panelAsiste = document.getElementById("eventos-asistire-panel");
        const listaAsiste = document.getElementById("eventos-asistire-list");
        const cantidadAsiste = document.getElementById("eventos-asistire-cantidad");
        if(panelAsiste) panelAsiste.hidden = esVistaGestionEventos || !respuestasCargadas || eventosAsiste.length === 0;
        if(cantidadAsiste) cantidadAsiste.textContent = eventosAsiste.length;
        if(listaAsiste) listaAsiste.innerHTML = eventosAsiste.map(renderEventoGuardado).join("");

        const panelGestion = document.getElementById("eventos-gestion-panel");
        const listaGestion = document.getElementById("eventos-gestion-list");
        const cantidadGestion = document.getElementById("eventos-gestion-cantidad");
        if(panelGestion) panelGestion.hidden = !puedeGestionar || eventos.length === 0;
        if(cantidadGestion) cantidadGestion.textContent = eventos.length;
        if(listaGestion) listaGestion.innerHTML = puedeGestionar ? renderGestionEventos([...eventos].sort(ordenarEventosPorInicio)) : "";

        const resumenPersonal = document.getElementById("eventos-resumen-personal");
        if(resumenPersonal) resumenPersonal.hidden = esVistaGestionEventos;

        const encabezadoDisponibles = document.getElementById("eventos-disponibles-encabezado");
        if(encabezadoDisponibles) encabezadoDisponibles.hidden = esVistaGestionEventos || !respuestasCargadas || eventosDisponibles.length === 0;
        contenedorEventos.innerHTML = !respuestasCargadas && !esVistaGestionEventos
            ? '<div class="com-empty"><i class="fa-solid fa-spinner fa-spin"></i><p>Cargando tus respuestas…</p></div>'
            : (esVistaGestionEventos ? eventos : eventosDisponibles).length
                ? renderTarjetas(esVistaGestionEventos ? [...eventos].sort(ordenarEventosPorInicio) : eventosDisponibles)
                : esVistaGestionEventos
                    ? '<div class="com-empty"><i class="fa-regular fa-calendar-xmark"></i><p>No hay eventos publicados.</p></div>'
                    : '<div class="com-empty"><i class="fa-solid fa-check"></i><p>No tienes eventos pendientes por responder.</p></div>';
    }
    observarComunicadosVisibles();
}

function cambiarTipoComunicado(tipo) {
    const esEvento = tipo === "evento";
    document.querySelectorAll('input[name="com-tipo"]').forEach(radio => { radio.checked = radio.value === (esEvento ? "evento" : "anuncio"); });
    const campos = document.getElementById("com-event-fields");
    campos.hidden = !esEvento;
    campos.querySelectorAll("input,select").forEach(campo => {
        campo.disabled = !esEvento;
        campo.required = esEvento;
    });
    document.querySelector("#com-publicar span").textContent = document.getElementById("com-edit-id").value
        ? "GUARDAR CAMBIOS" : esEvento ? "PUBLICAR EVENTO" : "PUBLICAR ANUNCIO";
    actualizarEstadoFormularioEvento();
    actualizarPresentacionEditorComunicado(esEvento ? "evento" : "anuncio");
}

function actualizarEstadoFormularioEvento() {
    const campo = document.getElementById("com-estado-evento");
    campo.dataset.status = campo.value === "Confirmado" ? "confirmado" : "pendiente";
}

function sincronizarDestinatariosComunicado(cambio) {
    const casillas = [...document.querySelectorAll('input[name="dest-color"]')];
    const todos = casillas.find(casilla => casilla.value === "Todos");
    if(cambio?.value === "Todos" && cambio.checked) casillas.forEach(casilla => { if(casilla !== cambio) casilla.checked = false; });
    else if(cambio?.value !== "Todos" && cambio?.checked && todos) todos.checked = false;
    if(!casillas.some(casilla => casilla.checked) && todos) todos.checked = true;
}

function limpiarFormularioComunicado(cerrar = false) {
    const formulario = document.getElementById("com-editor-form");
    formulario.reset();
    document.getElementById("com-edit-id").value = "";
    document.getElementById("com-cancelar-edicion").hidden = true;
    cambiarTipoComunicado(tipoComunicadoDeSeccion(seccionEditorComunicadoActual()));
    document.querySelectorAll('input[name="dest-color"]').forEach(casilla => { casilla.checked = casilla.value === "Todos"; });
    actualizarEstadoFormularioEvento();
    if(cerrar) document.getElementById("admin-com-form").open = false;
}

function cancelarEdicionComunicado() {
    limpiarFormularioComunicado(false);
    notify("Edición cancelada");
}

function editarComunicado(id) {
    if(!puedeGestionarComunicadosActual()) return notify("No tienes permiso para editar publicaciones.");
    const comunicado = allComunicados.find(item => item.id === id);
    if(!comunicado) return notify("La publicación ya no está disponible.");
    const tipo = normalizarTipoComunicado(comunicado);
    showSection(tipo === "evento" ? "eventos" : "comunicados");
    const valor = (campo, dato) => { document.getElementById(campo).value = dato ?? ""; };
    valor("com-edit-id", comunicado.id);
    valor("com-titulo", comunicado.titulo);
    valor("com-mensaje", comunicado.mensaje);
    valor("com-estado-evento", comunicado.estadoEvento === "Confirmado" ? "Confirmado" : "Por confirmar");
    valor("com-ubicacion", comunicado.ubicacion || comunicado.lugarEv);
    valor("com-fecha-inicio", comunicado.fechaInicio || comunicado.fechaEv);
    valor("com-fecha-fin", comunicado.fechaFin || comunicado.fechaEv);
    valor("com-hora-inicio", comunicado.horaInicio || comunicado.horaEv);
    valor("com-punto-encuentro", comunicado.puntoEncuentro);
    valor("com-pago-total", comunicado.pagoTotal || "");
    valor("com-respuesta-hasta", formatearFechaHoraEventoParaInput(comunicado.respuestaHasta));
    formatearCampoPagoEvento(document.getElementById("com-pago-total"));
    valor("com-link-doc", comunicado.linkDoc);
    const elegidos = Array.isArray(comunicado.destinatarios) ? comunicado.destinatarios : ["Todos"];
    document.querySelectorAll('input[name="dest-color"]').forEach(casilla => { casilla.checked = elegidos.includes(casilla.value); });
    cambiarTipoComunicado(tipo);
    actualizarPresentacionEditorComunicado(tipo);
    document.getElementById("com-cancelar-edicion").hidden = false;
    const panel = document.getElementById("admin-com-form");
    panel.open = true;
    panel.scrollIntoView({ behavior:"smooth", block:"start" });
}


function renderUsuarios() {
    if(!currentUserData) return;
    const email = auth.currentUser.email;
    const r = (email === ADMIN_EMAIL) ? "Administrador" : (currentUserData.rango || "Recreador");
    const esAdmin = (r === "Administrador"), esCGeneral = (r === "Coordinador General"), esCoordinador = (r === "Coordinador");
    
    if(r === "Recreador") return;

    let equipoCounts = Object.create(null), totalP = 0;
    let htmlUsuarios = "";

    allUsers.forEach(u => {
        const codigoUsuario = u.codigoInvitacion || '---';

        if (filtroCodigoGlobal !== "Todos" && codigoUsuario !== filtroCodigoGlobal) return;

        totalP++;
        const col = u.color || 'Gris';
        if(!equipoCounts[col]) equipoCounts[col] = 0;
        equipoCounts[col]++;

        const rangoTxt = (u.rango || 'Recreador').toUpperCase();
        const nombreCompleto = obtenerNombreCompletoUsuario(u, "PERFIL INCOMPLETO").toUpperCase();
        const edadTxt = calcularEdad(u.nacimiento);
        const docTxt = u.doc || '---';
        const telTxt = u.tel || '---';
        const usuarioIdEvento = codificarDatoEvento(u.id);
        const nombreSeguro = escaparHTML(nombreCompleto);
        const documentoSeguro = escaparHTML(docTxt);
        const telefonoSeguro = escaparHTML(telTxt);
        const colorTextoSeguro = escaparHTML(String(col).toUpperCase());
        const colorVisualSeguro = obtenerColorVisualEquipo(col);
        const rangoSeguro = escaparHTML(rangoTxt);
        
        const btnWa = /^\d{10}$/.test(String(u.tel || "")) ? `<a href="https://wa.me/57${u.tel}" target="_blank" rel="noopener noreferrer" style="color:#25D366; font-size:1.1rem; margin-left:5px; text-decoration:none;"><i class="fa-brands fa-whatsapp"></i></a>` : '';
        const fechaRegistroUsuario = convertirFechaFirestore(u.creado);
        const fechaReg = fechaRegistroUsuario ? fechaRegistroUsuario.toLocaleDateString('es-CO') : '---';

        let btnValidar = u.inscripcion === 'SI' 
            ? `<button class="btn-status btn-approve" onclick="cambiarInscripcion(decodeURIComponent('${usuarioIdEvento}'), 'NO')">✓ SI</button>` 
            : `<button class="btn-status btn-pending" onclick="cambiarInscripcion(decodeURIComponent('${usuarioIdEvento}'), 'SI')">⏳ NO</button>`;
            
        let btnAdminHTML = "", btnRolHTML = "";
        
        if(esAdmin) {
            btnRolHTML = `<td class="col-rango-admin"><select onchange="cambiarRol(decodeURIComponent('${usuarioIdEvento}'), this.value)" style="padding:4px; font-size:0.55rem; background:var(--surface-soft); border:1px solid var(--border-strong); color:var(--text-main); border-radius:4px;"><option value="Recreador" ${u.rango==='Recreador'?'selected':''}>Recreador</option><option value="Coordinador" ${u.rango==='Coordinador'?'selected':''}>Coordinador</option><option value="Coordinador General" ${u.rango==='Coordinador General'?'selected':''}>C. General</option><option value="Administrador" ${u.rango==='Administrador'?'selected':''}>Administrador</option></select></td>`;
            btnAdminHTML = `<td class="col-rango-admin"><button class="btn-status btn-delete" style="padding:6px 10px;" onclick="eliminarUsuario(decodeURIComponent('${usuarioIdEvento}'))"><i class="fa-solid fa-trash"></i></button></td>`;
        }
        
        let validacionCol = (esAdmin || esCGeneral || esCoordinador) ? `<td class="col-rango-permiso">${btnValidar}</td>` : '';
        
        htmlUsuarios += `
        <tr class="user-row" data-name="${escaparHTML(nombreCompleto.toLowerCase())}" data-doc="${documentoSeguro}" data-color="${escaparHTML(col)}">
            <td><span class="badge-rango" style="background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.2);">${rangoSeguro}</span></td>
            <td style="font-weight:800; font-size:0.65rem; color:var(--accent); cursor:pointer; text-decoration:underline;" onclick="abrirCarnet(decodeURIComponent('${usuarioIdEvento}'))" title="Ver datos del usuario">${nombreSeguro}${esAdmin ? ' <i class="fa-solid fa-eye" style="font-size:0.55rem; margin-left:4px;"></i>' : ''}</td>
            <td>${edadTxt}</td>
            <td>${documentoSeguro}</td>
            <td style="white-space: nowrap; display:flex; align-items:center; justify-content:center; gap:5px; border-bottom:none;">${telefonoSeguro} ${btnWa}</td>
            <td style="white-space: nowrap;"><span class="team-dot" style="background:${colorVisualSeguro}; border: 1px solid rgba(255,255,255,0.3);"></span> ${colorTextoSeguro}</td>
            <td style="font-size:0.6rem;">${fechaReg}</td>
            ${validacionCol}
            ${btnRolHTML}
            ${btnAdminHTML}
        </tr>`;
    });
    
    document.getElementById('lista-usuarios-body').innerHTML = htmlUsuarios;

    if(document.getElementById('conteo-personal-total')) document.getElementById('conteo-personal-total').innerText = "Total personal: " + totalP;
    
    if(esAdmin || esCGeneral || esCoordinador) {
        if(document.getElementById('admin-tot-personal')) document.getElementById('admin-tot-personal').innerText = totalP;
        
        let htmlPersonalE = "<p class='mini-title'>PERSONAL POR EQUIPO</p>";
        for(let eq in equipoCounts) htmlPersonalE += `<div class='summary-row'><span>${escaparHTML(eq)}</span><b>${equipoCounts[eq]}</b></div>`;
        if(document.getElementById('resumen-personal-equipos')) document.getElementById('resumen-personal-equipos').innerHTML = htmlPersonalE;
    }
    
    aplicarFiltrosUsuarios();
}

function listenUsuariosAdm() {
    clearTimeout(timerBusquedaPersonal);
    timerBusquedaPersonal = setTimeout(() => {
        aplicarFiltrosUsuarios();
    }, 250); 
}

function aplicarFiltrosUsuarios() {
    const s = document.getElementById('search-user').value.toLowerCase();
    const c = document.getElementById('filter-user-color').value;
    document.querySelectorAll('.user-row').forEach(row => {
        const n = row.getAttribute('data-name'), d = row.getAttribute('data-doc'), col = row.getAttribute('data-color');
        const matchT = n.includes(s) || d.includes(s);
        const matchC = (c === "Todos" || col === c);
        row.style.display = (matchT && matchC) ? '' : 'none';
    });
}

function actualizarListaEntregadasVisual(setBoletasVendidasGlobal = new Set()) {
    const container = document.getElementById('lista-entregadas-tags');
    if(!container) return;
    
    const entregadas = currentUserData?.boletasEntregadas || [];
    if(entregadas.length === 0) {
        container.innerHTML = `<p style="font-size:0.6rem; color:var(--text-muted); width:100%; text-align:center;">No hay boletas físicas registradas</p>`;
        return;
    }
    
    let htmlContent = "";
    entregadas.forEach(num => {
        const vendida = setBoletasVendidasGlobal.has(num.toString());
        const bg = vendida ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)';
        const border = vendida ? '#10b981' : '#ef4444';
        const icon = vendida ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-xmark"></i>';
        const numeroSeguro = escaparHTML(num);
        const numeroEvento = codificarDatoEvento(num);
        const botonEliminar = auth.currentUser.email === ADMIN_EMAIL
            ? `<span onclick="eliminarBoletaEntregada(decodeURIComponent('${numeroEvento}'))" title="Eliminar boleta física"><i class="fa-solid fa-trash"></i></span>`
            : '';
        htmlContent += `<div class="team-mini-badge" style="background:${bg}; border:1px solid ${border};">${numeroSeguro} ${icon} ${botonEliminar}</div>`;
    });
    container.innerHTML = htmlContent;
}

function buscarDuenioBoleta() {
    const numero = document.getElementById('search-n-boleta').value.trim();
    const resultDiv = document.getElementById('resultado-busqueda-boleta');
    if(!numero) return notify("⚠️ Ingresa un número de boleta");

    resultDiv.style.display = 'block';
    
    const boletaEncontrada = allBoletas.find(b => b.n == numero);
    if(boletaEncontrada) {
        const u = allUsers.find(user => user.id === boletaEncontrada.vendedor) || { nombre: "Desconocido" };
        const colorEstado = boletaEncontrada.estado === 'Activa' ? 'var(--success-text)' : 'var(--warning-text)';
        const colorBordeEstado = boletaEncontrada.estado === 'Activa' ? '#10b981' : '#f59e0b';
        const colorBg = boletaEncontrada.estado === 'Activa' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)';
        
        resultDiv.innerHTML = `
            <div style="background: ${colorBg}; border: 1px solid ${colorBordeEstado}; padding: 10px; border-radius: 12px; text-align: left;">
                <p style="margin:0; font-size:0.5rem; font-weight:800; color:${colorEstado};">ESTADO: VENDIDA (${escaparHTML(boletaEncontrada.estado)})</p>
                <p style="margin:2px 0; font-size:0.8rem; font-weight:900; color:var(--text-main);">RECREADOR: ${escaparHTML(obtenerNombreCompletoUsuario(u).toUpperCase())}</p>
                <p style="margin:0; font-size:0.6rem; font-weight:700; color:var(--text-soft);">EQUIPO: ${escaparHTML((u.color || "---").toUpperCase())}</p>
                <p style="margin:5px 0 0 0; font-size:0.55rem; color:var(--accent);">Comprador: <b>${escaparHTML(boletaEncontrada.c || boletaEncontrada.comprador || '---')}</b></p>
            </div>`;
        return;
    }

    let recreadorEncontrado = null;
    allUsers.forEach(u => {
        if(u.boletasEntregadas && u.boletasEntregadas.includes(numero)) {
            recreadorEncontrado = u;
        }
    });

    if(recreadorEncontrado) {
        resultDiv.innerHTML = `
            <div style="background: rgba(239, 68, 68, 0.2); border: 1px solid #ef4444; padding: 10px; border-radius: 12px; text-align: left;">
                <p style="margin:0; font-size:0.5rem; font-weight:800; color:#ef4444;">ESTADO: FÍSICA (SIN VENTA REGISTRADA)</p>
                <p style="margin:2px 0; font-size:0.8rem; font-weight:900; color:var(--text-main);">RECREADOR: ${escaparHTML(obtenerNombreCompletoUsuario(recreadorEncontrado).toUpperCase())}</p>
                <p style="margin:0; font-size:0.6rem; font-weight:700; color:var(--text-soft);">EQUIPO: ${escaparHTML((recreadorEncontrado.color || "---").toUpperCase())}</p>
            </div>`;
    } else {
        resultDiv.innerHTML = `<p style="font-size:0.6rem; color:#ef4444; font-weight:800; background:rgba(239, 68, 68, 0.2); border:1px solid #ef4444; padding:10px; border-radius:10px;"><i class="fa-solid fa-xmark"></i> BOLETA NO REGISTRADA EN EL SISTEMA</p>`;
    }
}

async function eliminarTodosRegistrosRecreador(vendedorId) {
    const nombreRecreador = obtenerNombreCompletoUsuario(allUsers.find(u => u.id === vendedorId) || {}, vendedorId);
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar boletas registradas");
    if (!confirm(`¿Estás seguro de eliminar TODOS los registros de boletas para: ${nombreRecreador}?`)) return;
    
    const boletasABorrar = allBoletas.filter(b => b.vendedor === vendedorId);
    if(boletasABorrar.length === 0) return notify("No hay registros para este recreador");

    const liberarBoton = bloquearBotonActual("ELIMINANDO...");
    try {
        const referenciasPublicas = await Promise.all(boletasABorrar.map(b => {
            const numero = normalizarNumeroBoletaConsulta(b.n);
            const whatsapp = normalizarWhatsappConsulta(b.t || b.whatsapp);
            return /^\d{3}$/.test(numero) && /^\d{10}$/.test(whatsapp)
                ? obtenerReferenciaConsultaBoleta(numero, whatsapp)
                : null;
        }));
        const referencias = [
            ...boletasABorrar.map(b => db.collection("boletas").doc(b.id)),
            ...referenciasPublicas.filter(Boolean)
        ];
        await eliminarReferenciasFirestoreEnLotes(referencias);
        notify(`🗑️ Registros de ${nombreRecreador} eliminados`);
    } catch(error) {
        manejarError(error, "No se pudieron eliminar las boletas del recreador");
    } finally {
        liberarBoton();
    }
}

function enviarAvisoWhatsappBoletaPendiente(boletaId) {
    if(!puedeEnviarAvisosWhatsapp()) {
        return notify("⛔ Solo el Administrador, Coordinador General y Coordinador pueden enviar este aviso");
    }

    const boleta = allBoletas.find(registro => registro.id === boletaId);
    if(!boleta) return notify("⚠️ No se encontró la boleta seleccionada");
    if(boleta.estado === "Activa") return notify("ℹ️ Esta boleta ya se encuentra activa");

    const telefonoComprador = normalizarWhatsappConsulta(boleta.t || boleta.whatsapp);
    if(!/^\d{10}$/.test(telefonoComprador)) {
        return notify("⚠️ El WhatsApp del comprador no es válido");
    }

    const perfilRecreador = allUsers.find(usuario => usuario.id === boleta.vendedor)
        || (boleta.vendedor === auth.currentUser?.email ? currentUserData : null);
    const nombreComprador = String(boleta.c || boleta.comprador || "Cliente").trim();
    const nombreRecreador = perfilRecreador
        ? obtenerNombreCompletoUsuario(perfilRecreador, boleta.recreador || "Vendedor(a)")
        : String(boleta.recreador || "Vendedor(a)").trim();
    const telefonoRecreador = normalizarWhatsappConsulta(perfilRecreador?.tel);
    const equipo = String(perfilRecreador?.color || boleta.equipo || boleta.color || "").trim();
    const contactoCoordinacion = configuracionPagoLista.contactos[normalizarClaveColor(equipo)];
    const nombreCoordinacion = String(contactoCoordinacion?.nombre || "").trim();
    const telefonoCoordinacion = normalizarWhatsappConsulta(contactoCoordinacion?.numero);
    const numeroBoleta = normalizarNumeroBoletaGuardada(boleta.n) || String(boleta.n || "---").trim();

    if(!equipo || !nombreCoordinacion || !/^\d{10}$/.test(telefonoCoordinacion)) {
        return notify(`⚠️ Configura el nombre y WhatsApp de coordinación para el equipo ${equipo || "del recreador"}`);
    }
    if(!/^\d{10}$/.test(telefonoRecreador)) {
        return notify(`⚠️ ${nombreRecreador} no tiene un WhatsApp válido registrado en su perfil`);
    }

    // Los emojis se construyen con códigos Unicode para impedir que algunos
    // navegadores Android los conviertan en signos de interrogación.
    const iconoSaludo = "\uD83D\uDC4B";
    const iconoAviso = "\u26A0\uFE0F";
    const iconoBoleta = "\uD83C\uDFAB";
    const iconoTelefono = "\uD83D\uDCDE";
    const iconoVendedor = "\uD83D\uDC64";
    const iconoCoordinacion = "\uD83D\uDEE1\uFE0F";
    const iconoInformacion = "\uD83D\uDCCC";

    const mensaje = [
        `${iconoSaludo} *Hola, ${nombreComprador}.*`,
        "",
        `Soy *${nombreCoordinacion}*, coordinador(a) del *equipo ${equipo}* de Logística & Eventos.`,
        "",
        `${iconoAviso} *AVISO IMPORTANTE*`,
        `El pago correspondiente a tu boleta todavía no ha sido entregado a nuestra organización por el/la Sr./Sra. *${nombreRecreador}*.`,
        "",
        `${iconoBoleta} *DATOS DE LA BOLETA*`,
        `- Número: *${numeroBoleta}*`,
        "- Estado: *PENDIENTE DE PAGO*",
        "- Participación: *NO ENTRARÁ EN JUEGO* mientras el pago continúe pendiente.",
        "",
        `${iconoInformacion} Te enviamos este aviso para mantenerte informado(a) y evitar futuros inconvenientes.`,
        "",
        `${iconoTelefono} *CONTACTOS PARA MÁS INFORMACIÓN*`,
        `${iconoVendedor} *Vendedor(a):* ${nombreRecreador}`,
        `WhatsApp: ${telefonoRecreador}`,
        "",
        `${iconoCoordinacion} *Coordinación del equipo ${equipo}:* ${nombreCoordinacion}`,
        `WhatsApp: ${telefonoCoordinacion}`,
        "",
        "Gracias por tu atención.",
        "*LOGÍSTICA & EVENTOS*"
    ].join("\n");

    const enlace = document.createElement("a");
    enlace.href = `https://wa.me/57${telefonoComprador}?text=${encodeURIComponent(mensaje)}`;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
}

function abrirGestionBoletas(vendedorId) {
    const nombreRecreador = obtenerNombreCompletoUsuario(allUsers.find(u => u.id === vendedorId) || {}, vendedorId);
    const email = auth.currentUser.email;
    const r = (email === ADMIN_EMAIL) ? "Administrador" : (currentUserData.rango || "Recreador");
    const esAdmin = r === "Administrador";
    const puedeCambiarEstado = esAdmin || r === "Coordinador General";
    const render = document.getElementById('gestion-boletas-render');
    const nombreTituloSeguro = escaparHTML(String(nombreRecreador).toUpperCase());
    document.getElementById('modal-gestion-boletas').style.display = 'flex';

    // REGLA PRIORI: Filtro lógico ajustado para coincidir el nombre del perfil con el vendedor (correo)
    const boletasRecreador = allBoletas.filter(b => b.vendedor === vendedorId);
    
    if(boletasRecreador.length === 0) {
        render.innerHTML = `<h3 style="color:var(--accent); text-align:center; margin-bottom:15px;">BOLETAS: ${nombreTituloSeguro}</h3><p style="text-align:center; font-size:0.7rem;">No hay boletas registradas.</p>`;
        return;
    }

    render.innerHTML = `
        <h3 style="color:var(--accent); text-align:center; margin-bottom:10px;">BOLETAS: ${nombreTituloSeguro}</h3>
        <p class="ticket-whatsapp-help"><i class="fa-brands fa-whatsapp"></i> Pulsa <strong>AVISAR</strong> en una boleta pendiente para abrir el mensaje.</p>`;
    let htmlTable = `<div class="table-container" style="max-height: 400px; overflow-y: auto;">
                        <table>
                            <thead>
                                <tr>
                                    <th>N°</th>
                                    <th>Comprador</th>
                                    <th>WhatsApp</th>
                                    <th>Estado</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>
                            <tbody>`;
                            
    boletasRecreador.forEach(b => {
        const colorEstado = b.estado === 'Activa' ? 'var(--success-text)' : 'var(--warning-text)';
        const boletaIdEvento = codificarDatoEvento(b.id);
        let botones = "<td>--</td>";
        if (puedeCambiarEstado) {
            const nuevoEstado = b.estado === 'Activa' ? 'Pendiente' : 'Activa';
            const icon = b.estado === 'Activa' ? '<i class="fa-solid fa-hourglass-half"></i>' : '<i class="fa-solid fa-check-double"></i>';
            const botonEliminar = esAdmin
                ? `<button class="btn-status btn-delete" onclick="eliminarBoleta(decodeURIComponent('${boletaIdEvento}')); cerrarModalGestion();" title="Eliminar boleta registrada" aria-label="Eliminar boleta registrada">
                        <i class="fa-solid fa-trash"></i>
                    </button>`
                : '';
            botones = `
                <td style="display:flex; gap:5px; justify-content:center;">
                    <button class="btn-status" style="background:rgba(255,255,255,0.1); color:var(--text-main); border:1px solid rgba(255,255,255,0.2);" onclick="cambiarEstado(decodeURIComponent('${boletaIdEvento}'), '${nuevoEstado}'); cerrarModalGestion();">
                        ${icon}
                    </button>
                    ${botonEliminar}
                </td>`;
        }
        
        const numBoleta = b.n || '--';
        const nomComprador = b.c || b.comprador || '--';
        const telComprador = b.t || b.whatsapp || '--';
        
        const contactoComprador = crearControlAvisoWhatsappBoleta(b);

        htmlTable += `
            <tr>
                <td style="font-weight:800; color:var(--text-main);">${escaparHTML(numBoleta)}</td>
                <td style="font-size:0.6rem; font-weight:800; color:var(--text-soft);">${escaparHTML(nomComprador)}</td>
                <td style="font-size:0.6rem; white-space: nowrap; display:flex; align-items:center; justify-content:center; gap:5px; border-bottom:none;">${contactoComprador}</td>
                <td style="font-weight:800; color:${colorEstado}">${escaparHTML(b.estado)}</td>
                ${botones}
            </tr>`;
    });
    
    htmlTable += `</tbody></table></div>`;
    render.innerHTML += htmlTable;
}

function cerrarModalGestion() {
    document.getElementById('modal-gestion-boletas').style.display = 'none';
}

async function registrarBoletaEntregada() {
    const input = document.getElementById('input-boleta-entregada');
    const valor = input.value.trim();
    if(!valor) return;
    if(!/^\d{3}$/.test(valor)) return notify("⚠️ La boleta debe tener exactamente 3 dígitos");
    const entregadas = [...(currentUserData.boletasEntregadas || [])];
    if(entregadas.includes(valor)) return notify("⚠️ Esta boleta ya está registrada");
    entregadas.push(valor);
    const liberarBoton = bloquearBotonActual("GUARDANDO...");

    try {
        await db.collection("usuarios").doc(auth.currentUser.email).update({ boletasEntregadas: entregadas });
        input.value = "";
        notify("✅ Boleta registrada");
    } catch(error) {
        manejarError(error, "No se pudo registrar la boleta entregada");
    } finally {
        liberarBoton();
    }
}

async function eliminarBoletaEntregada(num, usuarioId = auth.currentUser.email) {
    if(auth.currentUser.email !== ADMIN_EMAIL) return notify("⚠️ Solo el administrador puede borrar boletas físicas");
    if(!confirm(`¿Eliminar la boleta física N° ${num} de este usuario?`)) return;

    const liberarBoton = bloquearBotonActual("ELIMINANDO...");

    try {
        const usuarioRef = db.collection("usuarios").doc(usuarioId);
        const eliminada = await db.runTransaction(async transaction => {
            const usuarioDoc = await transaction.get(usuarioRef);
            if(!usuarioDoc.exists) throw new Error("El usuario ya no existe");

            const entregadas = Array.isArray(usuarioDoc.data().boletasEntregadas)
                ? usuarioDoc.data().boletasEntregadas
                : [];
            const nuevasEntregadas = entregadas.filter(n => String(n) !== String(num));

            if(nuevasEntregadas.length === entregadas.length) return false;

            transaction.update(usuarioRef, { boletasEntregadas: nuevasEntregadas });
            return true;
        });

        if(!eliminada) return notify("⚠️ La boleta física ya no estaba registrada");

        const usuarioLocal = allUsers.find(user => user.id === usuarioId);
        if(usuarioLocal) {
            usuarioLocal.boletasEntregadas = (usuarioLocal.boletasEntregadas || []).filter(n => String(n) !== String(num));
        }
        if(usuarioId === auth.currentUser.email) {
            currentUserData.boletasEntregadas = (currentUserData.boletasEntregadas || []).filter(n => String(n) !== String(num));
            renderBoletas();
        }

        const modalCarnet = document.getElementById('modal-carnet');
        if(modalCarnet && modalCarnet.style.display === 'flex') abrirCarnet(usuarioId);

        notify("🗑️ Boleta física eliminada");
    } catch(error) {
        manejarError(error, "No se pudo eliminar la boleta entregada");
    } finally {
        liberarBoton();
    }
}

async function eliminarRespuestasComunicado(id) {
    const coleccion = db.collection("comunicados").doc(id).collection("respuestas");
    while(true) {
        const snapshot = await coleccion.limit(400).get();
        if(snapshot.empty) return;
        const lote = db.batch();
        snapshot.docs.forEach(documento => lote.delete(documento.ref));
        await lote.commit();
        if(snapshot.size < 400) return;
    }
}

async function eliminarComunicado(id) {
    if(!puedeGestionarComunicadosActual()) return notify("No tienes permiso para eliminar publicaciones.");
    const comunicado = allComunicados.find(item => item.id === id);
    if(!comunicado) return notify("La publicación ya no está disponible.");
    if(!confirm(`¿Eliminar “${comunicado.titulo || "esta publicación"}” y sus respuestas?`)) return;
    const liberar = bloquearBotonActual("ELIMINANDO…");
    try {
        await eliminarRespuestasComunicado(id);
        await db.collection("comunicados").doc(id).delete();
        notify("🗑️ Publicación eliminada");
    } catch(error) {
        manejarError(error, "No se pudo eliminar la publicación");
    } finally {
        liberar();
    }
}

async function publicarComunicado() {
    if(comunicadoGuardando) return;
    if(!puedeGestionarComunicadosActual()) return notify("No tienes permiso para publicar.");
    const formulario = document.getElementById("com-editor-form");
    if(!formulario.reportValidity()) return;
    const valor = id => String(document.getElementById(id).value ?? "").trim();
    const editId = valor("com-edit-id");
    const tipo = document.querySelector('input[name="com-tipo"]:checked')?.value === "evento" ? "evento" : "anuncio";
    const titulo = valor("com-titulo");
    const mensaje = valor("com-mensaje");
    const linkOriginal = valor("com-link-doc");
    const linkDoc = obtenerUrlHttpSegura(linkOriginal);
    let destinatarios = [...document.querySelectorAll('input[name="dest-color"]:checked')].map(casilla => casilla.value);
    if(destinatarios.includes("Todos")) destinatarios = ["Todos"];
    if(!destinatarios.length) return notify("Selecciona al menos un equipo.");
    if(!titulo || !mensaje) return notify("El título y la información son obligatorios.");
    if(linkOriginal && !linkDoc) return notify("El enlace debe comenzar con http:// o https://.");

    let estadoEvento = "", ubicacion = "", fechaInicio = "", fechaFin = "", horaInicio = "", puntoEncuentro = "", pagoTotal = 0, respuestaHasta = null;
    if(tipo === "evento") {
        estadoEvento = valor("com-estado-evento") === "Confirmado" ? "Confirmado" : "Por confirmar";
        ubicacion = valor("com-ubicacion");
        fechaInicio = valor("com-fecha-inicio");
        fechaFin = valor("com-fecha-fin");
        horaInicio = valor("com-hora-inicio");
        puntoEncuentro = valor("com-punto-encuentro");
        pagoTotal = normalizarPagoTotalEvento(valor("com-pago-total"));
        const respuestaHastaTexto = valor("com-respuesta-hasta");
        respuestaHasta = new Date(`${respuestaHastaTexto}:00`);
        if(!ubicacion || !fechaInicio || !fechaFin || !horaInicio || !puntoEncuentro || !respuestaHastaTexto || Number.isNaN(respuestaHasta.getTime())) {
            return notify("Completa correctamente todos los datos del evento.");
        }
        if(!Number.isSafeInteger(pagoTotal) || pagoTotal < 1 || pagoTotal > 100000000) {
            return notify("Ingresa un pago total válido entre $1 y $100.000.000.");
        }
        if(fechaFin < fechaInicio) return notify("La fecha de finalización no puede ser anterior a la fecha de inicio.");
        const inicioEvento = new Date(`${fechaInicio}T${horaInicio}:00`);
        if(respuestaHasta.getTime() <= Date.now()) return notify("La fecha límite para responder debe estar en el futuro.");
        if(!Number.isNaN(inicioEvento.getTime()) && respuestaHasta.getTime() > inicioEvento.getTime()) {
            return notify("La fecha límite para responder no puede ser posterior al inicio del evento.");
        }
    }

    const datos = { tipo, titulo, mensaje, destinatarios, estadoEvento, ubicacion, fechaInicio, fechaFin,
        horaInicio, puntoEncuentro, pagoTotal, respuestaHasta, linkDoc, actualizado:fechaServidor() };
    const liberar = bloquearBotonActual(editId ? "GUARDANDO…" : "PUBLICANDO…");
    comunicadoGuardando = true;
    try {
        if(editId) {
            if(!allComunicados.some(item => item.id === editId)) throw new Error("La publicación ya no existe.");
            await db.collection("comunicados").doc(editId).update(datos);
        } else {
            await db.collection("comunicados").add({ ...datos, fecha:fechaServidor() });
        }
        limpiarFormularioComunicado(true);
        notify(editId ? "✅ Publicación actualizada" : tipo === "evento" ? "✅ Evento publicado" : "✅ Anuncio publicado");
    } catch(error) {
        manejarError(error, editId ? "No se pudo actualizar la publicación" : "No se pudo publicar");
    } finally {
        comunicadoGuardando = false;
        liberar();
    }
}


function abrirFormularioVenta() {
    if(!auth.currentUser || !currentUserData || obtenerRangoActual() !== "Recreador") return;
    const nombre = obtenerNombreCompletoUsuario(currentUserData, "");
    if(!nombre || !String(currentUserData.nombre || "").trim() || !String(currentUserData.apellido || "").trim()) return notify("Completa tu perfil antes de registrar una venta.");
    document.getElementById('ins-rec-nombre-visible').textContent = nombre;
    document.getElementById('dialog-venta').showModal();
}

async function inscribirBoleta() {
    if(ventaEnCurso) return;
    if(!auth.currentUser || !currentUserData) return notify("⚠️ Inicia sesión para registrar ventas");
    if(obtenerRangoActual() !== "Recreador") return notify("No tienes permiso para registrar ventas.");
    const r = obtenerNombreCompletoUsuario(currentUserData, "").trim();
    const n = document.getElementById('ins-n-boleta').value.trim();
    const c = document.getElementById('ins-com-nom').value.trim();
    const t = document.getElementById('ins-com-tel').value.trim();

    if(!/^\d{3}$/.test(n)) return notify("⚠️ El número de boleta debe tener exactamente 3 dígitos");
    if(!r || r.length > 160 || c.length > 160) return notify("⚠️ Revisa el nombre del vendedor y del comprador (máximo 160 caracteres)");
    if(!c) return notify("⚠️ El nombre del comprador es obligatorio");
    if(!/^\d{10}$/.test(t)) return notify("⚠️ El WhatsApp del comprador debe tener exactamente 10 dígitos");

    ventaEnCurso = true;
    const liberarBoton = bloquearBotonActual("REGISTRANDO...");

    try {
        const boletaRef = db.collection("boletas").doc();
        const datosBoleta = { recreador: r, n: n, c: c, t: t, vendedor: auth.currentUser.email, estado: 'Pendiente', creado: fechaServidor() };
        const equipo = await obtenerEquipoRegistradorBoleta(datosBoleta);
        const datosConsulta = crearDatosConsultaBoleta({ ...datosBoleta, equipo }, boletaRef.id, true);
        const consultaRef = await obtenerReferenciaConsultaBoleta(n, t);
        await db.runTransaction(async transaction => {
            const existente = await transaction.get(consultaRef);
            if(existente.exists) throw new Error("Ya existe una venta con esa boleta y WhatsApp. Consulta el registro antes de repetirlo.");
            transaction.set(boletaRef, datosBoleta);
            transaction.set(consultaRef, datosConsulta);
        });
        document.getElementById('ins-n-boleta').value = ""; document.getElementById('ins-com-nom').value = ""; document.getElementById('ins-com-tel').value = "";
        document.getElementById('dialog-venta').close();
        notify("✅ Registrada");
    } catch(error) {
        if(String(error?.code || "").includes("permission-denied")) {
            notify("❌ Firebase rechazó la venta. Verifica que estén publicadas las reglas compatibles con v3.16.2 o posterior y vuelve a intentarlo; la boleta no se registró.");
        } else if(/Ya existe una venta con esa boleta y WhatsApp/.test(String(error?.message || ""))) {
            notify(`⚠️ ${error.message}`);
        } else {
            manejarError(error, "No se pudo registrar la venta");
        }
    } finally {
        ventaEnCurso = false;
        liberarBoton();
    }
}

async function cambiarEstado(id, est) {
    if(!puedeGestionarPagosActual()) return notify("⛔ Solo el Coordinador General o el Administrador pueden cambiar el estado de una boleta");
    const liberarBoton = bloquearBotonActual("GUARDANDO...");
    try {
        const boletaRef = db.collection("boletas").doc(id);
        const boletaDoc = await boletaRef.get();
        if(!boletaDoc.exists) throw new Error("La boleta ya no existe");

        const datos = boletaDoc.data();
        const equipo = await obtenerEquipoRegistradorBoleta(datos);
        const datosConsulta = crearDatosConsultaBoleta({ ...datos, equipo, estado: est }, id);
        const consultaRef = datosConsulta ? await obtenerReferenciaConsultaBoleta(datos.n, datos.t || datos.whatsapp) : null;
        const batch = db.batch();
        batch.update(boletaRef, { estado: est });
        if(consultaRef) batch.set(consultaRef, datosConsulta);
        await batch.commit();
    } catch(error) {
        manejarError(error, "No se pudo cambiar el estado de la boleta");
    } finally {
        liberarBoton();
    }
}

async function eliminarBoleta(id) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar boletas registradas");
    if(!confirm("¿Eliminar registro?")) return;
    const liberarBoton = bloquearBotonActual("ELIMINANDO...");
    try {
        const boletaRef = db.collection("boletas").doc(id);
        const boletaDoc = await boletaRef.get();
        if(!boletaDoc.exists) return notify("⚠️ La boleta ya había sido eliminada");

        const datos = boletaDoc.data();
        const numero = normalizarNumeroBoletaConsulta(datos.n);
        const whatsapp = normalizarWhatsappConsulta(datos.t || datos.whatsapp);
        const consultaRef = /^\d{3}$/.test(numero) && /^\d{10}$/.test(whatsapp)
            ? await obtenerReferenciaConsultaBoleta(numero, whatsapp)
            : null;
        const batch = db.batch();
        batch.delete(boletaRef);
        if(consultaRef) batch.delete(consultaRef);
        await batch.commit();
        notify("🗑️ Eliminado");
    } catch(error) {
        manejarError(error, "No se pudo eliminar la boleta");
    } finally {
        liberarBoton();
    }
}

async function guardarPerfil() {
    const doc = document.getElementById('edit-doc').value.trim();
    const tel = document.getElementById('edit-tel').value.trim();
    const nac = document.getElementById('edit-nacimiento').value;
    const col = document.getElementById('edit-color').value;

    if(!doc || !tel || !nac) return notify("⚠️ Completa los datos");
    if(!/^\d{10}$/.test(doc)) return notify("⚠️ El documento debe tener exactamente 10 dígitos");
    if(!/^\d{10}$/.test(tel)) return notify("⚠️ El WhatsApp debe tener exactamente 10 dígitos");

    if(!col) return notify("⚠️ Selecciona tu equipo");
    const fechaNacimiento = new Date(`${nac}T00:00:00`);
    if(!Number.isFinite(fechaNacimiento.getTime()) || fechaNacimiento > new Date()) return notify("⚠️ Revisa la fecha de nacimiento");
    const usuario = auth.currentUser;
    if(!usuario || !currentUserData) return notify("Ingresa con tu cuenta para guardar el perfil.");
    if(navigator.onLine === false) return notify("Sin conexión. Tus datos siguen en el formulario.");
    const nombre = obtenerNombreCompletoUsuario(currentUserData);
    const liberar = bloquearEnvioAcceso("perfil-guardar", "Guardando…");
    if(!liberar) return;
    try {
        await esperarAcceso(db.collection("usuarios").doc(usuario.email).update({ doc, tel, nacimiento:nac, color:col }));
        if(auth.currentUser?.uid !== usuario.uid) return;
        try {
            await esperarAcceso(sincronizarConsultasUsuarioEditado(usuario.email, nombre, col, tel));
            if(auth.currentUser?.uid === usuario.uid) notify("✅ Perfil guardado.");
        } catch(error) {
            if(auth.currentUser?.uid === usuario.uid) notify("Perfil guardado. Si algún contacto de boleta no se actualizó, avisa al administrador.");
        }
    } catch(error) {
        if(auth.currentUser?.uid !== usuario.uid) return;
        if(esErrorRedAcceso(error)) notify("No se pudo confirmar el guardado. Revisa tu conexión y vuelve a intentar si el perfil sigue incompleto.");
        else manejarError(error, "No se pudo guardar el perfil");
    } finally {
        liberar();
    }
}

function crearOpcionesEdicionUsuario(valores, seleccionado) {
    const seleccionActual = String(seleccionado || "").trim();
    const opciones = [];
    const agregadas = new Set();

    [seleccionActual, ...valores].forEach(valor => {
        const texto = String(valor || "").trim();
        if(!texto || agregadas.has(texto)) return;
        agregadas.add(texto);
        opciones.push(texto);
    });

    return opciones.map(opcion => {
        const opcionSegura = escaparHTML(opcion);
        return `<option value="${opcionSegura}" ${opcion === seleccionActual ? "selected" : ""}>${opcionSegura}</option>`;
    }).join("");
}

function renderFormularioEdicionUsuario(usuario, usuarioIdEvento) {
    const rangoActual = usuario.id === ADMIN_EMAIL ? "Administrador" : (usuario.rango || "Recreador");
    const opcionesRango = crearOpcionesEdicionUsuario(
        ["Recreador", "Coordinador", "Coordinador General", "Administrador"],
        rangoActual
    );
    const opcionesInscripcion = crearOpcionesEdicionUsuario(["NO", "SI"], usuario.inscripcion || "NO");
    const opcionesColor = crearOpcionesEdicionUsuario(listadoEquipos, usuario.color || "");
    const opcionesCodigo = crearOpcionesEdicionUsuario(listadoCodigos, usuario.codigoInvitacion || "");
    const bloqueoRango = usuario.id === ADMIN_EMAIL ? "disabled" : "";

    return `
        <div class="user-profile-edit-heading">
            <div class="avatar-circle">${escaparHTML(String(usuario.nombre || "S").charAt(0).toUpperCase())}</div>
            <div>
                <span>EDICIÓN DE PERSONAL</span>
                <h3>${escaparHTML(obtenerNombreCompletoUsuario(usuario, "PERFIL INCOMPLETO").toUpperCase())}</h3>
                <small>Corrige los datos y guarda los cambios.</small>
            </div>
        </div>
        <form class="user-profile-edit-form" onsubmit="guardarEdicionUsuario(event, decodeURIComponent('${usuarioIdEvento}'))">
            <div class="user-profile-edit-grid">
                <label class="user-profile-edit-field user-profile-edit-full">
                    <span>Correo de la cuenta</span>
                    <input type="email" value="${escaparHTML(usuario.id)}" readonly>
                    <small>El correo identifica la cuenta y no se puede cambiar desde este panel.</small>
                </label>
                <label class="user-profile-edit-field">
                    <span>Nombre</span>
                    <input id="admin-user-edit-nombre" type="text" maxlength="80" value="${escaparHTML(usuario.nombre || "")}" required>
                </label>
                <label class="user-profile-edit-field">
                    <span>Apellido</span>
                    <input id="admin-user-edit-apellido" type="text" maxlength="80" value="${escaparHTML(usuario.apellido || "")}" required>
                </label>
                <label class="user-profile-edit-field">
                    <span>Documento</span>
                    <input id="admin-user-edit-doc" type="text" inputmode="numeric" maxlength="10" value="${escaparHTML(usuario.doc || "")}" placeholder="10 dígitos">
                </label>
                <label class="user-profile-edit-field">
                    <span>WhatsApp</span>
                    <input id="admin-user-edit-tel" type="tel" inputmode="numeric" maxlength="10" value="${escaparHTML(usuario.tel || "")}" placeholder="10 dígitos">
                </label>
                <label class="user-profile-edit-field">
                    <span>Fecha de nacimiento</span>
                    <input id="admin-user-edit-nacimiento" type="date" value="${escaparHTML(usuario.nacimiento || "")}">
                </label>
                <label class="user-profile-edit-field">
                    <span>Color de equipo</span>
                    <select id="admin-user-edit-color" required>${opcionesColor}</select>
                </label>
                <label class="user-profile-edit-field">
                    <span>Código de grupo</span>
                    <select id="admin-user-edit-codigo" required>${opcionesCodigo}</select>
                </label>
                <label class="user-profile-edit-field">
                    <span>Rango</span>
                    <select id="admin-user-edit-rango" ${bloqueoRango} required>${opcionesRango}</select>
                </label>
                <label class="user-profile-edit-field user-profile-edit-full">
                    <span>Inscripción validada</span>
                    <select id="admin-user-edit-inscripcion" required>${opcionesInscripcion}</select>
                </label>
            </div>
            <div class="user-profile-edit-actions">
                <button type="button" class="btn-secondary user-profile-cancel-button" onclick="abrirCarnet(decodeURIComponent('${usuarioIdEvento}'))"><i class="fa-solid fa-arrow-left"></i> CANCELAR</button>
                <button type="submit" class="btn-primary user-profile-save-button"><i class="fa-solid fa-floppy-disk"></i> GUARDAR CORRECCIONES</button>
            </div>
        </form>`;
}

function renderVistaUsuario(usuario, usuarioIdEvento, esAdmin) {
    const nombreCompleto = obtenerNombreCompletoUsuario(usuario, "PERFIL INCOMPLETO").toUpperCase();
    const inicial = String(usuario.nombre || "S").charAt(0).toUpperCase();
    const nacimiento = usuario.nacimiento || "---";
    const botonEditar = esAdmin
        ? `<button type="button" class="btn-primary user-profile-edit-button" onclick="abrirEditorUsuario(decodeURIComponent('${usuarioIdEvento}'))"><i class="fa-solid fa-pen-to-square"></i> EDITAR DATOS</button>`
        : "";

    return `
        <div class="avatar-circle" style="width:70px; height:70px; font-size:2rem;">${escaparHTML(inicial)}</div>
        <h3 style="font-size:1.2rem;">${escaparHTML(nombreCompleto)}</h3>
        <p class="badge-rango-perfil" style="margin-bottom:15px;">${escaparHTML(usuario.rango || "RECREADOR")}</p>
        <div class="id-card-details">
            <div class="id-detail-item"><span class="detail-label">EQUIPO</span><span class="detail-value">${escaparHTML((usuario.color || "---").toUpperCase())}</span></div>
            <div class="id-detail-item"><span class="detail-label">DOCUMENTO</span><span class="detail-value">${escaparHTML(usuario.doc || "---")}</span></div>
            <div class="id-detail-item"><span class="detail-label">WHATSAPP</span><span class="detail-value">${escaparHTML(usuario.tel || "---")}</span></div>
            <div class="id-detail-item"><span class="detail-label">FECHA DE NACIMIENTO</span><span class="detail-value">${escaparHTML(nacimiento)}</span></div>
            <div class="id-detail-item"><span class="detail-label">EDAD</span><span class="detail-value">${escaparHTML(calcularEdad(usuario.nacimiento).toUpperCase())}</span></div>
            <div class="id-detail-item"><span class="detail-label">CÓDIGO DE GRUPO</span><span class="detail-value">${escaparHTML(usuario.codigoInvitacion || "---")}</span></div>
            <div class="id-detail-item" style="grid-column:span 2;"><span class="detail-label">CORREO</span><span class="detail-value" style="overflow-wrap:anywhere;">${escaparHTML(usuario.id || "---")}</span></div>
            <div class="id-detail-item" style="grid-column:span 2;"><span class="detail-label">INSCRITO</span><span class="detail-value" style="color:${usuario.inscripcion === "SI" ? "#10b981" : "#ef4444"};">${escaparHTML(usuario.inscripcion || "NO")}</span></div>
        </div>
        ${botonEditar}`;
}

function abrirEditorUsuario(id) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede editar usuarios");
    abrirCarnet(id, true);
}

async function sincronizarConsultasUsuarioEditado(usuarioId, nombreCompleto, color, telefono) {
    const snapshot = await db.collection("boletas").where("vendedor", "==", usuarioId).get();
    if(snapshot.empty) return 0;

    const preparadas = await Promise.all(snapshot.docs.map(async documento => {
        const datos = documento.data();
        const datosConsulta = crearDatosConsultaBoleta({
            ...datos,
            recreador: nombreCompleto,
            vendedorWhatsapp: telefono,
            equipo: color
        }, documento.id);
        if(!datosConsulta) return null;

        const referencia = await obtenerReferenciaConsultaBoleta(datosConsulta.n, datosConsulta.whatsapp);
        return { referencia, datosConsulta };
    }));
    const validas = preparadas.filter(Boolean);

    for(let inicio = 0; inicio < validas.length; inicio += 400) {
        const batch = db.batch();
        validas.slice(inicio, inicio + 400).forEach(item => batch.set(item.referencia, item.datosConsulta));
        await batch.commit();
    }

    return validas.length;
}

async function guardarEdicionUsuario(evento, id) {
    evento?.preventDefault();
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede editar usuarios");

    const usuarioOriginal = allUsers.find(usuario => usuario.id === id);
    if(!usuarioOriginal) return notify("⚠️ El usuario ya no está disponible");

    const nombre = document.getElementById("admin-user-edit-nombre").value.trim();
    const apellido = document.getElementById("admin-user-edit-apellido").value.trim();
    const doc = document.getElementById("admin-user-edit-doc").value.trim();
    const tel = document.getElementById("admin-user-edit-tel").value.trim();
    const nacimiento = document.getElementById("admin-user-edit-nacimiento").value;
    const color = document.getElementById("admin-user-edit-color").value;
    const codigoInvitacion = document.getElementById("admin-user-edit-codigo").value;
    const rango = id === ADMIN_EMAIL ? "Administrador" : document.getElementById("admin-user-edit-rango").value;
    const inscripcion = document.getElementById("admin-user-edit-inscripcion").value;

    if(!nombre || !apellido || !color || !codigoInvitacion) return notify("⚠️ Completa nombre, apellido, equipo y código de grupo");
    if(doc && !/^\d{10}$/.test(doc)) return notify("⚠️ El documento debe tener exactamente 10 dígitos");
    if(tel && !/^\d{10}$/.test(tel)) return notify("⚠️ El WhatsApp debe tener exactamente 10 dígitos");
    if(!["Recreador", "Coordinador", "Coordinador General", "Administrador"].includes(rango)) return notify("⚠️ Selecciona un rango válido");
    if(!["NO", "SI"].includes(inscripcion)) return notify("⚠️ Selecciona un estado de inscripción válido");

    if(nacimiento) {
        const fechaNacimiento = new Date(`${nacimiento}T00:00:00`);
        if(Number.isNaN(fechaNacimiento.getTime()) || fechaNacimiento > new Date()) return notify("⚠️ La fecha de nacimiento no es válida");
    }

    const datosActualizados = { nombre, apellido, doc, tel, nacimiento, color, codigoInvitacion, rango, inscripcion };
    const cambioNombre = obtenerNombreCompletoUsuario(usuarioOriginal, "") !== `${nombre} ${apellido}`.trim();
    const cambioColor = String(usuarioOriginal.color || "") !== color;
    const liberarBoton = bloquearBotonActual("GUARDANDO...");

    try {
        await db.collection("usuarios").doc(id).update(datosActualizados);

        const indiceLocal = allUsers.findIndex(usuario => usuario.id === id);
        if(indiceLocal >= 0) allUsers[indiceLocal] = { ...allUsers[indiceLocal], ...datosActualizados };

        let consultasSincronizadas = 0;
        let sincronizacionIncompleta = false;
        if(cambioNombre || cambioColor || String(usuarioOriginal.tel || "") !== tel) {
            try {
                consultasSincronizadas = await sincronizarConsultasUsuarioEditado(id, `${nombre} ${apellido}`.trim(), color, tel);
            } catch(errorSincronizacion) {
                sincronizacionIncompleta = true;
                console.error("No se pudieron sincronizar todas las consultas del comprador", errorSincronizacion);
            }
        }

        programarRenderUsuarios();
        programarRenderBoletas();
        abrirCarnet(id);

        if(sincronizacionIncompleta) {
            notify("⚠️ Perfil guardado, pero algunas consultas de boletas no pudieron actualizarse");
        } else if(consultasSincronizadas > 0) {
            notify(`✅ Usuario corregido y ${consultasSincronizadas} boleta${consultasSincronizadas === 1 ? "" : "s"} sincronizada${consultasSincronizadas === 1 ? "" : "s"}`);
        } else {
            notify("✅ Datos del usuario actualizados");
        }
    } catch(error) {
        manejarError(error, "No se pudieron actualizar los datos del usuario");
    } finally {
        liberarBoton();
    }
}

function abrirCarnet(id, modoEdicion = false) {
    const u = allUsers.find(user => user.id === id);
    if (!u) return;

    const esAdmin = esAdministradorActual();
    const usuarioIdEvento = codificarDatoEvento(id);
    
    let boletasHtml = '';
    if (u.boletasEntregadas && u.boletasEntregadas.length > 0) {
        boletasHtml = `<div style="margin-top:15px; border-top:1px solid rgba(255,255,255,0.1); padding-top:15px; width:100%; text-align:center;">
            <span class="detail-label" style="display:block; margin-bottom:8px;">BOLETAS FÍSICAS ENTREGADAS (${u.boletasEntregadas.length})</span>
            <div style="display:flex; flex-wrap:wrap; gap:5px; justify-content:center;">
                ${u.boletasEntregadas.map(b => {
                    const boletaEvento = codificarDatoEvento(b);
                    const botonEliminar = esAdmin
                        ? `<button type="button" onclick="eliminarBoletaEntregada(decodeURIComponent('${boletaEvento}'), decodeURIComponent('${usuarioIdEvento}'))" title="Eliminar boleta física" aria-label="Eliminar boleta física ${escaparHTML(b)}" style="background:transparent; border:0; color:#ef4444; padding:0; margin-left:5px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>`
                        : '';
                    return `<span style="display:flex; align-items:center; background:var(--surface-soft); border:1px solid var(--border); color:var(--text-main); font-size:0.55rem; padding:4px 8px; border-radius:6px; font-weight:800;">${escaparHTML(b)}${botonEliminar}</span>`;
                }).join('')}
            </div>
        </div>`;
    } else {
        boletasHtml = `<div style="margin-top:15px; border-top:1px solid rgba(255,255,255,0.1); padding-top:15px; width:100%; text-align:center;">
            <span class="detail-label" style="display:block; margin-bottom:5px;">BOLETAS FÍSICAS ENTREGADAS (0)</span>
            <span style="font-size:0.55rem; color:var(--text-muted);">Ninguna boleta registrada</span>
        </div>`;
    }

    const contenidoUsuario = esAdmin && modoEdicion
        ? renderFormularioEdicionUsuario({ id, ...u }, usuarioIdEvento)
        : renderVistaUsuario({ id, ...u }, usuarioIdEvento, esAdmin);

    document.getElementById('carnet-detalle-render').innerHTML = `
        <div class="id-card-mini user-profile-card" style="margin:0;">
            ${contenidoUsuario}
            ${boletasHtml}
            <div class="card-brand-footer" style="margin-top:25px; border-top:1px solid rgba(255,255,255,0.1); padding-top:15px;">LOGISTICA & EVENTOS</div>
        </div>`;
    
    document.getElementById('modal-carnet').style.display = 'flex';
}

function cerrarModal() { document.getElementById('modal-carnet').style.display = 'none'; }
async function cambiarInscripcion(id, est) {
    const liberarBoton = bloquearBotonActual("GUARDANDO...");
    try {
        await db.collection("usuarios").doc(id).update({ inscripcion: est });
    } catch(error) {
        manejarError(error, "No se pudo cambiar la inscripción");
    } finally {
        liberarBoton();
    }
}

async function cambiarRol(id, rol) {
    const liberarBoton = bloquearBotonActual("GUARDANDO...");
    try {
        await db.collection("usuarios").doc(id).update({ rango: rol });
        notify("✅ Rango actualizado");
    } catch(error) {
        manejarError(error, "No se pudo actualizar el rango");
    } finally {
        liberarBoton();
    }
}

async function eliminarUsuario(id) {
    if(!confirm("¿Eliminar usuario permanentemente?")) return;
    const liberarBoton = bloquearBotonActual("ELIMINANDO...");
    try {
        await db.collection("usuarios").doc(id).delete();
        notify("🗑️ Usuario eliminado");
    } catch(error) {
        manejarError(error, "No se pudo eliminar el usuario");
    } finally {
        liberarBoton();
    }
}

async function eliminarReferenciasFirestoreEnLotes(referencias, limite = 450) {
    for(let inicio = 0; inicio < referencias.length; inicio += limite) {
        const lote = db.batch();
        referencias.slice(inicio, inicio + limite).forEach(referencia => lote.delete(referencia));
        await lote.commit();
    }
}

async function eliminarPersonalYBoletasPorCodigo() {
    if(auth.currentUser?.email !== ADMIN_EMAIL) {
        return notify("⚠️ Solo el administrador puede realizar esta acción");
    }

    const code = document.getElementById('del-staff-code-select').value;
    if(!code) return notify("⚠️ Selecciona un código de invitación primero");

    const liberarBoton = bloquearBotonActual("CONSULTANDO...");
    try {
        const [usuariosSnapshot, boletasSnapshot] = await Promise.all([
            db.collection("usuarios").where("codigoInvitacion", "==", code).get(),
            db.collection("boletas").get()
        ]);

        const usuariosABorrar = [];
        usuariosSnapshot.forEach(doc => {
            usuariosABorrar.push({ id: doc.id, ...doc.data() });
        });

        if(usuariosABorrar.length === 0) {
            return notify(`ℹ️ No hay usuarios registrados con el código ${code}`);
        }

        const idsUsuarios = new Set(usuariosABorrar.map(usuario => usuario.id));
        const boletasABorrar = [];
        boletasSnapshot.forEach(doc => {
            if(idsUsuarios.has(doc.data().vendedor)) boletasABorrar.push(doc);
        });

        const totalBoletasFisicas = usuariosABorrar.reduce((total, usuario) => {
            return total + (Array.isArray(usuario.boletasEntregadas) ? usuario.boletasEntregadas.length : 0);
        }, 0);

        const confirmado = confirm(
            `⚠️ ELIMINACIÓN DEFINITIVA\n\n` +
            `Código: ${code}\n` +
            `Usuarios: ${usuariosABorrar.length}\n` +
            `Boletas registradas: ${boletasABorrar.length}\n` +
            `Boletas físicas en perfiles: ${totalBoletasFisicas}\n\n` +
            `¿Deseas eliminar todos estos datos?`
        );
        if(!confirmado) return;

        const referenciasConsulta = await Promise.all(boletasABorrar.map(doc => {
            const datos = doc.data();
            const numero = normalizarNumeroBoletaConsulta(datos.n);
            const whatsapp = normalizarWhatsappConsulta(datos.t || datos.whatsapp);
            return /^\d{3}$/.test(numero) && /^\d{10}$/.test(whatsapp)
                ? obtenerReferenciaConsultaBoleta(numero, whatsapp)
                : null;
        }));

        const referenciasABorrar = [
            ...boletasABorrar.map(doc => doc.ref),
            ...referenciasConsulta.filter(Boolean),
            ...usuariosABorrar.map(usuario => db.collection("usuarios").doc(usuario.id))
        ];

        await eliminarReferenciasFirestoreEnLotes(referenciasABorrar);
        document.getElementById('del-staff-code-select').value = "";
        notify(`🗑️ Eliminados: ${usuariosABorrar.length} usuarios y ${boletasABorrar.length} boletas`);
    } catch(error) {
        manejarError(error, "No se pudieron eliminar el personal y sus boletas");
    } finally {
        liberarBoton();
    }
}

function textoPaginaPublica(valor, respaldo, maximo = 500) {
    const texto = String(valor ?? "").trim().replace(/\s+/g, " ");
    return (texto || String(respaldo || "")).slice(0, maximo);
}

function normalizarIconoPaginaPublica(valor, respaldo = "fa-star") {
    const icono = String(valor || "").trim();
    return /^fa-[a-z0-9-]{2,45}$/.test(icono) ? icono : respaldo;
}

function crearClaveCategoriaPaginaPublica(nombre) {
    const base = String(nombre || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48) || "evento";
    const existentes = new Set((configuracionPaginaPublica?.categorias || []).map(categoria => categoria.clave));
    if(!existentes.has(base)) return base;
    let numero = 2;
    while(existentes.has(`${base}-${numero}`)) numero += 1;
    return `${base}-${numero}`;
}

function normalizarCategoriaPaginaPublica(categoria = {}) {
    const clave = String(categoria.clave || "").trim().toLowerCase();
    const nombre = textoPaginaPublica(categoria.nombre, "", 60);
    if(!/^[a-z0-9][a-z0-9-]{1,59}$/.test(clave) || !nombre) return null;
    return { clave, nombre, icono: normalizarIconoPaginaPublica(categoria.icono) };
}

function normalizarServicioPaginaPublica(servicio = {}) {
    const titulo = textoPaginaPublica(servicio.titulo, "", 80);
    const descripcion = textoPaginaPublica(servicio.descripcion, "", 300);
    if(!titulo || !descripcion) return null;
    return { titulo, descripcion, icono: normalizarIconoPaginaPublica(servicio.icono) };
}

function normalizarContenidoPaginaPublica(contenido = {}) {
    const base = CONTENIDO_PAGINA_PUBLICA_POR_DEFECTO;
    const servicios = (Array.isArray(contenido.servicios) ? contenido.servicios : base.servicios)
        .slice(0, MAXIMO_SERVICIOS_PAGINA_PUBLICA)
        .map(normalizarServicioPaginaPublica)
        .filter(Boolean);
    const etiquetas = (Array.isArray(contenido.capacitacionEtiquetas) ? contenido.capacitacionEtiquetas : base.capacitacionEtiquetas)
        .map(valor => textoPaginaPublica(valor, "", 60))
        .filter(Boolean)
        .slice(0, 10);
    return {
        ubicacion: textoPaginaPublica(contenido.ubicacion, base.ubicacion, 100),
        heroEtiqueta: textoPaginaPublica(contenido.heroEtiqueta, base.heroEtiqueta, 100),
        heroTitulo: textoPaginaPublica(contenido.heroTitulo, base.heroTitulo, 140),
        heroDescripcion: textoPaginaPublica(contenido.heroDescripcion, base.heroDescripcion, 500),
        heroInsignia: textoPaginaPublica(contenido.heroInsignia, base.heroInsignia, 80),
        serviciosEtiqueta: textoPaginaPublica(contenido.serviciosEtiqueta, base.serviciosEtiqueta, 100),
        serviciosTitulo: textoPaginaPublica(contenido.serviciosTitulo, base.serviciosTitulo, 140),
        serviciosDescripcion: textoPaginaPublica(contenido.serviciosDescripcion, base.serviciosDescripcion, 500),
        servicios: servicios.length ? servicios : base.servicios.map(servicio => ({ ...servicio })),
        galeriaEtiqueta: textoPaginaPublica(contenido.galeriaEtiqueta, base.galeriaEtiqueta, 100),
        galeriaTitulo: textoPaginaPublica(contenido.galeriaTitulo, base.galeriaTitulo, 140),
        galeriaDescripcion: textoPaginaPublica(contenido.galeriaDescripcion, base.galeriaDescripcion, 500),
        capacitacionEtiqueta: textoPaginaPublica(contenido.capacitacionEtiqueta, base.capacitacionEtiqueta, 100),
        capacitacionTitulo: textoPaginaPublica(contenido.capacitacionTitulo, base.capacitacionTitulo, 140),
        capacitacionDescripcion: textoPaginaPublica(contenido.capacitacionDescripcion, base.capacitacionDescripcion, 500),
        capacitacionEtiquetas: etiquetas.length ? etiquetas : [...base.capacitacionEtiquetas],
        cotizacionEtiqueta: textoPaginaPublica(contenido.cotizacionEtiqueta, base.cotizacionEtiqueta, 100),
        cotizacionTitulo: textoPaginaPublica(contenido.cotizacionTitulo, base.cotizacionTitulo, 140),
        cotizacionDescripcion: textoPaginaPublica(contenido.cotizacionDescripcion, base.cotizacionDescripcion, 500),
        piePagina: textoPaginaPublica(contenido.piePagina, base.piePagina, 180)
    };
}

function obtenerCategoriaEventoPublico(clave) {
    return (configuracionPaginaPublica?.categorias || CATEGORIAS_EVENTOS_PUBLICOS_POR_DEFECTO)
        .find(categoria => categoria.clave === String(clave || "").trim()) || null;
}

function normalizarUrlRedSocialPublica(valor, red) {
    const urlSegura = obtenerUrlHttpSegura(valor);
    if(!urlSegura) return "";
    try {
        const host = new URL(urlSegura).hostname.toLowerCase().replace(/^www\./, "");
        const dominio = red === "instagram" ? "instagram.com" : "tiktok.com";
        return (host === dominio || host.endsWith(`.${dominio}`)) ? urlSegura : "";
    } catch(error) {
        return "";
    }
}

function normalizarAsesorPaginaPublica(asesor = {}) {
    const nombre = textoPaginaPublica(asesor.nombre, "", 80);
    const coordinador = textoPaginaPublica(asesor.coordinador, "", 100);
    const whatsapp = normalizarWhatsappConsulta(asesor.whatsapp);
    if(!nombre || !coordinador || !/^\d{10}$/.test(whatsapp)) return null;
    return { nombre, coordinador, whatsapp };
}

function normalizarConfiguracionPaginaPublica(datos = {}) {
    const asesores = [];
    const nombres = new Set();
    (Array.isArray(datos.asesores) ? datos.asesores : []).slice(0, MAXIMO_ASESORES_PAGINA_PUBLICA).forEach(valor => {
        const asesor = normalizarAsesorPaginaPublica(valor);
        const clave = normalizarClaveColor(asesor?.nombre);
        if(!asesor || !clave || nombres.has(clave)) return;
        nombres.add(clave);
        asesores.push(asesor);
    });

    const categorias = [];
    const clavesCategorias = new Set();
    (Array.isArray(datos.categorias) ? datos.categorias : CATEGORIAS_EVENTOS_PUBLICOS_POR_DEFECTO)
        .slice(0, MAXIMO_CATEGORIAS_EVENTOS_PUBLICOS)
        .forEach(valor => {
            const categoria = normalizarCategoriaPaginaPublica(valor);
            if(!categoria || clavesCategorias.has(categoria.clave)) return;
            clavesCategorias.add(categoria.clave);
            categorias.push(categoria);
        });

    return {
        instagram: normalizarUrlRedSocialPublica(datos.instagram, "instagram"),
        tiktok: normalizarUrlRedSocialPublica(datos.tiktok, "tiktok"),
        asesores,
        categorias: categorias.length ? categorias : CATEGORIAS_EVENTOS_PUBLICOS_POR_DEFECTO.map(categoria => ({ ...categoria })),
        contenido: normalizarContenidoPaginaPublica(datos.contenido)
    };
}

function asignarTextoPaginaPublica(id, valor) {
    const elemento = document.getElementById(id);
    if(elemento) elemento.textContent = valor;
}

function renderContenidoPaginaPublica() {
    const contenido = configuracionPaginaPublica.contenido;
    if(!contenido) return;
    const textos = {
        "public-location-text": contenido.ubicacion,
        "public-hero-eyebrow": contenido.heroEtiqueta,
        "public-site-title": contenido.heroTitulo,
        "public-hero-description": contenido.heroDescripcion,
        "public-hero-badge-text": contenido.heroInsignia,
        "public-services-eyebrow": contenido.serviciosEtiqueta,
        "public-services-title": contenido.serviciosTitulo,
        "public-services-description": contenido.serviciosDescripcion,
        "public-gallery-eyebrow": contenido.galeriaEtiqueta,
        "public-gallery-title": contenido.galeriaTitulo,
        "public-gallery-description": contenido.galeriaDescripcion,
        "public-training-eyebrow": contenido.capacitacionEtiqueta,
        "public-training-title": contenido.capacitacionTitulo,
        "public-training-description": contenido.capacitacionDescripcion,
        "public-quote-eyebrow": contenido.cotizacionEtiqueta,
        "public-quote-title": contenido.cotizacionTitulo,
        "public-quote-description": contenido.cotizacionDescripcion,
        "public-footer-tagline": contenido.piePagina
    };
    Object.entries(textos).forEach(([id, valor]) => asignarTextoPaginaPublica(id, valor));

    const servicios = document.getElementById("public-services-grid");
    if(servicios) {
        servicios.replaceChildren();
        contenido.servicios.forEach(servicio => {
            const tarjeta = document.createElement("article");
            const icono = document.createElement("i");
            icono.className = `fa-solid ${servicio.icono}`;
            const titulo = document.createElement("h3");
            titulo.textContent = servicio.titulo;
            const descripcion = document.createElement("p");
            descripcion.textContent = servicio.descripcion;
            tarjeta.append(icono, titulo, descripcion);
            servicios.appendChild(tarjeta);
        });
    }

    const etiquetas = document.getElementById("public-training-tags");
    if(etiquetas) {
        etiquetas.replaceChildren();
        contenido.capacitacionEtiquetas.forEach(valor => {
            const etiqueta = document.createElement("span");
            etiqueta.textContent = valor;
            etiquetas.appendChild(etiqueta);
        });
    }
}

function renderSelectoresCategoriasPaginaPublica() {
    const categoriaMedio = document.getElementById("admin-public-media-category");
    if(categoriaMedio) {
        const anterior = categoriaMedio.value;
        categoriaMedio.replaceChildren();
        configuracionPaginaPublica.categorias.forEach(categoria => {
            const opcion = document.createElement("option");
            opcion.value = categoria.clave;
            opcion.textContent = categoria.nombre;
            categoriaMedio.appendChild(opcion);
        });
        if(configuracionPaginaPublica.categorias.some(categoria => categoria.clave === anterior)) categoriaMedio.value = anterior;
    }

    const tipoCotizacion = document.getElementById("public-quote-type");
    if(tipoCotizacion) {
        const anterior = tipoCotizacion.value;
        tipoCotizacion.replaceChildren();
        const indicacion = document.createElement("option");
        indicacion.value = "";
        indicacion.disabled = true;
        indicacion.textContent = "Selecciona una opción";
        tipoCotizacion.appendChild(indicacion);
        configuracionPaginaPublica.categorias.forEach(categoria => {
            const opcion = document.createElement("option");
            opcion.value = categoria.nombre;
            opcion.textContent = categoria.nombre;
            tipoCotizacion.appendChild(opcion);
        });
        ["Capacitación", "Otro"].forEach(valor => {
            const opcion = document.createElement("option");
            opcion.value = valor;
            opcion.textContent = valor;
            tipoCotizacion.appendChild(opcion);
        });
        tipoCotizacion.value = Array.from(tipoCotizacion.options).some(opcion => opcion.value === anterior) ? anterior : "";
        indicacion.selected = !tipoCotizacion.value;
    }
}

function renderRedesSocialesPublicas() {
    const contenedor = document.getElementById("public-social-links");
    const instagram = document.getElementById("public-instagram-link");
    const tiktok = document.getElementById("public-tiktok-link");
    if(!contenedor || !instagram || !tiktok) return;
    [[instagram, configuracionPaginaPublica.instagram], [tiktok, configuracionPaginaPublica.tiktok]].forEach(([enlace, url]) => {
        enlace.hidden = !url;
        if(url) enlace.href = url;
        else enlace.removeAttribute("href");
    });
    contenedor.hidden = !configuracionPaginaPublica.instagram && !configuracionPaginaPublica.tiktok;
    const botonFlotante = document.getElementById("floating-tiktok-link");
    if(botonFlotante) botonFlotante.title = configuracionPaginaPublica.tiktok ? "Visitar TikTok" : "TikTok: configura el enlace en Administración";
}

function abrirTikTokPublico() {
    if(!puedeVerPaginaEquipoVerde()) return notify("⛔ TikTok está disponible para el Equipo Verde");
    const url = normalizarUrlRedSocialPublica(configuracionPaginaPublica.tiktok, "tiktok");
    if(!url) return notify("ℹ️ El perfil de TikTok todavía no está configurado");
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
}

function obtenerAsesorPaginaPublicaPorValor(valor) {
    if(!String(valor || "").startsWith("asesor:")) return null;
    const indice = Number(String(valor).split(":")[1]);
    return Number.isInteger(indice) ? configuracionPaginaPublica.asesores[indice] || null : null;
}

function guardarAsesorPaginaPublicaSeleccionado(nombre) {
    asesorPaginaPublicaSeleccionado = String(nombre || "");
    try {
        if(asesorPaginaPublicaSeleccionado) sessionStorage.setItem(CLAVE_ASESOR_PUBLICO_SELECCIONADO, asesorPaginaPublicaSeleccionado);
        else sessionStorage.removeItem(CLAVE_ASESOR_PUBLICO_SELECCIONADO);
    } catch(error) {
        console.warn("No se pudo recordar el asesor seleccionado", error);
    }
    actualizarBotonWhatsappPublico();
}

function obtenerAsesorPaginaPublicaSeleccionado() {
    let nombre = asesorPaginaPublicaSeleccionado;
    if(!nombre) {
        try { nombre = sessionStorage.getItem(CLAVE_ASESOR_PUBLICO_SELECCIONADO) || ""; } catch(error) { nombre = ""; }
    }
    const asesor = configuracionPaginaPublica.asesores.find(valor => normalizarClaveColor(valor.nombre) === normalizarClaveColor(nombre)) || null;
    if(!asesor && nombre) guardarAsesorPaginaPublicaSeleccionado("");
    return asesor;
}

function actualizarBotonWhatsappPublico() {
    const boton = document.getElementById("public-hero-whatsapp-button");
    if(!boton) return;
    const asesor = obtenerAsesorPaginaPublicaSeleccionado();
    const texto = boton.querySelector("span");
    if(texto) texto.textContent = asesor ? `HABLAR CON ${asesor.nombre.toUpperCase()}` : "HABLAR POR WHATSAPP";
}

function crearOpcionesAsesoresPaginaPublica(selector, incluirGeneral = false) {
    if(!selector) return;
    const anterior = selector.value;
    selector.replaceChildren();
    const indicacion = document.createElement("option");
    indicacion.value = "";
    indicacion.disabled = true;
    indicacion.textContent = configuracionPaginaPublica.asesores.length ? "Selecciona el asesor que te está ayudando" : "No hay asesores configurados";
    selector.appendChild(indicacion);
    configuracionPaginaPublica.asesores.forEach((asesor, indice) => {
        const opcion = document.createElement("option");
        opcion.value = `asesor:${indice}`;
        opcion.textContent = `${asesor.nombre} · Coordina ${asesor.coordinador}`;
        selector.appendChild(opcion);
    });
    if(incluirGeneral) {
        const general = document.createElement("option");
        general.value = "general";
        general.textContent = "Ningún asesor / contacto general";
        selector.appendChild(general);
    }
    const asesorSeleccionado = obtenerAsesorPaginaPublicaSeleccionado();
    const indiceSeleccionado = asesorSeleccionado ? configuracionPaginaPublica.asesores.indexOf(asesorSeleccionado) : -1;
    const valorPreferido = indiceSeleccionado >= 0 ? `asesor:${indiceSeleccionado}` : anterior;
    selector.value = Array.from(selector.options).some(opcion => opcion.value === valorPreferido) ? valorPreferido : "";
    indicacion.selected = !selector.value;
}

function renderSeleccionAsesorCotizacion() {
    crearOpcionesAsesoresPaginaPublica(document.getElementById("public-quote-advisor"), true);
    crearOpcionesAsesoresPaginaPublica(document.getElementById("public-whatsapp-advisor-select"), false);
    actualizarBotonWhatsappPublico();
}

function seleccionarAsesorCotizacionPublica(valor) {
    const asesor = obtenerAsesorPaginaPublicaPorValor(valor);
    guardarAsesorPaginaPublicaSeleccionado(asesor?.nombre || "");
}

function abrirWhatsappPaginaPublica(asesor) {
    const telefono = asesor?.whatsapp || CONTACTO_PUBLICO_WHATSAPP;
    const saludo = asesor
        ? `Hola, elegí al asesor *${asesor.nombre}* y deseo recibir información sobre sus servicios de eventos.`
        : "Hola, deseo recibir información sobre sus servicios de eventos.";
    const enlace = document.createElement("a");
    enlace.href = `https://wa.me/57${telefono}?text=${encodeURIComponent(saludo)}`;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
}

function hablarPorWhatsappPublico() {
    const asesor = obtenerAsesorPaginaPublicaSeleccionado();
    if(asesor) return abrirWhatsappPaginaPublica(asesor);
    if(!configuracionPaginaPublica.asesores.length) {
        notify("ℹ️ Aún no hay asesores configurados. Te dirigiremos al contacto general");
        return abrirWhatsappPaginaPublica(null);
    }
    const modal = document.getElementById("public-advisor-modal");
    if(modal) modal.hidden = false;
}

function cerrarSelectorAsesorPublico() {
    const modal = document.getElementById("public-advisor-modal");
    if(modal) modal.hidden = true;
}

function confirmarAsesorWhatsappPublico() {
    const selector = document.getElementById("public-whatsapp-advisor-select");
    const asesor = obtenerAsesorPaginaPublicaPorValor(selector?.value);
    if(!asesor) return notify("⚠️ Selecciona el asesor que te está atendiendo");
    guardarAsesorPaginaPublicaSeleccionado(asesor.nombre);
    const selectorCotizacion = document.getElementById("public-quote-advisor");
    if(selectorCotizacion) selectorCotizacion.value = selector.value;
    cerrarSelectorAsesorPublico();
    abrirWhatsappPaginaPublica(asesor);
}

function renderListaAsesoresPaginaPublica() {
    const contenedor = document.getElementById("admin-public-advisors-list");
    if(!contenedor || !esAdministradorActual()) return;
    contenedor.replaceChildren();
    if(!configuracionPaginaPublica.asesores.length) {
        const vacio = document.createElement("p");
        vacio.className = "admin-public-advisors-empty";
        vacio.textContent = "Todavía no hay asesores configurados.";
        contenedor.appendChild(vacio);
        return;
    }
    configuracionPaginaPublica.asesores.forEach((asesor, indice) => {
        const fila = document.createElement("article");
        fila.className = "admin-public-advisor-item";
        const informacion = document.createElement("div");
        const nombre = document.createElement("strong");
        nombre.textContent = asesor.nombre;
        const detalle = document.createElement("span");
        detalle.textContent = `${asesor.coordinador} · ${asesor.whatsapp}`;
        informacion.append(nombre, detalle);
        const acciones = document.createElement("div");
        acciones.className = "admin-public-item-actions";
        const editar = document.createElement("button");
        editar.type = "button";
        editar.className = "btn-mini btn-edit";
        editar.innerHTML = '<i class="fa-solid fa-pen"></i> EDITAR';
        editar.addEventListener("click", () => editarAsesorPaginaPublica(indice));
        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "btn-mini btn-delete";
        eliminar.innerHTML = '<i class="fa-solid fa-user-minus"></i> QUITAR';
        eliminar.addEventListener("click", () => eliminarAsesorPaginaPublica(indice));
        acciones.append(editar, eliminar);
        fila.append(informacion, acciones);
        contenedor.appendChild(fila);
    });
}

function renderCategoriasAdministradorPaginaPublica() {
    const contenedor = document.getElementById("admin-public-categories-list");
    if(!contenedor || !esAdministradorActual()) return;
    contenedor.replaceChildren();
    configuracionPaginaPublica.categorias.forEach(categoria => {
        const fila = document.createElement("article");
        fila.className = "admin-public-category-item";
        const informacion = document.createElement("div");
        const icono = document.createElement("i");
        icono.className = `fa-solid ${categoria.icono}`;
        const nombre = document.createElement("strong");
        nombre.textContent = categoria.nombre;
        const cantidad = document.createElement("span");
        cantidad.textContent = `${galeriaPublica.filter(medio => medio.categoria === categoria.clave).length} publicaciones`;
        informacion.append(icono, nombre, cantidad);
        const acciones = document.createElement("div");
        acciones.className = "admin-public-item-actions";
        const editar = document.createElement("button");
        editar.type = "button";
        editar.className = "btn-mini btn-edit";
        editar.innerHTML = '<i class="fa-solid fa-pen"></i> EDITAR';
        editar.addEventListener("click", () => editarCategoriaEventoPublico(categoria.clave));
        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "btn-mini btn-delete";
        eliminar.innerHTML = '<i class="fa-solid fa-trash-can"></i> ELIMINAR';
        eliminar.addEventListener("click", () => eliminarCategoriaEventoPublico(categoria.clave));
        acciones.append(editar, eliminar);
        fila.append(informacion, acciones);
        contenedor.appendChild(fila);
    });
}

function cancelarEdicionCategoriaEventoPublico() {
    categoriaEventoPublicoEnEdicion = "";
    const nombre = document.getElementById("admin-public-category-name");
    const icono = document.getElementById("admin-public-category-icon");
    const guardar = document.getElementById("admin-public-category-save");
    const cancelar = document.getElementById("admin-public-category-cancel");
    if(nombre) nombre.value = "";
    if(icono) icono.value = "fa-star";
    if(guardar) guardar.innerHTML = '<i class="fa-solid fa-plus"></i> AGREGAR TIPO';
    if(cancelar) cancelar.hidden = true;
}

function editarCategoriaEventoPublico(clave) {
    const categoria = obtenerCategoriaEventoPublico(clave);
    if(!categoria) return;
    categoriaEventoPublicoEnEdicion = categoria.clave;
    document.getElementById("admin-public-category-name").value = categoria.nombre;
    document.getElementById("admin-public-category-icon").value = categoria.icono;
    document.getElementById("admin-public-category-save").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> ACTUALIZAR TIPO';
    document.getElementById("admin-public-category-cancel").hidden = false;
}

function guardarCategoriaEventoPublico() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede modificar tipos de evento");
    if(!configuracionPaginaPublicaCargada) return notify("⚠️ Espera a que cargue la página web antes de editarla");
    const nombre = textoPaginaPublica(document.getElementById("admin-public-category-name")?.value, "", 60);
    const icono = normalizarIconoPaginaPublica(document.getElementById("admin-public-category-icon")?.value);
    if(!nombre) return notify("⚠️ Escribe el nombre del tipo de evento");
    const duplicada = configuracionPaginaPublica.categorias.some(categoria => normalizarClaveColor(categoria.nombre) === normalizarClaveColor(nombre) && categoria.clave !== categoriaEventoPublicoEnEdicion);
    if(duplicada) return notify("⚠️ Ya existe un tipo de evento con ese nombre");
    if(categoriaEventoPublicoEnEdicion) {
        const categoria = obtenerCategoriaEventoPublico(categoriaEventoPublicoEnEdicion);
        if(!categoria) return;
        categoria.nombre = nombre;
        categoria.icono = icono;
        notify("✅ Tipo de evento actualizado. Guarda toda la página para publicarlo");
    } else {
        if(configuracionPaginaPublica.categorias.length >= MAXIMO_CATEGORIAS_EVENTOS_PUBLICOS) return notify(`⚠️ Máximo ${MAXIMO_CATEGORIAS_EVENTOS_PUBLICOS} tipos de evento`);
        configuracionPaginaPublica.categorias.push({ clave: crearClaveCategoriaPaginaPublica(nombre), nombre, icono });
        notify("✅ Tipo de evento agregado. Guarda toda la página para publicarlo");
    }
    categoriasPaginaPublicaPendientes = true;
    cancelarEdicionCategoriaEventoPublico();
    renderConfiguracionPaginaPublica();
}

async function eliminarCategoriaEventoPublico(clave) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar tipos de evento");
    if(!configuracionPaginaPublicaCargada) return notify("⚠️ Espera a que cargue la página web antes de editarla");
    const categoria = obtenerCategoriaEventoPublico(clave);
    if(!categoria) return;
    if(configuracionPaginaPublica.categorias.length <= 1) return notify("⚠️ La página debe conservar al menos un tipo de evento");
    if(await cargarGaleriaPublica(true) === null) {
        return notify("⚠️ No se pudo comprobar si el tipo tiene publicaciones. Inténtalo nuevamente");
    }
    const usadas = galeriaPublica.filter(medio => medio.categoria === clave).length;
    if(usadas) return notify(`⚠️ No puedes eliminar ${categoria.nombre}: tiene ${usadas} publicaciones. Edítalas o elimínalas primero`);
    if(!confirm(`¿Eliminar el tipo de evento “${categoria.nombre}”?`)) return;
    configuracionPaginaPublica.categorias = configuracionPaginaPublica.categorias.filter(valor => valor.clave !== clave);
    categoriasPaginaPublicaPendientes = true;
    if(categoriaGaleriaPublicaActiva === clave) categoriaGaleriaPublicaActiva = "todos";
    cancelarEdicionCategoriaEventoPublico();
    renderConfiguracionPaginaPublica();
    notify("🗑️ Tipo eliminado. Guarda toda la página para publicar el cambio");
}

function renderServiciosAdministradorPaginaPublica() {
    const contenedor = document.getElementById("admin-public-services-list");
    if(!contenedor || !esAdministradorActual()) return;
    contenedor.replaceChildren();
    configuracionPaginaPublica.contenido.servicios.forEach((servicio, indice) => {
        const fila = document.createElement("article");
        fila.className = "admin-public-service-item";
        const informacion = document.createElement("div");
        const icono = document.createElement("i");
        icono.className = `fa-solid ${servicio.icono}`;
        const textos = document.createElement("div");
        const titulo = document.createElement("strong");
        titulo.textContent = servicio.titulo;
        const descripcion = document.createElement("span");
        descripcion.textContent = servicio.descripcion;
        textos.append(titulo, descripcion);
        informacion.append(icono, textos);
        const acciones = document.createElement("div");
        acciones.className = "admin-public-item-actions";
        const editar = document.createElement("button");
        editar.type = "button";
        editar.className = "btn-mini btn-edit";
        editar.innerHTML = '<i class="fa-solid fa-pen"></i> EDITAR';
        editar.addEventListener("click", () => editarServicioPaginaPublica(indice));
        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "btn-mini btn-delete";
        eliminar.innerHTML = '<i class="fa-solid fa-trash-can"></i> ELIMINAR';
        eliminar.addEventListener("click", () => eliminarServicioPaginaPublica(indice));
        acciones.append(editar, eliminar);
        fila.append(informacion, acciones);
        contenedor.appendChild(fila);
    });
}

function cancelarEdicionServicioPaginaPublica() {
    servicioPaginaPublicaEnEdicion = -1;
    ["admin-public-service-title", "admin-public-service-description"].forEach(id => { const campo = document.getElementById(id); if(campo) campo.value = ""; });
    const icono = document.getElementById("admin-public-service-icon");
    const guardar = document.getElementById("admin-public-service-save");
    const cancelar = document.getElementById("admin-public-service-cancel");
    if(icono) icono.value = "fa-star";
    if(guardar) guardar.innerHTML = '<i class="fa-solid fa-plus"></i> AGREGAR SERVICIO';
    if(cancelar) cancelar.hidden = true;
}

function editarServicioPaginaPublica(indice) {
    const servicio = configuracionPaginaPublica.contenido.servicios[indice];
    if(!servicio) return;
    servicioPaginaPublicaEnEdicion = indice;
    document.getElementById("admin-public-service-title").value = servicio.titulo;
    document.getElementById("admin-public-service-description").value = servicio.descripcion;
    document.getElementById("admin-public-service-icon").value = servicio.icono;
    document.getElementById("admin-public-service-save").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> ACTUALIZAR SERVICIO';
    document.getElementById("admin-public-service-cancel").hidden = false;
}

function guardarServicioPaginaPublica() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede modificar servicios");
    if(!configuracionPaginaPublicaCargada) return notify("⚠️ Espera a que cargue la página web antes de editarla");
    const servicio = normalizarServicioPaginaPublica({
        titulo: document.getElementById("admin-public-service-title")?.value,
        descripcion: document.getElementById("admin-public-service-description")?.value,
        icono: document.getElementById("admin-public-service-icon")?.value
    });
    if(!servicio) return notify("⚠️ Completa el nombre y la descripción del servicio");
    if(servicioPaginaPublicaEnEdicion >= 0) configuracionPaginaPublica.contenido.servicios[servicioPaginaPublicaEnEdicion] = servicio;
    else {
        if(configuracionPaginaPublica.contenido.servicios.length >= MAXIMO_SERVICIOS_PAGINA_PUBLICA) return notify(`⚠️ Máximo ${MAXIMO_SERVICIOS_PAGINA_PUBLICA} servicios`);
        configuracionPaginaPublica.contenido.servicios.push(servicio);
    }
    cancelarEdicionServicioPaginaPublica();
    renderContenidoPaginaPublica();
    renderServiciosAdministradorPaginaPublica();
    notify("✅ Servicio actualizado. Guarda toda la página para publicarlo");
}

function eliminarServicioPaginaPublica(indice) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar servicios");
    if(!configuracionPaginaPublicaCargada) return notify("⚠️ Espera a que cargue la página web antes de editarla");
    const servicio = configuracionPaginaPublica.contenido.servicios[indice];
    if(!servicio || !confirm(`¿Eliminar el servicio “${servicio.titulo}”?`)) return;
    configuracionPaginaPublica.contenido.servicios.splice(indice, 1);
    cancelarEdicionServicioPaginaPublica();
    renderContenidoPaginaPublica();
    renderServiciosAdministradorPaginaPublica();
    notify("🗑️ Servicio eliminado. Guarda toda la página para publicar el cambio");
}

function leerContenidoPaginaPublicaDesdeFormulario() {
    const actual = configuracionPaginaPublica.contenido;
    const valor = (id, respaldo) => document.getElementById(id)?.value ?? respaldo;
    return normalizarContenidoPaginaPublica({
        ubicacion: valor("admin-content-location", actual.ubicacion),
        heroEtiqueta: valor("admin-content-hero-label", actual.heroEtiqueta),
        heroTitulo: valor("admin-content-hero-title", actual.heroTitulo),
        heroDescripcion: valor("admin-content-hero-description", actual.heroDescripcion),
        heroInsignia: valor("admin-content-hero-badge", actual.heroInsignia),
        serviciosEtiqueta: valor("admin-content-services-label", actual.serviciosEtiqueta),
        serviciosTitulo: valor("admin-content-services-title", actual.serviciosTitulo),
        serviciosDescripcion: valor("admin-content-services-description", actual.serviciosDescripcion),
        servicios: actual.servicios,
        galeriaEtiqueta: valor("admin-content-gallery-label", actual.galeriaEtiqueta),
        galeriaTitulo: valor("admin-content-gallery-title", actual.galeriaTitulo),
        galeriaDescripcion: valor("admin-content-gallery-description", actual.galeriaDescripcion),
        capacitacionEtiqueta: valor("admin-content-training-label", actual.capacitacionEtiqueta),
        capacitacionTitulo: valor("admin-content-training-title", actual.capacitacionTitulo),
        capacitacionDescripcion: valor("admin-content-training-description", actual.capacitacionDescripcion),
        capacitacionEtiquetas: String(valor("admin-content-training-tags", actual.capacitacionEtiquetas.join(", "))).split(","),
        cotizacionEtiqueta: valor("admin-content-quote-label", actual.cotizacionEtiqueta),
        cotizacionTitulo: valor("admin-content-quote-title", actual.cotizacionTitulo),
        cotizacionDescripcion: valor("admin-content-quote-description", actual.cotizacionDescripcion),
        piePagina: valor("admin-content-footer", actual.piePagina)
    });
}

function sincronizarCamposConfiguracionPaginaPublica() {
    const instagram = document.getElementById("admin-public-instagram");
    const tiktok = document.getElementById("admin-public-tiktok");
    if(instagram) instagram.value = configuracionPaginaPublica.instagram;
    if(tiktok) tiktok.value = configuracionPaginaPublica.tiktok;
    const contenido = configuracionPaginaPublica.contenido;
    const campos = {
        "admin-content-location": contenido.ubicacion,
        "admin-content-hero-label": contenido.heroEtiqueta,
        "admin-content-hero-title": contenido.heroTitulo,
        "admin-content-hero-description": contenido.heroDescripcion,
        "admin-content-hero-badge": contenido.heroInsignia,
        "admin-content-services-label": contenido.serviciosEtiqueta,
        "admin-content-services-title": contenido.serviciosTitulo,
        "admin-content-services-description": contenido.serviciosDescripcion,
        "admin-content-gallery-label": contenido.galeriaEtiqueta,
        "admin-content-gallery-title": contenido.galeriaTitulo,
        "admin-content-gallery-description": contenido.galeriaDescripcion,
        "admin-content-training-label": contenido.capacitacionEtiqueta,
        "admin-content-training-title": contenido.capacitacionTitulo,
        "admin-content-training-description": contenido.capacitacionDescripcion,
        "admin-content-training-tags": contenido.capacitacionEtiquetas.join(", "),
        "admin-content-quote-label": contenido.cotizacionEtiqueta,
        "admin-content-quote-title": contenido.cotizacionTitulo,
        "admin-content-quote-description": contenido.cotizacionDescripcion,
        "admin-content-footer": contenido.piePagina
    };
    Object.entries(campos).forEach(([id, valor]) => { const campo = document.getElementById(id); if(campo) campo.value = valor; });
    renderListaAsesoresPaginaPublica();
    renderCategoriasAdministradorPaginaPublica();
    renderServiciosAdministradorPaginaPublica();
}

function renderConfiguracionPaginaPublica() {
    renderRedesSocialesPublicas();
    renderContenidoPaginaPublica();
    renderSelectoresCategoriasPaginaPublica();
    renderSeleccionAsesorCotizacion();
    renderListaAsesoresPaginaPublica();
    renderCategoriasAdministradorPaginaPublica();
    renderServiciosAdministradorPaginaPublica();
    renderGaleriaPublica();
}

async function cargarConfiguracionPaginaPublica(forzar = false) {
    if(cargaConfiguracionPaginaPublicaEnCurso) return cargaConfiguracionPaginaPublicaEnCurso;
    if(configuracionPaginaPublicaCargada && !forzar) {
        renderConfiguracionPaginaPublica();
        return configuracionPaginaPublica;
    }
    const habiaConfiguracionCargada = configuracionPaginaPublicaCargada;
    cargaConfiguracionPaginaPublicaEnCurso = (async () => {
        try {
            await FIRESTORE_READY;
            const documento = await db.collection("configuracion").doc(DOCUMENTO_CONFIGURACION_PAGINA_PUBLICA).get();
            configuracionPaginaPublica = normalizarConfiguracionPaginaPublica(documento.exists ? documento.data() : {});
            configuracionPaginaPublicaCargada = true;
            categoriasPaginaPublicaPendientes = false;
            renderConfiguracionPaginaPublica();
            if(esAdministradorActual()) sincronizarCamposConfiguracionPaginaPublica();
            return configuracionPaginaPublica;
        } catch(error) {
            console.error("No se pudo cargar la configuración de la página pública", error);
            if(!habiaConfiguracionCargada) configuracionPaginaPublica = normalizarConfiguracionPaginaPublica();
            configuracionPaginaPublicaCargada = false;
            renderConfiguracionPaginaPublica();
            if(esAdministradorActual()) manejarError(error, "No se pudo cargar la página pública");
            return configuracionPaginaPublica;
        }
    })().finally(() => { cargaConfiguracionPaginaPublicaEnCurso = null; });
    return cargaConfiguracionPaginaPublicaEnCurso;
}

async function cargarResultadoSorteoAdmin() {
    if(!esAdministradorActual()) return;
    try {
        const documento = await db.collection("configuracion").doc(DOCUMENTO_RESULTADO_SORTEO).get();
        resultadoSorteoActual = documento.exists ? normalizarResultadoSorteo(documento.data()) : normalizarResultadoSorteo();
        const numero = document.getElementById("admin-winning-ticket");
        const premio = document.getElementById("admin-winning-prize");
        const publicado = document.getElementById("admin-winning-published");
        const estado = document.getElementById("admin-winning-status");
        if(numero) numero.value = resultadoSorteoActual.numero;
        if(premio) premio.value = resultadoSorteoActual.premio;
        if(publicado) publicado.checked = resultadoSorteoActual.publicado;
        if(estado) estado.textContent = resultadoSorteoActual.publicado
            ? `Publicado: boleta N.º ${resultadoSorteoActual.numero} · ${resultadoSorteoActual.premio}`
            : "El resultado está oculto para los compradores.";
    } catch(error) {
        manejarError(error, "No se pudo cargar el resultado del sorteo");
    }
}

async function guardarResultadoSorteo() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede publicar el resultado");
    const numero = normalizarNumeroBoletaConsulta(document.getElementById("admin-winning-ticket")?.value);
    const premio = String(document.getElementById("admin-winning-prize")?.value || "").trim();
    const publicado = document.getElementById("admin-winning-published")?.checked === true;
    if(!/^\d{3}$/.test(numero)) return notify("⚠️ Ingresa los 3 dígitos de la boleta ganadora");
    if(!premio) return notify("⚠️ Escribe el nombre del premio");
    const liberarBoton = bloquearBotonActual("GUARDANDO...");
    try {
        await db.collection("configuracion").doc(DOCUMENTO_RESULTADO_SORTEO).set({
            numero, premio: premio.slice(0, 160), publicado,
            actualizado: fechaServidor(), actualizadoPor: auth.currentUser.email
        });
        resultadoSorteoActual = { numero, premio: premio.slice(0, 160), publicado };
        await cargarResultadoSorteoAdmin();
        notify(publicado ? "🏆 Resultado publicado" : "✅ Resultado guardado sin publicar");
    } catch(error) {
        manejarError(error, "No se pudo guardar el resultado del sorteo");
    } finally {
        liberarBoton();
    }
}

function agregarAsesorPaginaPublica() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede configurar asesores");
    if(!configuracionPaginaPublicaCargada) return notify("⚠️ Espera a que cargue la página web antes de editarla");
    if(asesorPaginaPublicaEnEdicion < 0 && configuracionPaginaPublica.asesores.length >= MAXIMO_ASESORES_PAGINA_PUBLICA) return notify(`⚠️ Puedes configurar máximo ${MAXIMO_ASESORES_PAGINA_PUBLICA} asesores`);
    const asesor = normalizarAsesorPaginaPublica({
        nombre: document.getElementById("admin-public-advisor-name")?.value,
        coordinador: document.getElementById("admin-public-coordinator-name")?.value,
        whatsapp: document.getElementById("admin-public-coordinator-phone")?.value
    });
    if(!asesor) return notify("⚠️ Completa el asesor, coordinador y un WhatsApp válido de 10 dígitos");
    if(configuracionPaginaPublica.asesores.some((actual, indice) => indice !== asesorPaginaPublicaEnEdicion && normalizarClaveColor(actual.nombre) === normalizarClaveColor(asesor.nombre))) return notify("⚠️ Ya existe un asesor con ese nombre");
    const anterior = asesorPaginaPublicaEnEdicion >= 0 ? configuracionPaginaPublica.asesores[asesorPaginaPublicaEnEdicion] : null;
    if(asesorPaginaPublicaEnEdicion >= 0) configuracionPaginaPublica.asesores[asesorPaginaPublicaEnEdicion] = asesor;
    else configuracionPaginaPublica.asesores.push(asesor);
    if(anterior && normalizarClaveColor(asesorPaginaPublicaSeleccionado) === normalizarClaveColor(anterior.nombre)) guardarAsesorPaginaPublicaSeleccionado(asesor.nombre);
    cancelarEdicionAsesorPaginaPublica();
    renderListaAsesoresPaginaPublica();
    renderSeleccionAsesorCotizacion();
    notify(anterior ? "✅ Asesor actualizado. Guarda toda la página para publicarlo" : "✅ Asesor agregado. Guarda toda la página para publicarlo");
}

function editarAsesorPaginaPublica(indice) {
    const asesor = configuracionPaginaPublica.asesores[indice];
    if(!asesor) return;
    asesorPaginaPublicaEnEdicion = indice;
    document.getElementById("admin-public-advisor-name").value = asesor.nombre;
    document.getElementById("admin-public-coordinator-name").value = asesor.coordinador;
    document.getElementById("admin-public-coordinator-phone").value = asesor.whatsapp;
    document.getElementById("admin-public-advisor-save").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> ACTUALIZAR ASESOR';
    document.getElementById("admin-public-advisor-cancel").hidden = false;
}

function cancelarEdicionAsesorPaginaPublica() {
    asesorPaginaPublicaEnEdicion = -1;
    ["admin-public-advisor-name", "admin-public-coordinator-name", "admin-public-coordinator-phone"].forEach(id => { const campo = document.getElementById(id); if(campo) campo.value = ""; });
    const guardar = document.getElementById("admin-public-advisor-save");
    const cancelar = document.getElementById("admin-public-advisor-cancel");
    if(guardar) guardar.innerHTML = '<i class="fa-solid fa-user-plus"></i> AGREGAR ASESOR';
    if(cancelar) cancelar.hidden = true;
}

function eliminarAsesorPaginaPublica(indice) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede configurar asesores");
    if(!configuracionPaginaPublicaCargada) return notify("⚠️ Espera a que cargue la página web antes de editarla");
    if(!Number.isInteger(indice) || indice < 0 || indice >= configuracionPaginaPublica.asesores.length) return;
    const eliminado = configuracionPaginaPublica.asesores[indice];
    configuracionPaginaPublica.asesores.splice(indice, 1);
    if(normalizarClaveColor(asesorPaginaPublicaSeleccionado) === normalizarClaveColor(eliminado.nombre)) guardarAsesorPaginaPublicaSeleccionado("");
    cancelarEdicionAsesorPaginaPublica();
    renderListaAsesoresPaginaPublica();
    renderSeleccionAsesorCotizacion();
    notify("ℹ️ Asesor retirado. Guarda toda la página para publicar el cambio");
}

async function guardarConfiguracionPaginaPublica() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede guardar esta configuración");
    if(!configuracionPaginaPublicaCargada) return notify("⚠️ Espera a que termine de cargar la configuración antes de guardar");
    const instagramOriginal = document.getElementById("admin-public-instagram")?.value.trim() || "";
    const tiktokOriginal = document.getElementById("admin-public-tiktok")?.value.trim() || "";
    const instagram = normalizarUrlRedSocialPublica(instagramOriginal, "instagram");
    const tiktok = normalizarUrlRedSocialPublica(tiktokOriginal, "tiktok");
    if(instagramOriginal && !instagram) return notify("⚠️ Ingresa un enlace válido de Instagram");
    if(tiktokOriginal && !tiktok) return notify("⚠️ Ingresa un enlace válido de TikTok");
    const nuevaConfiguracion = normalizarConfiguracionPaginaPublica({
        instagram,
        tiktok,
        asesores: configuracionPaginaPublica.asesores,
        categorias: configuracionPaginaPublica.categorias,
        contenido: leerContenidoPaginaPublicaDesdeFormulario()
    });
    const liberarBoton = bloquearBotonActual("GUARDANDO...");
    try {
        await db.collection("configuracion").doc(DOCUMENTO_CONFIGURACION_PAGINA_PUBLICA).set({
            ...nuevaConfiguracion,
            actualizado: fechaServidor(),
            actualizadoPor: normalizarEmailCuenta(auth.currentUser?.email)
        });
        configuracionPaginaPublica = nuevaConfiguracion;
        configuracionPaginaPublicaCargada = true;
        categoriasPaginaPublicaPendientes = false;
        renderConfiguracionPaginaPublica();
        sincronizarCamposConfiguracionPaginaPublica();
        notify("✅ Página web actualizada correctamente");
    } catch(error) {
        manejarError(error, "No se pudo guardar la página web");
    } finally {
        liberarBoton();
    }
}

function normalizarEquipoVerde(datos = {}) {
    const base = EQUIPO_VERDE_POR_DEFECTO;
    const capacitaciones = (Array.isArray(datos.capacitaciones) ? datos.capacitaciones : base.capacitaciones)
        .slice(0, 8).map((item, indice) => ({
            id: /^[a-z0-9-]{1,32}$/.test(String(item?.id ?? indice)) ? String(item.id ?? indice) : String(indice),
            titulo: textoPaginaPublica(item?.titulo, "", 80),
            descripcion: textoPaginaPublica(item?.descripcion, "", 700)
        })).filter(item => item.titulo && item.descripcion);
    const eventos = (Array.isArray(datos.eventos) ? datos.eventos : base.eventos)
        .slice(0, 18).map(valor => textoPaginaPublica(valor, "", 80)).filter(Boolean);
    const contactoWhatsapp = datos.contactoWhatsapp === undefined
        ? base.contactoWhatsapp : normalizarWhatsappConsulta(datos.contactoWhatsapp);
    const mapa = datos.mapa === undefined ? base.mapa : String(datos.mapa || "").trim();
    return {
        nombre: textoPaginaPublica(datos.nombre, base.nombre, 60),
        portadaEtiqueta: textoPaginaPublica(datos.portadaEtiqueta, base.portadaEtiqueta, 100),
        introduccion: textoPaginaPublica(datos.introduccion === "Logística y eventos" ? "" : datos.introduccion, base.introduccion, 180),
        portadaDescripcion: textoPaginaPublica(datos.portadaDescripcion, base.portadaDescripcion, 500),
        muestrasTitulo: textoPaginaPublica(datos.muestrasTitulo, base.muestrasTitulo, 80),
        muestrasDescripcion: textoPaginaPublica(datos.muestrasDescripcion, base.muestrasDescripcion, 300),
        rifaTitulo: textoPaginaPublica(datos.rifaTitulo, base.rifaTitulo, 80),
        rifaDescripcion: String(datos.rifaDescripcion === undefined ? base.rifaDescripcion : datos.rifaDescripcion || "").trim().slice(0, 500),
        capacitacionesTitulo: textoPaginaPublica(datos.capacitacionesTitulo, base.capacitacionesTitulo, 80),
        capacitacionesDescripcion: textoPaginaPublica(datos.capacitacionesDescripcion, base.capacitacionesDescripcion, 500),
        eventosTitulo: textoPaginaPublica(datos.eventosTitulo, base.eventosTitulo, 80),
        eventosDescripcion: textoPaginaPublica(datos.eventosDescripcion, base.eventosDescripcion, 500),
        contactosTitulo: textoPaginaPublica(datos.contactosTitulo, base.contactosTitulo, 80),
        contactosDescripcion: textoPaginaPublica(datos.contactosDescripcion, base.contactosDescripcion, 500),
        capacitaciones: capacitaciones.length ? capacitaciones : base.capacitaciones.map((item, indice) => ({ ...item, id: String(indice) })),
        eventos: eventos.length ? eventos : [...base.eventos],
        contactoCargo: textoPaginaPublica(datos.contactoCargo, base.contactoCargo, 100),
        contactoNombre: textoPaginaPublica(datos.contactoNombre, base.contactoNombre, 100),
        contactoWhatsapp: /^\d{10}$/.test(contactoWhatsapp) ? contactoWhatsapp : "",
        direccion: String(datos.direccion === undefined ? base.direccion : datos.direccion || "").trim().slice(0, 180),
        mapa: mapa && obtenerUrlHttpSegura(mapa)?.startsWith("https://") ? mapa.slice(0, 500) : ""
    };
}

function imagenEquipoVerde(clave) {
    return mediosEquipoVerde[clave] || IMAGENES_EQUIPO_VERDE_POR_DEFECTO[clave] || "";
}

function renderEquipoVerde() {
    const textos = {
        "team-sidebar-name": equipoVerde.nombre,
        "team-footer-name": equipoVerde.nombre,
        "team-home-eyebrow": equipoVerde.portadaEtiqueta,
        "team-home-title": equipoVerde.introduccion,
        "team-home-description": equipoVerde.portadaDescripcion,
        "team-showcase-title": equipoVerde.muestrasTitulo,
        "team-showcase-description": equipoVerde.muestrasDescripcion,
        "team-rifa-title": equipoVerde.rifaTitulo,
        "team-rifa-description": equipoVerde.rifaDescripcion,
        "team-capacitaciones-title": equipoVerde.capacitacionesTitulo,
        "team-capacitaciones-description": equipoVerde.capacitacionesDescripcion,
        "team-eventos-title": equipoVerde.eventosTitulo,
        "team-eventos-description": equipoVerde.eventosDescripcion,
        "team-contactos-title": equipoVerde.contactosTitulo,
        "team-contactos-description": equipoVerde.contactosDescripcion,
        "team-contact-role": equipoVerde.contactoCargo,
        "team-contact-name": equipoVerde.contactoNombre
    };
    Object.entries(textos).forEach(([id, valor]) => asignarTextoPaginaPublica(id, valor));
    ["team-sidebar-logo", "team-home-logo", "team-rifa-image"].forEach((id, indice) => {
        const elemento = document.getElementById(id);
        if(elemento) elemento.src = imagenEquipoVerde(indice === 2 ? "rifa" : "logo");
    });
    const fotoPortada = document.getElementById("team-home-photo");
    if(fotoPortada) fotoPortada.src = imagenEquipoVerde(`capacitacion-${equipoVerde.capacitaciones[0]?.id}`) || IMAGENES_EQUIPO_VERDE_POR_DEFECTO["capacitacion-0"];
    [["team-preview-events", 1], ["team-preview-training", 2]].forEach(([id, indice]) => {
        const imagen = document.getElementById(id);
        if(imagen) imagen.src = imagenEquipoVerde(`capacitacion-${equipoVerde.capacitaciones[indice]?.id}`) || IMAGENES_EQUIPO_VERDE_POR_DEFECTO[`capacitacion-${indice}`];
    });
    const cartelPrevio = document.getElementById("team-preview-rifa");
    if(cartelPrevio) cartelPrevio.src = imagenEquipoVerde("rifa");
    const whatsapp = document.getElementById("team-contact-whatsapp");
    [whatsapp, document.getElementById("team-hero-whatsapp")].forEach(enlace => {
        if(!enlace) return;
        enlace.hidden = !equipoVerde.contactoWhatsapp;
        if(equipoVerde.contactoWhatsapp) enlace.href = `https://wa.me/57${equipoVerde.contactoWhatsapp}`;
        else enlace.removeAttribute("href");
    });
    const direccion = document.getElementById("team-contact-location");
    if(direccion) {
        direccion.textContent = equipoVerde.direccion;
        direccion.hidden = !equipoVerde.direccion;
        if(equipoVerde.mapa) direccion.href = equipoVerde.mapa;
        else direccion.removeAttribute("href");
    }
    const capacitaciones = document.getElementById("team-training-grid");
    if(capacitaciones) {
        capacitaciones.replaceChildren();
        equipoVerde.capacitaciones.forEach(item => {
            const tarjeta = document.createElement("article");
            const imagen = document.createElement("img");
            const src = imagenEquipoVerde(`capacitacion-${item.id}`);
            imagen.hidden = !src;
            if(src) imagen.src = src;
            imagen.alt = item.titulo;
            imagen.loading = "lazy";
            const titulo = document.createElement("h2");
            titulo.textContent = item.titulo;
            const descripcion = document.createElement("p");
            descripcion.textContent = item.descripcion;
            tarjeta.append(imagen, titulo, descripcion);
            capacitaciones.appendChild(tarjeta);
        });
    }
    renderCarruselEquipoVerde();
    renderMuestrasEquipoVerde();
    const eventos = document.getElementById("team-events-grid");
    if(eventos) {
        eventos.replaceChildren();
        const iconos = ["fa-crown", "fa-heart", "fa-bus", "fa-cake-candles", "fa-graduation-cap", "fa-face-laugh-beam", "fa-star"];
        equipoVerde.eventos.forEach((nombre, indice) => {
            const tarjeta = document.createElement("article");
            const icono = document.createElement("i");
            icono.className = `fa-solid ${iconos[indice % iconos.length]}`;
            icono.setAttribute("aria-hidden", "true");
            const numero = document.createElement("span");
            numero.textContent = String(indice + 1).padStart(2, "0");
            const titulo = document.createElement("h2");
            titulo.textContent = nombre;
            const enlace = document.createElement("a");
            enlace.href = "#web";
            enlace.textContent = "Cotizar evento";
            tarjeta.append(numero, icono, titulo, enlace);
            eventos.appendChild(tarjeta);
        });
    }
    const slot = document.getElementById("admin-team-media-slot");
    if(slot) {
        const anterior = slot.value;
        slot.querySelectorAll('option[value^="capacitacion-"]').forEach(opcion => opcion.remove());
        equipoVerde.capacitaciones.forEach(item => {
            const opcion = document.createElement("option");
            opcion.value = `capacitacion-${item.id}`;
            opcion.textContent = `Capacitación: ${item.titulo}`;
            slot.appendChild(opcion);
        });
        if([...slot.options].some(opcion => opcion.value === anterior)) slot.value = anterior;
    }
}

function renderCarruselEquipoVerde() {
    const contenedor = document.getElementById("team-carousel");
    const imagen = document.getElementById("team-carousel-image");
    const puntos = document.getElementById("team-carousel-dots");
    if(!contenedor || !imagen || !puntos) return;
    const fotos = equipoVerde.capacitaciones
        .map(item => ({ titulo: item.titulo, src: imagenEquipoVerde(`capacitacion-${item.id}`) }))
        .filter(item => item.src);
    contenedor.hidden = !fotos.length;
    if(!fotos.length) return;
    carruselEquipoVerdeIndice = ((carruselEquipoVerdeIndice % fotos.length) + fotos.length) % fotos.length;
    imagen.src = fotos[carruselEquipoVerdeIndice].src;
    imagen.alt = fotos[carruselEquipoVerdeIndice].titulo;
    puntos.replaceChildren();
    fotos.forEach((item, indice) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.setAttribute("aria-label", `Ver foto ${indice + 1}: ${item.titulo}`);
        boton.setAttribute("aria-current", indice === carruselEquipoVerdeIndice ? "true" : "false");
        boton.addEventListener("click", () => { carruselEquipoVerdeIndice = indice; renderCarruselEquipoVerde(); });
        puntos.appendChild(boton);
    });
    contenedor.querySelectorAll(":scope > button").forEach(boton => { boton.hidden = fotos.length < 2; });
}

function moverCarruselEquipoVerde(direccion) {
    carruselEquipoVerdeIndice += direccion;
    renderCarruselEquipoVerde();
}

function normalizarMuestraEquipoVerde(id, datos = {}) {
    const contenido = String(datos.contenido || "");
    return {
        id,
        titulo: String(datos.titulo || "").trim().slice(0, 80),
        descripcion: String(datos.descripcion || "").trim().slice(0, 250),
        contenido: esComprobanteSeguro(contenido) && contenido.length <= 900000 ? contenido : ""
    };
}

function renderMuestrasEquipoVerde() {
    const escenario = document.getElementById("team-showcase-stage");
    const imagen = document.getElementById("team-showcase-image");
    const puntos = document.getElementById("team-showcase-dots");
    if(!escenario || !imagen || !puntos) return;
    const fotos = muestrasEquipoVerde.length ? muestrasEquipoVerde : MUESTRAS_EQUIPO_VERDE_POR_DEFECTO;
    muestraEquipoVerdeIndice = ((muestraEquipoVerdeIndice % fotos.length) + fotos.length) % fotos.length;
    const foto = fotos[muestraEquipoVerdeIndice];
    imagen.src = foto.contenido;
    imagen.alt = foto.titulo;
    asignarTextoPaginaPublica("team-showcase-count", `${String(muestraEquipoVerdeIndice + 1).padStart(2, "0")} / ${String(fotos.length).padStart(2, "0")}`);
    asignarTextoPaginaPublica("team-showcase-photo-title", foto.titulo);
    asignarTextoPaginaPublica("team-showcase-photo-description", foto.descripcion);
    escenario.querySelectorAll(".team-showcase-previous, .team-showcase-next").forEach(boton => { boton.hidden = fotos.length < 2; });
    puntos.replaceChildren();
    fotos.forEach((item, indice) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.setAttribute("aria-label", `Ver foto ${indice + 1}: ${item.titulo}`);
        boton.setAttribute("aria-current", indice === muestraEquipoVerdeIndice ? "true" : "false");
        boton.addEventListener("click", () => { muestraEquipoVerdeIndice = indice; renderMuestrasEquipoVerde(); });
        puntos.appendChild(boton);
    });
    if(!escenario.dataset.gestosRegistrados) {
        let inicio = null;
        escenario.addEventListener("touchstart", evento => {
            if(evento.target.closest("button") || evento.touches.length !== 1) return;
            inicio = { x: evento.touches[0].clientX, y: evento.touches[0].clientY };
        }, { passive: true });
        escenario.addEventListener("touchend", evento => {
            if(!inicio || evento.changedTouches.length !== 1) return;
            const dx = evento.changedTouches[0].clientX - inicio.x;
            const dy = evento.changedTouches[0].clientY - inicio.y;
            inicio = null;
            if(Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) moverMuestraEquipoVerde(dx < 0 ? 1 : -1);
        }, { passive: true });
        escenario.dataset.gestosRegistrados = "true";
    }
}

function moverMuestraEquipoVerde(direccion) {
    muestraEquipoVerdeIndice += direccion;
    renderMuestrasEquipoVerde();
}

function renderAdminMuestrasEquipoVerde() {
    const lista = document.getElementById("admin-team-showcase-list");
    if(!lista) return;
    lista.replaceChildren();
    if(!muestrasEquipoVerde.length) {
        const vacio = document.createElement("p");
        vacio.textContent = "Aún no hay fotos publicadas. La portada muestra las imágenes de ejemplo incluidas.";
        lista.appendChild(vacio);
        return;
    }
    muestrasEquipoVerde.forEach(foto => {
        const tarjeta = document.createElement("div");
        const imagen = document.createElement("img");
        imagen.src = foto.contenido;
        imagen.alt = foto.titulo;
        imagen.loading = "lazy";
        const datos = document.createElement("div");
        const titulo = document.createElement("strong");
        titulo.textContent = foto.titulo;
        const descripcion = document.createElement("span");
        descripcion.textContent = foto.descripcion;
        const acciones = document.createElement("div");
        const editar = document.createElement("button");
        editar.className = "btn-mini btn-edit";
        editar.type = "button";
        editar.textContent = "EDITAR";
        editar.addEventListener("click", () => editarMuestraEquipoVerde(foto.id));
        const eliminar = document.createElement("button");
        eliminar.className = "btn-mini btn-delete";
        eliminar.type = "button";
        eliminar.textContent = "ELIMINAR";
        eliminar.addEventListener("click", () => eliminarMuestraEquipoVerde(foto.id));
        acciones.append(editar, eliminar);
        datos.append(titulo, descripcion, acciones);
        tarjeta.append(imagen, datos);
        lista.appendChild(tarjeta);
    });
}

async function cargarMuestrasEquipoVerde(forzar = false) {
    if(cargaMuestrasEquipoVerdeEnCurso) {
        await cargaMuestrasEquipoVerdeEnCurso;
        if(!forzar) return muestrasEquipoVerdeCargadas;
    }
    if(muestrasEquipoVerdeCargadas && !forzar) return true;
    cargaMuestrasEquipoVerdeEnCurso = (async () => {
        try {
            await FIRESTORE_READY;
            const snapshot = await db.collection(COLECCION_MUESTRAS_EQUIPO_VERDE)
                .orderBy("creado", "desc").limit(MAXIMO_MUESTRAS_EQUIPO_VERDE).get();
            muestrasEquipoVerde = snapshot.docs
                .map(documento => normalizarMuestraEquipoVerde(documento.id, documento.data()))
                .filter(foto => foto.titulo && foto.contenido);
            muestrasEquipoVerdeCargadas = true;
            muestraEquipoVerdeIndice = 0;
            renderMuestrasEquipoVerde();
            renderAdminMuestrasEquipoVerde();
            return true;
        } catch(error) {
            console.error("No se pudieron cargar las fotos de muestra", error);
            if(esAdministradorActual()) manejarError(error, "No se pudieron cargar las fotos del carrusel. Publica las reglas nuevas");
            renderMuestrasEquipoVerde();
            return false;
        }
    })().finally(() => { cargaMuestrasEquipoVerdeEnCurso = null; });
    return cargaMuestrasEquipoVerdeEnCurso;
}

function cancelarEdicionMuestraEquipoVerde() {
    muestraEquipoVerdeEnEdicionId = "";
    for(const id of ["admin-team-showcase-title", "admin-team-showcase-description", "admin-team-showcase-file"]) {
        const campo = document.getElementById(id);
        if(campo) campo.value = "";
    }
    const publicar = document.getElementById("admin-team-showcase-publish");
    const cancelar = document.getElementById("admin-team-showcase-cancel");
    if(publicar) publicar.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> AGREGAR FOTO';
    if(cancelar) cancelar.hidden = true;
}

function editarMuestraEquipoVerde(id) {
    if(!esAdministradorActual()) return;
    const foto = muestrasEquipoVerde.find(item => item.id === id);
    if(!foto) return notify("⚠️ La foto ya no está disponible");
    muestraEquipoVerdeEnEdicionId = id;
    document.getElementById("admin-team-showcase-title").value = foto.titulo;
    document.getElementById("admin-team-showcase-description").value = foto.descripcion;
    document.getElementById("admin-team-showcase-file").value = "";
    document.getElementById("admin-team-showcase-publish").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> GUARDAR FOTO';
    document.getElementById("admin-team-showcase-cancel").hidden = false;
    document.getElementById("admin-team-showcase-title").scrollIntoView({ behavior: "smooth", block: "center" });
}

async function publicarMuestraEquipoVerde() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede agregar fotos");
    const titulo = document.getElementById("admin-team-showcase-title")?.value.trim() || "";
    const descripcion = document.getElementById("admin-team-showcase-description")?.value.trim() || "";
    const archivo = document.getElementById("admin-team-showcase-file")?.files?.[0];
    if(!titulo) return notify("⚠️ Escribe un título para la foto");
    const liberar = bloquearBotonActual("SUBIENDO...");
    try {
        if(!(await cargarMuestrasEquipoVerde(true))) return;
        const anterior = muestrasEquipoVerde.find(item => item.id === muestraEquipoVerdeEnEdicionId);
        if(muestraEquipoVerdeEnEdicionId && !anterior) return notify("⚠️ La foto ya no está disponible. Recarga la lista");
        if(!anterior && muestrasEquipoVerde.length >= MAXIMO_MUESTRAS_EQUIPO_VERDE) return notify("⚠️ Máximo 12 fotos. Elimina una para continuar");
        if(!archivo && !anterior) return notify("⚠️ Selecciona una fotografía");
        const contenido = archivo ? await procesarImagenBoletaVirtual(archivo) : anterior.contenido;
        const datos = { titulo: titulo.slice(0, 80), descripcion: descripcion.slice(0, 250), contenido };
        if(anterior) await db.collection(COLECCION_MUESTRAS_EQUIPO_VERDE).doc(anterior.id).update(datos);
        else await db.collection(COLECCION_MUESTRAS_EQUIPO_VERDE).add({
            ...datos, creado: fechaServidor(), creadoPor: normalizarEmailCuenta(auth.currentUser?.email)
        });
        cancelarEdicionMuestraEquipoVerde();
        await cargarMuestrasEquipoVerde(true);
        notify(anterior ? "✅ Foto actualizada" : "✅ Foto agregada al carrusel");
    } catch(error) { manejarError(error, "No se pudo guardar la foto"); }
    finally { liberar(); }
}

async function eliminarMuestraEquipoVerde(id) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar fotos");
    const foto = muestrasEquipoVerde.find(item => item.id === id);
    if(!foto || !confirm(`¿Eliminar “${foto.titulo}” del carrusel?`)) return;
    const liberar = bloquearBotonActual("ELIMINANDO...");
    try {
        await db.collection(COLECCION_MUESTRAS_EQUIPO_VERDE).doc(id).delete();
        if(muestraEquipoVerdeEnEdicionId === id) cancelarEdicionMuestraEquipoVerde();
        await cargarMuestrasEquipoVerde(true);
        notify("✅ Foto eliminada");
    } catch(error) { manejarError(error, "No se pudo eliminar la foto"); }
    finally { liberar(); }
}

function renderPaginaEquipoVerde(pagina = "inicio") {
    const paginas = ["inicio", "rifa", "capacitaciones", "eventos", "contactos"];
    const elegida = paginas.includes(pagina) ? pagina : "inicio";
    paginas.forEach(nombre => {
        const seccion = document.getElementById(`team-page-${nombre}`);
        if(seccion) seccion.hidden = nombre !== elegida;
    });
    document.querySelectorAll("#team-navigation [data-team-page]").forEach(enlace => {
        if(enlace.dataset.teamPage === elegida) enlace.setAttribute("aria-current", "page");
        else enlace.removeAttribute("aria-current");
    });
    const vista = document.getElementById("view-auth");
    if(vista) vista.scrollTop = 0;
}

function leerCapacitacionesEquipoVerde() {
    return [...document.querySelectorAll("#admin-team-training-list > div")].map(fila => ({
        id: fila.dataset.id,
        titulo: fila.querySelector("input")?.value.trim() || "",
        descripcion: fila.querySelector("textarea")?.value.trim() || ""
    }));
}

function leerEventosEquipoVerde() {
    return [...document.querySelectorAll("#admin-team-events-list input")].map(input => input.value.trim());
}

function renderEditorEquipoVerde(capacitaciones = equipoVerde.capacitaciones, eventos = equipoVerde.eventos) {
    const listaCapacitaciones = document.getElementById("admin-team-training-list");
    const listaEventos = document.getElementById("admin-team-events-list");
    if(!listaCapacitaciones || !listaEventos) return;
    listaCapacitaciones.replaceChildren();
    capacitaciones.forEach(item => {
        const fila = document.createElement("div");
        fila.dataset.id = item.id;
        const tituloLabel = document.createElement("label");
        tituloLabel.textContent = "Nombre";
        const titulo = document.createElement("input");
        titulo.maxLength = 80;
        titulo.value = item.titulo;
        tituloLabel.appendChild(titulo);
        const descripcionLabel = document.createElement("label");
        descripcionLabel.textContent = "Descripción";
        const descripcion = document.createElement("textarea");
        descripcion.maxLength = 700;
        descripcion.rows = 2;
        descripcion.value = item.descripcion;
        descripcionLabel.appendChild(descripcion);
        const borrar = document.createElement("button");
        borrar.type = "button";
        borrar.className = "btn-mini btn-delete";
        borrar.textContent = "ELIMINAR";
        borrar.addEventListener("click", () => {
            if(listaCapacitaciones.children.length <= 1) return notify("⚠️ Conserva al menos una capacitación");
            fila.remove();
        });
        fila.append(tituloLabel, borrar, descripcionLabel);
        listaCapacitaciones.appendChild(fila);
    });
    listaEventos.replaceChildren();
    eventos.forEach(nombre => {
        const fila = document.createElement("div");
        const label = document.createElement("label");
        label.textContent = "Tipo de evento";
        const input = document.createElement("input");
        input.maxLength = 80;
        input.value = nombre;
        label.appendChild(input);
        const borrar = document.createElement("button");
        borrar.type = "button";
        borrar.className = "btn-mini btn-delete";
        borrar.textContent = "ELIMINAR";
        borrar.addEventListener("click", () => {
            if(listaEventos.children.length <= 1) return notify("⚠️ Conserva al menos un tipo de evento");
            fila.remove();
        });
        fila.append(label, borrar);
        listaEventos.appendChild(fila);
    });
}

function sincronizarEditorEquipoVerde() {
    const campos = {
        "admin-team-name": equipoVerde.nombre, "admin-team-eyebrow": equipoVerde.portadaEtiqueta,
        "admin-team-intro": equipoVerde.introduccion, "admin-team-home-description": equipoVerde.portadaDescripcion,
        "admin-team-showcase-heading": equipoVerde.muestrasTitulo, "admin-team-showcase-intro": equipoVerde.muestrasDescripcion,
        "admin-team-rifa-title": equipoVerde.rifaTitulo, "admin-team-rifa-description": equipoVerde.rifaDescripcion,
        "admin-team-training-title": equipoVerde.capacitacionesTitulo, "admin-team-training-description": equipoVerde.capacitacionesDescripcion,
        "admin-team-events-title": equipoVerde.eventosTitulo, "admin-team-events-description": equipoVerde.eventosDescripcion,
        "admin-team-contacts-title": equipoVerde.contactosTitulo, "admin-team-contacts-description": equipoVerde.contactosDescripcion,
        "admin-team-role": equipoVerde.contactoCargo,
        "admin-team-contact-name": equipoVerde.contactoNombre, "admin-team-whatsapp": equipoVerde.contactoWhatsapp,
        "admin-team-address": equipoVerde.direccion, "admin-team-map": equipoVerde.mapa
    };
    Object.entries(campos).forEach(([id, valor]) => {
        const input = document.getElementById(id);
        if(input) input.value = valor;
    });
    renderEditorEquipoVerde();
}

function agregarCapacitacionEquipoVerde() {
    if(!esAdministradorActual()) return;
    const capacitaciones = leerCapacitacionesEquipoVerde();
    if(capacitaciones.length >= 8) return notify("⚠️ Máximo ocho capacitaciones");
    capacitaciones.push({ id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, titulo: "", descripcion: "" });
    renderEditorEquipoVerde(capacitaciones, leerEventosEquipoVerde());
}

function agregarEventoEquipoVerde() {
    if(!esAdministradorActual()) return;
    const eventos = leerEventosEquipoVerde();
    if(eventos.length >= 18) return notify("⚠️ Máximo dieciocho tipos de evento");
    eventos.push("");
    renderEditorEquipoVerde(leerCapacitacionesEquipoVerde(), eventos);
}

async function cargarEquipoVerde(forzar = false) {
    if(cargaEquipoVerdeEnCurso) return cargaEquipoVerdeEnCurso;
    if(equipoVerdeCargado && !forzar) return true;
    cargaEquipoVerdeEnCurso = (async () => {
        try {
            await FIRESTORE_READY;
            const [documento, imagenes] = await Promise.all([
                db.collection("configuracion").doc(DOCUMENTO_EQUIPO_VERDE).get(),
                db.collection(COLECCION_MEDIOS_EQUIPO_VERDE).get()
            ]);
            const nuevosMedios = {};
            imagenes.forEach(doc => {
                const contenido = String(doc.data()?.contenido || "");
                if(/^(logo|rifa|capacitacion-[a-z0-9-]{1,32})$/.test(doc.id) && esComprobanteSeguro(contenido)) nuevosMedios[doc.id] = contenido;
            });
            mediosEquipoVerde = nuevosMedios;
            equipoVerde = normalizarEquipoVerde(documento.exists ? documento.data() : {});
            equipoVerdeCargado = true;
            renderEquipoVerde();
            if(esAdministradorActual()) sincronizarEditorEquipoVerde();
            return true;
        } catch(error) {
            console.error("No se pudo cargar Equipo Verde", error);
            if(esAdministradorActual()) manejarError(error, "No se pudo cargar Equipo Verde. Publica las reglas nuevas");
            renderEquipoVerde();
            return false;
        }
    })().finally(() => { cargaEquipoVerdeEnCurso = null; });
    return cargaEquipoVerdeEnCurso;
}

async function guardarEquipoVerde() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede editar Equipo Verde");
    if(!equipoVerdeCargado && !(await cargarEquipoVerde())) return notify("⚠️ No se pudo cargar la configuración actual");
    const valor = id => document.getElementById(id)?.value.trim() || "";
    const capacitaciones = leerCapacitacionesEquipoVerde();
    const eventos = leerEventosEquipoVerde();
    if(!capacitaciones.length || capacitaciones.some(item => !item.titulo || !item.descripcion)) return notify("⚠️ Completa el nombre y la descripción de cada capacitación");
    if(!eventos.length || eventos.some(nombre => !nombre)) return notify("⚠️ Completa los nombres de los eventos");
    const telefono = normalizarWhatsappConsulta(valor("admin-team-whatsapp"));
    if(valor("admin-team-whatsapp") && !/^\d{10}$/.test(telefono)) return notify("⚠️ WhatsApp: ingresa 10 dígitos o deja el campo vacío");
    const mapa = valor("admin-team-map");
    if(mapa && !obtenerUrlHttpSegura(mapa)?.startsWith("https://")) return notify("⚠️ El mapa debe usar un enlace https:// válido");
    const requerido = ["admin-team-name", "admin-team-eyebrow", "admin-team-intro", "admin-team-home-description", "admin-team-showcase-heading", "admin-team-showcase-intro", "admin-team-rifa-title", "admin-team-training-title", "admin-team-training-description", "admin-team-events-title", "admin-team-events-description", "admin-team-contacts-title", "admin-team-contacts-description", "admin-team-role", "admin-team-contact-name"];
    if(requerido.some(id => !valor(id))) return notify("⚠️ Completa los títulos y el nombre del contacto");
    const nueva = normalizarEquipoVerde({
        nombre: valor("admin-team-name"), portadaEtiqueta: valor("admin-team-eyebrow"),
        introduccion: valor("admin-team-intro"), portadaDescripcion: valor("admin-team-home-description"),
        muestrasTitulo: valor("admin-team-showcase-heading"), muestrasDescripcion: valor("admin-team-showcase-intro"),
        rifaTitulo: valor("admin-team-rifa-title"), rifaDescripcion: valor("admin-team-rifa-description"),
        capacitacionesTitulo: valor("admin-team-training-title"), capacitacionesDescripcion: valor("admin-team-training-description"),
        eventosTitulo: valor("admin-team-events-title"), eventosDescripcion: valor("admin-team-events-description"),
        contactosTitulo: valor("admin-team-contacts-title"), contactosDescripcion: valor("admin-team-contacts-description"),
        capacitaciones, eventos,
        contactoCargo: valor("admin-team-role"), contactoNombre: valor("admin-team-contact-name"),
        contactoWhatsapp: telefono, direccion: valor("admin-team-address"), mapa
    });
    const eliminar = equipoVerde.capacitaciones
        .filter(item => !nueva.capacitaciones.some(actual => actual.id === item.id))
        .map(item => `capacitacion-${item.id}`);
    const liberar = bloquearBotonActual("GUARDANDO...");
    try {
        await db.collection("configuracion").doc(DOCUMENTO_EQUIPO_VERDE).set({
            ...nueva, actualizado: fechaServidor(), actualizadoPor: normalizarEmailCuenta(auth.currentUser?.email)
        });
        equipoVerde = nueva;
        for(const clave of eliminar) {
            await db.collection(COLECCION_MEDIOS_EQUIPO_VERDE).doc(clave).delete();
            delete mediosEquipoVerde[clave];
        }
        renderEquipoVerde();
        sincronizarEditorEquipoVerde();
        notify("✅ Página Equipo Verde actualizada");
    } catch(error) {
        manejarError(error, "No se pudo guardar Equipo Verde");
    } finally { liberar(); }
}

async function guardarImagenEquipoVerde() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede editar imágenes");
    if(!equipoVerdeCargado && !(await cargarEquipoVerde())) return notify("⚠️ Primero publica las reglas nuevas");
    const clave = document.getElementById("admin-team-media-slot")?.value || "";
    const archivo = document.getElementById("admin-team-media-file")?.files?.[0];
    if(!archivo || !/^(logo|rifa|capacitacion-[a-z0-9-]{1,32})$/.test(clave)) return notify("⚠️ Elige una imagen y una fotografía");
    if(clave.startsWith("capacitacion-") && !equipoVerde.capacitaciones.some(item => `capacitacion-${item.id}` === clave)) return notify("⚠️ Guarda primero la capacitación nueva");
    const liberar = bloquearBotonActual("SUBIENDO...");
    try {
        const original = archivo.type === "image/png" && archivo.size <= 600000 ? await leerArchivoComoDataUrl(archivo) : "";
        const contenido = original && original.length <= 850000 ? original : await procesarImagenBoletaVirtual(archivo);
        await db.collection(COLECCION_MEDIOS_EQUIPO_VERDE).doc(clave).set({
            contenido, actualizado: fechaServidor(), actualizadoPor: normalizarEmailCuenta(auth.currentUser?.email)
        });
        mediosEquipoVerde[clave] = contenido;
        document.getElementById("admin-team-media-file").value = "";
        renderEquipoVerde();
        notify("✅ Imagen actualizada");
    } catch(error) { manejarError(error, "No se pudo subir la imagen"); }
    finally { liberar(); }
}

async function restaurarImagenEquipoVerde() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede editar imágenes");
    const clave = document.getElementById("admin-team-media-slot")?.value || "";
    if(!/^(logo|rifa|capacitacion-[a-z0-9-]{1,32})$/.test(clave)) return;
    const liberar = bloquearBotonActual("RESTAURANDO...");
    try {
        await db.collection(COLECCION_MEDIOS_EQUIPO_VERDE).doc(clave).delete();
        delete mediosEquipoVerde[clave];
        renderEquipoVerde();
        notify("✅ Imagen original restaurada");
    } catch(error) { manejarError(error, "No se pudo restaurar la imagen"); }
    finally { liberar(); }
}

function obtenerVideoYoutubePublico(valor) {
    const urlSegura = obtenerUrlHttpSegura(valor);
    if(!urlSegura) return "";

    try {
        const url = new URL(urlSegura);
        const host = url.hostname.toLowerCase().replace(/^www\./, "");
        let id = "";
        if(host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0] || "";
        if(host === "youtube.com" || host === "m.youtube.com") {
            if(url.pathname === "/watch") id = url.searchParams.get("v") || "";
            else if(url.pathname.startsWith("/shorts/") || url.pathname.startsWith("/embed/")) {
                id = url.pathname.split("/").filter(Boolean)[1] || "";
            }
        }
        return /^[A-Za-z0-9_-]{6,20}$/.test(id)
            ? `https://www.youtube-nocookie.com/embed/${id}`
            : "";
    } catch(error) {
        return "";
    }
}

function esVideoDirectoPublico(valor) {
    const urlSegura = obtenerUrlHttpSegura(valor);
    if(!urlSegura) return false;
    try {
        return /\.(?:mp4|webm|ogg)$/i.test(new URL(urlSegura).pathname);
    } catch(error) {
        return false;
    }
}

function normalizarMedioPublico(id, datos = {}) {
    const tipo = datos.tipo === "video" ? "video" : "imagen";
    const categoriaOriginal = String(datos.categoria || "").trim().toLowerCase();
    const categoria = /^[a-z0-9][a-z0-9-]{1,59}$/.test(categoriaOriginal) ? categoriaOriginal : "sin-categoria";
    const contenidoOriginal = String(datos.contenido || datos.url || datos.imagen || "").trim();
    const contenido = tipo === "imagen"
        ? (esComprobanteSeguro(contenidoOriginal) ? contenidoOriginal : "")
        : obtenerUrlHttpSegura(contenidoOriginal);

    return {
        id: String(id || ""),
        tipo,
        categoria,
        titulo: String(datos.titulo || "Experiencia Logística & Eventos").trim().slice(0, 120),
        descripcion: String(datos.descripcion || "").trim().slice(0, 500),
        contenido,
        creado: datos.creado || null
    };
}

function renderFiltrosGaleriaPublica() {
    const contenedor = document.getElementById("public-gallery-filters");
    if(!contenedor) return;
    contenedor.replaceChildren();
    const opciones = [{ clave: "todos", nombre: "Todos", icono: "fa-border-all" }, ...configuracionPaginaPublica.categorias];
    opciones.forEach(categoria => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = `public-gallery-filter${categoriaGaleriaPublicaActiva === categoria.clave ? " active" : ""}`;
        boton.setAttribute("aria-pressed", categoriaGaleriaPublicaActiva === categoria.clave ? "true" : "false");
        const icono = document.createElement("i");
        icono.className = `fa-solid ${categoria.icono}`;
        icono.setAttribute("aria-hidden", "true");
        const texto = document.createElement("span");
        texto.textContent = categoria.nombre;
        boton.append(icono, texto);
        boton.addEventListener("click", () => {
            categoriaGaleriaPublicaActiva = categoria.clave;
            renderGaleriaPublica();
        });
        contenedor.appendChild(boton);
    });
}

function crearEscenarioMedioPublico(medio) {
    const escenario = document.createElement("div");
    escenario.className = "public-media-stage";

    if(medio.tipo === "imagen" && esComprobanteSeguro(medio.contenido)) {
        const imagen = document.createElement("img");
        imagen.src = medio.contenido;
        imagen.alt = medio.titulo;
        imagen.loading = "lazy";
        imagen.decoding = "async";
        escenario.appendChild(imagen);
        return escenario;
    }

    const youtube = obtenerVideoYoutubePublico(medio.contenido);
    if(medio.tipo === "video" && youtube) {
        const video = document.createElement("iframe");
        video.src = youtube;
        video.title = medio.titulo;
        video.loading = "lazy";
        video.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        video.allowFullscreen = true;
        escenario.appendChild(video);
        return escenario;
    }

    if(medio.tipo === "video" && esVideoDirectoPublico(medio.contenido)) {
        const video = document.createElement("video");
        video.src = medio.contenido;
        video.controls = true;
        video.preload = "metadata";
        video.setAttribute("playsinline", "");
        escenario.appendChild(video);
        return escenario;
    }

    const enlace = document.createElement("a");
    enlace.className = "public-media-external";
    enlace.href = medio.contenido || "#";
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    const icono = document.createElement("i");
    icono.className = "fa-solid fa-circle-play";
    const texto = document.createElement("span");
    texto.textContent = medio.contenido ? "VER VIDEO EN LA PLATAFORMA" : "CONTENIDO NO DISPONIBLE";
    enlace.append(icono, texto);
    escenario.appendChild(enlace);
    return escenario;
}

function renderGaleriaPublica() {
    const contenedor = document.getElementById("public-media-gallery");
    if(!contenedor) return;
    renderFiltrosGaleriaPublica();
    contenedor.replaceChildren();

    const publicacionesVisibles = categoriaGaleriaPublicaActiva === "todos"
        ? galeriaPublica
        : galeriaPublica.filter(medio => medio.categoria === categoriaGaleriaPublicaActiva);

    if(!publicacionesVisibles.length) {
        const vacio = document.createElement("div");
        vacio.className = "public-gallery-empty";
        const categoria = obtenerCategoriaEventoPublico(categoriaGaleriaPublicaActiva);
        vacio.innerHTML = categoria
            ? `<i class="fa-solid ${categoria.icono}"></i><strong>${escaparHTML(categoria.nombre)}</strong><span>Todavía no hay fotos o videos publicados en esta categoría.</span>`
            : '<i class="fa-solid fa-photo-film"></i><strong>Galería en preparación</strong><span>Pronto encontrarás aquí fotos y videos de nuestros eventos.</span>';
        contenedor.appendChild(vacio);
        return;
    }

    publicacionesVisibles.forEach(medio => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "public-media-card";
        const escenario = crearEscenarioMedioPublico(medio);
        const informacion = document.createElement("div");
        informacion.className = "public-media-info";
        const categoria = obtenerCategoriaEventoPublico(medio.categoria);
        if(categoria) {
            const etiqueta = document.createElement("span");
            etiqueta.className = "public-media-category";
            etiqueta.textContent = categoria.nombre;
            informacion.appendChild(etiqueta);
        }
        const titulo = document.createElement("strong");
        titulo.textContent = medio.titulo;
        informacion.appendChild(titulo);
        if(medio.descripcion) {
            const descripcion = document.createElement("p");
            descripcion.textContent = medio.descripcion;
            informacion.appendChild(descripcion);
        }
        tarjeta.append(escenario, informacion);
        contenedor.appendChild(tarjeta);
    });
}

function renderAdministradorGaleriaPublica() {
    const contenedor = document.getElementById("admin-public-gallery-list");
    if(!contenedor || !esAdministradorActual()) return;
    contenedor.replaceChildren();

    if(!galeriaPublica.length) {
        const vacio = document.createElement("p");
        vacio.className = "admin-public-gallery-empty";
        vacio.innerHTML = '<i class="fa-regular fa-images"></i> Todavía no hay publicaciones.';
        contenedor.appendChild(vacio);
        renderCategoriasAdministradorPaginaPublica();
        return;
    }

    galeriaPublica.forEach(medio => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "admin-public-media-item";
        const escenario = crearEscenarioMedioPublico(medio);
        const informacion = document.createElement("div");
        informacion.className = "admin-public-media-item-info";
        const categoria = document.createElement("span");
        categoria.className = "admin-public-media-category";
        categoria.textContent = obtenerCategoriaEventoPublico(medio.categoria)?.nombre || "Publicación anterior · sin categoría";
        const titulo = document.createElement("strong");
        titulo.textContent = medio.titulo;
        const acciones = document.createElement("div");
        acciones.className = "admin-public-item-actions";
        const editar = document.createElement("button");
        editar.type = "button";
        editar.className = "btn-mini btn-edit";
        editar.innerHTML = '<i class="fa-solid fa-pen"></i> EDITAR';
        editar.addEventListener("click", () => editarMedioPublico(medio.id));
        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "btn-mini btn-delete";
        eliminar.innerHTML = '<i class="fa-solid fa-trash-can"></i> ELIMINAR';
        eliminar.addEventListener("click", () => eliminarMedioPublico(medio.id, medio.titulo));
        acciones.append(editar, eliminar);
        informacion.append(categoria, titulo, acciones);
        tarjeta.append(escenario, informacion);
        contenedor.appendChild(tarjeta);
    });
    renderCategoriasAdministradorPaginaPublica();
}

async function cargarGaleriaPublica(forzar = false) {
    if(cargaGaleriaPublicaEnCurso) return cargaGaleriaPublicaEnCurso;
    if(!forzar && galeriaPublica.length) {
        renderGaleriaPublica();
        renderAdministradorGaleriaPublica();
        return galeriaPublica;
    }

    const contenedor = document.getElementById("public-media-gallery");
    if(contenedor && !galeriaPublica.length) {
        contenedor.innerHTML = '<div class="public-gallery-empty"><i class="fa-solid fa-spinner fa-spin"></i><strong>Cargando galería</strong><span>Estamos preparando las experiencias.</span></div>';
    }

    cargaGaleriaPublicaEnCurso = (async () => {
        try {
            await FIRESTORE_READY;
            const snapshot = await db.collection(COLECCION_GALERIA_PUBLICA)
                .orderBy("creado", "desc")
                .limit(MAXIMO_PUBLICACIONES_GALERIA)
                .get();
            galeriaPublica = snapshot.docs
                .map(documento => normalizarMedioPublico(documento.id, documento.data()))
                .filter(medio => medio.id && medio.contenido);
            renderGaleriaPublica();
            renderAdministradorGaleriaPublica();
            return galeriaPublica;
        } catch(error) {
            console.error("No se pudo cargar la galería pública", error);
            if(contenedor) {
                contenedor.innerHTML = '<div class="public-gallery-empty"><i class="fa-solid fa-triangle-exclamation"></i><strong>No se pudo cargar la galería</strong><span>Revisa la conexión e inténtalo nuevamente.</span></div>';
            }
            if(esAdministradorActual()) manejarError(error, "No se pudo cargar la galería pública");
            return null;
        }
    })().finally(() => {
        cargaGaleriaPublicaEnCurso = null;
    });

    return cargaGaleriaPublicaEnCurso;
}

function cambiarTipoMedioPublico() {
    const tipo = document.getElementById("admin-public-media-type")?.value || "imagen";
    const campoImagen = document.getElementById("admin-public-image-field");
    const campoVideo = document.getElementById("admin-public-video-field");
    if(campoImagen) campoImagen.style.display = tipo === "imagen" ? "block" : "none";
    if(campoVideo) campoVideo.style.display = tipo === "video" ? "block" : "none";
}

function cancelarEdicionMedioPublico() {
    publicacionGaleriaEnEdicionId = "";
    const tipo = document.getElementById("admin-public-media-type");
    const titulo = document.getElementById("admin-public-media-title");
    const descripcion = document.getElementById("admin-public-media-description");
    const imagen = document.getElementById("admin-public-media-image");
    const video = document.getElementById("admin-public-media-video");
    const publicar = document.getElementById("admin-public-gallery-publish");
    const cancelar = document.getElementById("admin-public-gallery-cancel");
    if(tipo) tipo.value = "imagen";
    if(titulo) titulo.value = "";
    if(descripcion) descripcion.value = "";
    if(imagen) imagen.value = "";
    if(video) video.value = "";
    if(publicar) publicar.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> PUBLICAR EN LA PÁGINA';
    if(cancelar) cancelar.hidden = true;
    cambiarTipoMedioPublico();
}

function editarMedioPublico(id) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede editar publicaciones");
    const medio = galeriaPublica.find(valor => valor.id === id);
    if(!medio) return notify("⚠️ La publicación ya no está disponible");
    publicacionGaleriaEnEdicionId = medio.id;
    document.getElementById("admin-public-media-type").value = medio.tipo;
    document.getElementById("admin-public-media-category").value = medio.categoria;
    document.getElementById("admin-public-media-title").value = medio.titulo;
    document.getElementById("admin-public-media-description").value = medio.descripcion;
    document.getElementById("admin-public-media-video").value = medio.tipo === "video" ? medio.contenido : "";
    document.getElementById("admin-public-media-image").value = "";
    document.getElementById("admin-public-gallery-publish").innerHTML = '<i class="fa-solid fa-floppy-disk"></i> GUARDAR CAMBIOS';
    document.getElementById("admin-public-gallery-cancel").hidden = false;
    cambiarTipoMedioPublico();
    document.getElementById("admin-public-media-title")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function publicarMedioPublico() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede publicar en la galería");
    if(!configuracionPaginaPublicaCargada) return notify("⚠️ Espera a que cargue la página web antes de publicar");
    if(categoriasPaginaPublicaPendientes) return notify("⚠️ Guarda toda la página web antes de publicar en una categoría nueva o modificada");
    const tipo = document.getElementById("admin-public-media-type")?.value === "video" ? "video" : "imagen";
    const categoria = document.getElementById("admin-public-media-category")?.value || "";
    const titulo = document.getElementById("admin-public-media-title")?.value.trim() || "";
    const descripcion = document.getElementById("admin-public-media-description")?.value.trim() || "";
    if(!titulo) return notify("⚠️ Escribe un título para la publicación");
    if(!obtenerCategoriaEventoPublico(categoria)) return notify("⚠️ Selecciona el tipo de evento");

    const medioAnterior = galeriaPublica.find(medio => medio.id === publicacionGaleriaEnEdicionId) || null;
    const esEdicion = Boolean(medioAnterior);
    const liberarBoton = bloquearBotonActual(esEdicion ? "GUARDANDO..." : "PUBLICANDO...");
    try {
        if(!esEdicion && await cargarGaleriaPublica(true) === null) {
            return notify("⚠️ No se pudo comprobar el espacio de la galería. Inténtalo nuevamente");
        }
        if(!esEdicion && galeriaPublica.length >= MAXIMO_PUBLICACIONES_GALERIA) {
            return notify(`⚠️ La galería admite máximo ${MAXIMO_PUBLICACIONES_GALERIA} publicaciones. Elimina una antes de continuar`);
        }

        let contenido = "";
        if(tipo === "imagen") {
            const archivo = document.getElementById("admin-public-media-image")?.files?.[0];
            if(archivo) contenido = await procesarImagenBoletaVirtual(archivo);
            else if(esEdicion && medioAnterior.tipo === "imagen") contenido = medioAnterior.contenido;
            else return notify("⚠️ Selecciona una fotografía");
        } else {
            contenido = obtenerUrlHttpSegura(document.getElementById("admin-public-media-video")?.value);
            if(!contenido || !contenido.startsWith("https://")) return notify("⚠️ Ingresa un enlace de video válido que comience con https://");
        }

        const datosPublicacion = {
            tipo,
            categoria,
            titulo: titulo.slice(0, 120),
            descripcion: descripcion.slice(0, 500),
            contenido
        };
        if(esEdicion) await db.collection(COLECCION_GALERIA_PUBLICA).doc(medioAnterior.id).update(datosPublicacion);
        else await db.collection(COLECCION_GALERIA_PUBLICA).add({
            ...datosPublicacion,
            creado: fechaServidor(),
            creadoPor: auth.currentUser.email
        });

        cancelarEdicionMedioPublico();
        await cargarGaleriaPublica(true);
        notify(esEdicion ? "✅ Publicación actualizada" : "✅ Publicación agregada a la página web");
    } catch(error) {
        manejarError(error, "No se pudo publicar en la galería");
    } finally {
        liberarBoton();
    }
}

async function eliminarMedioPublico(id, titulo) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar publicaciones");
    if(!confirm(`¿Eliminar “${titulo}” de la página web?`)) return;
    const liberarBoton = bloquearBotonActual("ELIMINANDO...");
    try {
        await db.collection(COLECCION_GALERIA_PUBLICA).doc(id).delete();
        galeriaPublica = galeriaPublica.filter(medio => medio.id !== id);
        if(publicacionGaleriaEnEdicionId === id) cancelarEdicionMedioPublico();
        renderGaleriaPublica();
        renderAdministradorGaleriaPublica();
        renderCategoriasAdministradorPaginaPublica();
        notify("🗑️ Publicación eliminada");
    } catch(error) {
        manejarError(error, "No se pudo eliminar la publicación");
    } finally {
        liberarBoton();
    }
}

function irACotizacionPublica() {
    document.getElementById("public-quote-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function enviarCotizacionPublica(evento) {
    evento?.preventDefault();
    const nombre = document.getElementById("public-quote-name")?.value.trim() || "";
    const telefono = normalizarWhatsappConsulta(document.getElementById("public-quote-phone")?.value);
    const seleccionAsesor = document.getElementById("public-quote-advisor")?.value || "";
    const tipo = document.getElementById("public-quote-type")?.value || "";
    const fecha = document.getElementById("public-quote-date")?.value || "";
    const lugar = document.getElementById("public-quote-location")?.value.trim() || "";
    const asistentes = document.getElementById("public-quote-guests")?.value || "";
    const detalles = document.getElementById("public-quote-details")?.value.trim() || "Sin detalles adicionales";

    if(!nombre || !seleccionAsesor || !tipo || !fecha || !lugar || !asistentes) return notify("⚠️ Completa los datos obligatorios de la cotización");
    if(!/^\d{10}$/.test(telefono)) return notify("⚠️ Ingresa un WhatsApp válido de 10 dígitos");

    const asesorSeleccionado = obtenerAsesorPaginaPublicaPorValor(seleccionAsesor);
    if(seleccionAsesor.startsWith("asesor:") && !asesorSeleccionado) {
        return notify("⚠️ El asesor seleccionado ya no está disponible. Elige nuevamente");
    }
    if(!asesorSeleccionado && seleccionAsesor !== "general") {
        return notify("⚠️ Selecciona quién te está ayudando con la cotización");
    }
    if(asesorSeleccionado) guardarAsesorPaginaPublicaSeleccionado(asesorSeleccionado.nombre);

    const contactoDestino = asesorSeleccionado?.whatsapp || CONTACTO_PUBLICO_WHATSAPP;
    const asesorTexto = asesorSeleccionado?.nombre || "Ningún asesor / contacto general";
    const coordinadorTexto = asesorSeleccionado?.coordinador || "Equipo general de Logística & Eventos";

    const mensaje = [
        "Hola, equipo de *Logística & Eventos*. 👋",
        "",
        "Deseo solicitar una cotización para un evento.",
        "",
        "📋 *DATOS DE CONTACTO*",
        `• Nombre: ${nombre}`,
        `• WhatsApp: ${telefono}`,
        `• Asesor que me está ayudando: ${asesorTexto}`,
        `• Coordinador asignado: ${coordinadorTexto}`,
        "",
        "🎉 *INFORMACIÓN DEL EVENTO*",
        `• Tipo: ${tipo}`,
        `• Fecha aproximada: ${fecha}`,
        `• Ciudad o lugar: ${lugar}`,
        `• Número de asistentes: ${asistentes}`,
        `• Servicios y detalles: ${detalles}`,
        "",
        "Agradezco información sobre disponibilidad, servicios y valor aproximado."
    ].join("\n");

    const url = `https://wa.me/57${contactoDestino}?text=${encodeURIComponent(mensaje)}`;
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
}

function abrirAccesoInicial(tipo, subpaginaEquipo = "inicio", actualizarRuta = true) {
    if(tipo === "equipo" && !puedeVerPaginaEquipoVerde()) {
        if(!auth.currentUser) abrirAccesoInicial("usuario", "inicio", false);
        else notify("⛔ La página de Equipo Verde está disponible solo para ese equipo");
        return;
    }
    const selector = document.getElementById("auth-access-choice");
    const accesoUsuario = document.getElementById("auth-user-access");
    const accesoComprador = document.getElementById("auth-buyer-access");
    const accesoPublico = document.getElementById("auth-public-access");
    const accesoEquipo = document.getElementById("auth-team-access");
    const vistaAcceso = document.getElementById("view-auth");
    if(!selector || !accesoUsuario || !accesoComprador || !accesoPublico || !accesoEquipo || !vistaAcceso) return;

    const usuarioYaVisible = accesoUsuario.style.display === "block";
    selector.style.display = "none";
    accesoUsuario.style.display = tipo === "usuario" ? "block" : "none";
    accesoComprador.style.display = tipo === "comprador" ? "block" : "none";
    accesoPublico.style.display = tipo === "pagina" ? "block" : "none";
    accesoEquipo.style.display = tipo === "equipo" ? "block" : "none";
    vistaAcceso.classList.toggle("public-site-open", tipo === "pagina" || tipo === "equipo");
    vistaAcceso.closest(".main-wrapper")?.classList.toggle("team-page-open", tipo === "equipo");
    const ruta = tipo === "pagina" ? "web" : tipo === "equipo"
        ? `team-verde${subpaginaEquipo === "inicio" ? "" : `/${subpaginaEquipo}`}` : tipo;
    if(actualizarRuta && location.hash !== `#${ruta}`) history.pushState(null, "", `#${ruta}`);

    if(tipo === "usuario" && !usuarioYaVisible) toggleAuth("login");
    if(tipo === "comprador") {
        document.getElementById("buyer-lookup-ticket")?.focus();
    }
    if(tipo === "pagina") {
        vistaAcceso.scrollTop = 0;
        cargarGaleriaPublica();
        cargarConfiguracionPaginaPublica();
    }
    if(tipo === "equipo") {
        renderPaginaEquipoVerde(subpaginaEquipo);
        renderEquipoVerde();
        cargarEquipoVerde();
        cargarMuestrasEquipoVerde();
    }
}

function volverSeleccionAcceso() {
    limpiarCredencialesAcceso();
    if(auth.currentUser && !currentUserData) {
        history.replaceState(null, "", location.pathname + location.search);
        mostrarPuertaPerfil();
        return;
    }
    const selector = document.getElementById("auth-access-choice");
    const accesoUsuario = document.getElementById("auth-user-access");
    const accesoComprador = document.getElementById("auth-buyer-access");
    const accesoPublico = document.getElementById("auth-public-access");
    const accesoEquipo = document.getElementById("auth-team-access");
    const vistaAcceso = document.getElementById("view-auth");
    const resultados = document.getElementById("buyer-lookup-results");
    if(selector) selector.style.display = "flex";
    if(accesoUsuario) accesoUsuario.style.display = "none";
    if(accesoComprador) accesoComprador.style.display = "none";
    if(accesoPublico) accesoPublico.style.display = "none";
    if(accesoEquipo) accesoEquipo.style.display = "none";
    if(vistaAcceso) {
        vistaAcceso.classList.remove("public-site-open");
        vistaAcceso.closest(".main-wrapper")?.classList.remove("team-page-open");
        vistaAcceso.scrollTop = 0;
    }
    if(resultados) resultados.replaceChildren();
    if(location.hash) history.pushState(null, "", location.pathname + location.search);
    if(auth.currentUser) {
        document.getElementById("view-auth").style.display = "none";
        document.getElementById("view-home").style.display = "flex";
    }
}

function aplicarRutaAccesoDesdeEnlace() {
    if(auth.currentUser && !currentUserData && !rutaAbiertaAlPublico()) {
        if(!registroEnCurso) mostrarPuertaPerfil();
        return;
    }
    const ruta = location.hash.replace(/^#/, "").toLowerCase();
    const paginaEquipo = /^team-verde(?:\/(inicio|rifa|capacitaciones|eventos|contactos))?$/.exec(ruta);
    if(paginaEquipo) {
        if(!auth.currentUser) {
            document.getElementById("view-auth").style.display = "block";
            document.getElementById("view-home").style.display = "none";
            abrirAccesoInicial("usuario", "inicio", false);
            return;
        }
        if(!puedeVerPaginaEquipoVerde()) {
            history.replaceState(null, "", location.pathname + location.search);
            volverSeleccionAcceso();
            notify("⛔ La página de Equipo Verde está disponible solo para ese equipo");
            return;
        }
    }
    const publica = ["web", "pagina", "comprador"].includes(ruta) || Boolean(paginaEquipo);
    if(auth.currentUser && !publica) {
        document.getElementById("view-auth").style.display = "none";
        document.getElementById("view-home").style.display = "flex";
        return;
    }
    document.getElementById("view-auth").style.display = "block";
    document.getElementById("view-home").style.display = "none";
    // Al navegar con Atrás o abrir un enlace, no volver a agregar la misma ruta al historial.
    if(ruta === "usuario") abrirAccesoInicial("usuario", "inicio", false);
    else if(ruta === "comprador") abrirAccesoInicial("comprador", "inicio", false);
    else if(ruta === "web" || ruta === "pagina") abrirAccesoInicial("pagina", "inicio", false);
    else if(paginaEquipo) abrirAccesoInicial("equipo", paginaEquipo[1] || "inicio", false);
    else {
        if(location.hash) history.replaceState(null, "", location.pathname + location.search);
        volverSeleccionAcceso();
    }
    cargarConfiguracionPaginaPublica();
}

window.addEventListener("hashchange", aplicarRutaAccesoDesdeEnlace);
window.addEventListener("popstate", aplicarRutaAccesoDesdeEnlace);
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", aplicarRutaAccesoDesdeEnlace, { once: true });
else aplicarRutaAccesoDesdeEnlace();

function normalizarResultadoSorteo(datos = {}) {
    const numero = normalizarNumeroBoletaConsulta(datos.numero);
    return {
        publicado: datos.publicado === true && /^\d{3}$/.test(numero),
        numero: /^\d{3}$/.test(numero) ? numero : "",
        premio: String(datos.premio || "Premio principal").trim().slice(0, 160)
    };
}

function renderResultadoSorteoComprador(boleta, resultado) {
    const bloque = document.createElement("div");
    bloque.className = "buyer-ticket-draw";
    if(!resultado.publicado) {
        bloque.classList.add("is-waiting");
        bloque.innerHTML = '<i class="fa-regular fa-clock"></i><span><strong>SORTEO PENDIENTE</strong><small>El número ganador todavía no ha sido publicado.</small></span>';
    } else if(boleta.estado !== "Activa") {
        bloque.classList.add("is-not-eligible");
        bloque.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i><span><strong>NO PARTICIPA</strong><small>La boleta ganadora es la N.º ${escaparHTML(resultado.numero)}, pero esta boleta sigue pendiente de pago.</small></span>`;
    } else if(boleta.n === resultado.numero) {
        bloque.classList.add("is-winner");
        bloque.innerHTML = `<i class="fa-solid fa-trophy"></i><span><strong>¡GANASTE!</strong><small>Tu boleta coincide con la ganadora N.º ${escaparHTML(resultado.numero)} · ${escaparHTML(resultado.premio)}</small></span>`;
    } else {
        bloque.classList.add("is-not-winner");
        bloque.innerHTML = `<i class="fa-regular fa-circle-xmark"></i><span><strong>ESTA VEZ NO GANASTE</strong><small>La boleta ganadora fue la N.º ${escaparHTML(resultado.numero)} · ${escaparHTML(resultado.premio)}</small></span>`;
    }
    return bloque;
}

function renderResultadosComprador(boletas, configuracionAyuda = CONFIGURACION_PAGOS_POR_DEFECTO, resultadoSorteo = resultadoSorteoActual) {
    const contenedor = document.getElementById("buyer-lookup-results");
    if(!contenedor) return;
    contenedor.replaceChildren();

    if(!boletas.length) {
        const vacio = document.createElement("div");
        vacio.className = "buyer-lookup-empty";
        vacio.innerHTML = '<i class="fa-regular fa-circle-question"></i><span>No encontramos una boleta con ese número y WhatsApp.</span>';
        contenedor.appendChild(vacio);
        return;
    }

    const activas = boletas.filter(boleta => boleta.estado === "Activa").length;
    const pendientes = boletas.length - activas;
    const resumen = document.createElement("div");
    resumen.className = "buyer-lookup-summary";
    resumen.textContent = `${boletas.length} boleta${boletas.length === 1 ? "" : "s"} · ${activas} activa${activas === 1 ? "" : "s"} · ${pendientes} pendiente${pendientes === 1 ? "" : "s"}`;
    contenedor.appendChild(resumen);

    const lista = document.createElement("div");
    lista.className = "buyer-ticket-list";
    boletas.forEach(boleta => {
        const fila = document.createElement("div");
        fila.className = "buyer-ticket-item";

        const encabezado = document.createElement("div");
        encabezado.className = "buyer-ticket-header";
        const numero = document.createElement("strong");
        numero.textContent = `Boleta N.º ${boleta.n}`;

        const estado = document.createElement("span");
        estado.className = boleta.estado === "Activa" ? "is-active" : "is-pending";
        estado.textContent = boleta.estado;
        encabezado.append(numero, estado);

        const detalles = document.createElement("div");
        detalles.className = "buyer-ticket-details";
        const fecha = convertirFechaFirestore(boleta.creado);
        const campos = [
            ["Comprador", boleta.comprador || "---"],
            ["WhatsApp", boleta.whatsapp || "---"],
            ["Vendedor", boleta.recreador || "---"],
            ["WhatsApp del vendedor", boleta.vendedorWhatsapp || "No registrado"],
            ["Equipo", boleta.equipo || "---"],
            ["Fecha de registro", fecha ? fecha.toLocaleDateString("es-CO") : "---"]
        ];

        campos.forEach(([etiqueta, valor]) => {
            const campo = document.createElement("div");
            campo.className = "buyer-ticket-field";
            const titulo = document.createElement("small");
            titulo.textContent = etiqueta;
            const esWhatsappVendedor = etiqueta === "WhatsApp del vendedor" && /^\d{10}$/.test(String(valor));
            const contenido = document.createElement(esWhatsappVendedor ? "a" : "span");
            contenido.textContent = valor;
            if(esWhatsappVendedor) {
                contenido.href = `https://wa.me/57${valor}?text=${encodeURIComponent(`Hola, necesito información sobre la boleta N.º ${boleta.n}.`)}`;
                contenido.target = "_blank";
                contenido.rel = "noopener noreferrer";
                contenido.className = "buyer-seller-whatsapp";
            }
            campo.append(titulo, contenido);
            detalles.appendChild(campo);
        });

        fila.append(encabezado, detalles, renderResultadoSorteoComprador(boleta, resultadoSorteo));

        const claveEquipo = normalizarClaveColor(boleta.equipo);
        const contacto = configuracionAyuda.contactos?.[claveEquipo];
        const numeroAyuda = String(contacto?.numero || "").replace(/\D/g, "");
        if(contacto?.nombre && /^\d{10}$/.test(numeroAyuda)) {
            const mensaje = `Hola ${contacto.nombre}, necesito ayuda con la boleta N.º ${boleta.n}, registrada a nombre de ${boleta.comprador}. Su estado aparece como ${boleta.estado}.`;
            const ayuda = document.createElement("a");
            ayuda.className = "buyer-ticket-help";
            ayuda.href = `https://wa.me/57${numeroAyuda}?text=${encodeURIComponent(mensaje)}`;
            ayuda.target = "_blank";
            ayuda.rel = "noopener noreferrer";
            ayuda.setAttribute("aria-label", `Solicitar ayuda por WhatsApp a ${contacto.nombre}`);

            const icono = document.createElement("i");
            icono.className = "fa-brands fa-whatsapp";
            const texto = document.createElement("span");
            texto.textContent = "AYUDA POR WHATSAPP";
            const contactoTexto = document.createElement("small");
            contactoTexto.textContent = `${contacto.nombre} · ${numeroAyuda}`;
            texto.appendChild(contactoTexto);
            ayuda.append(icono, texto);
            fila.appendChild(ayuda);
        } else {
            const sinContacto = document.createElement("small");
            sinContacto.className = "buyer-ticket-help-missing";
            sinContacto.textContent = boleta.equipo
                ? `El equipo ${boleta.equipo} todavía no tiene un contacto de ayuda asignado.`
                : "No fue posible identificar el equipo que registró esta boleta.";
            fila.appendChild(sinContacto);
        }

        lista.appendChild(fila);
    });
    contenedor.appendChild(lista);
}

function prepararConsultaComprador(documento, numero, whatsapp) {
    const boletas = [];
    if(documento?.exists) {
        const datos = documento.data();
        if(String(datos.n || "") === numero && String(datos.whatsapp || "") === whatsapp) {
            boletas.push({
                n: numero,
                comprador: String(datos.comprador || ""),
                whatsapp,
                recreador: String(datos.recreador || ""),
                vendedorWhatsapp: normalizarWhatsappConsulta(datos.vendedorWhatsapp),
                equipo: String(datos.equipo || ""),
                estado: datos.estado === "Activa" ? "Activa" : "Pendiente",
                creado: datos.creado || null
            });
        }
    }
    boletas.sort((a, b) => obtenerMilisegundosFecha(b.creado) - obtenerMilisegundosFecha(a.creado));
    return boletas;
}

function prepararContactosAyuda(documento) {
    return documento?.exists
        ? normalizarConfiguracionPagosLista({ contactos: documento.data().contactos })
        : normalizarConfiguracionPagosLista();
}

async function consultarBoletasComprador() {
    if(consultaCompradorEnCurso) return;
    const numero = normalizarNumeroBoletaConsulta(document.getElementById("buyer-lookup-ticket").value);
    const whatsapp = normalizarWhatsappConsulta(document.getElementById("buyer-lookup-phone").value);
    const contenedor = document.getElementById("buyer-lookup-results");
    if(!/^\d{3}$/.test(numero)) return notify("⚠️ Ingresa los 3 dígitos de la boleta");
    if(!/^\d{10}$/.test(whatsapp)) return notify("⚠️ Ingresa los 10 dígitos del WhatsApp registrado");

    consultaCompradorEnCurso = true;
    const liberarBoton = bloquearBotonActual("CONSULTANDO...");
    if(contenedor) contenedor.innerHTML = '<p class="buyer-lookup-loading"><i class="fa-solid fa-spinner fa-spin"></i> Buscando tus boletas...</p>';
    let resultadoCacheMostrado = false;

    try {
        await FIRESTORE_READY;
        const hash = await obtenerHashConsultaBoleta(numero, whatsapp);
        const boletaRef = db.collection("consulta_boletas").doc(hash);
        const contactosRef = db.collection("configuracion").doc("contactos_ayuda");
        const resultadoRef = db.collection("configuracion").doc(DOCUMENTO_RESULTADO_SORTEO);
        const consultaServidor = Promise.all([
            boletaRef.get({ source: "server" }),
            contactosRef.get({ source: "server" }),
            resultadoRef.get({ source: "server" })
        ]).then(valor => ({ valor }), error => ({ error }));

        const [boletaCache, contactosCache, resultadoCache] = await Promise.allSettled([
            boletaRef.get({ source: "cache" }),
            contactosRef.get({ source: "cache" }),
            resultadoRef.get({ source: "cache" })
        ]);
        if(boletaCache.status === "fulfilled" && boletaCache.value.exists) {
            const boletas = prepararConsultaComprador(boletaCache.value, numero, whatsapp);
            const configuracionAyuda = contactosCache.status === "fulfilled"
                ? prepararContactosAyuda(contactosCache.value)
                : normalizarConfiguracionPagosLista();
            const resultado = resultadoCache.status === "fulfilled" && resultadoCache.value.exists
                ? normalizarResultadoSorteo(resultadoCache.value.data()) : normalizarResultadoSorteo();
            renderResultadosComprador(boletas, configuracionAyuda, resultado);
            const avisoCache = document.createElement("p");
            avisoCache.textContent = "Información guardada: pendiente de verificar con el servidor.";
            contenedor.prepend(avisoCache);
            resultadoCacheMostrado = boletas.length > 0;
        }

        const resultadoServidor = await consultaServidor;
        if(resultadoServidor.error) throw resultadoServidor.error;
        const [documento, configuracionDoc, resultadoDoc] = resultadoServidor.valor;
        const boletas = prepararConsultaComprador(documento, numero, whatsapp);
        const configuracionAyuda = prepararContactosAyuda(configuracionDoc);
        resultadoSorteoActual = resultadoDoc.exists ? normalizarResultadoSorteo(resultadoDoc.data()) : normalizarResultadoSorteo();
        renderResultadosComprador(boletas, configuracionAyuda, resultadoSorteoActual);
    } catch(error) {
        if(!resultadoCacheMostrado) {
            if(contenedor) contenedor.innerHTML = '<p class="buyer-lookup-error">No fue posible consultar las boletas en este momento.</p>';
            manejarError(error, "No se pudo realizar la consulta del comprador");
        } else {
            notify("ℹ️ Mostrando la última información guardada en el teléfono");
        }
    } finally {
        consultaCompradorEnCurso = false;
        liberarBoton();
    }
}

async function sincronizarConsultaCompradores() {
    if(!esAdministradorActual()) return notify("⚠️ Solo el administrador puede sincronizar las consultas");

    const estado = document.getElementById("admin-buyer-sync-status");
    const liberarBoton = bloquearBotonActual("SINCRONIZANDO...");
    let sincronizadas = 0;
    let omitidas = 0;

    try {
        if(estado) estado.textContent = "Leyendo y preparando las boletas existentes...";
        const [snapshot, usuariosSnapshot, pagosSnapshot] = await Promise.all([
            db.collection("boletas").get(),
            db.collection("usuarios").get(),
            db.collection("configuracion").doc("pagos_lista").get()
        ]);
        const configuracionContactos = normalizarConfiguracionPagosLista(pagosSnapshot.exists ? pagosSnapshot.data() : {});
        await db.collection("configuracion").doc("contactos_ayuda").set({
            contactos: configuracionContactos.contactos,
            actualizado: fechaServidor(),
            actualizadoPor: auth.currentUser.email
        });
        const equiposPorUsuario = new Map();
        const telefonosPorUsuario = new Map();
        usuariosSnapshot.forEach(doc => {
            equiposPorUsuario.set(doc.id, String(doc.data().color || "").trim());
            telefonosPorUsuario.set(doc.id, normalizarWhatsappConsulta(doc.data().tel));
        });
        let lote = db.batch();
        let operaciones = 0;

        for(const doc of snapshot.docs) {
            const datos = doc.data();
            const equipo = String(datos.equipo || equiposPorUsuario.get(datos.vendedor) || "").trim();
            const datosConsulta = crearDatosConsultaBoleta({
                ...datos,
                equipo,
                vendedorWhatsapp: telefonosPorUsuario.get(datos.vendedor) || ""
            }, doc.id);
            if(!datosConsulta) {
                omitidas++;
                continue;
            }

            const referencia = await obtenerReferenciaConsultaBoleta(datosConsulta.n, datosConsulta.whatsapp);
            lote.set(referencia, datosConsulta);
            operaciones++;
            sincronizadas++;

            if(operaciones === 400) {
                await lote.commit();
                if(estado) estado.textContent = `${sincronizadas} boletas preparadas...`;
                lote = db.batch();
                operaciones = 0;
            }
        }

        if(operaciones > 0) await lote.commit();
        if(estado) estado.textContent = `Última sincronización: ${sincronizadas} boletas preparadas${omitidas ? ` y ${omitidas} omitidas por datos incompletos` : ""}.`;
        notify(`✅ ${sincronizadas} boletas disponibles para consulta`);
    } catch(error) {
        const esPermiso = String(error?.code || "").toLowerCase().includes("permission-denied");
        if(esPermiso) {
            if(estado) estado.textContent = "Firebase rechazó la sincronización. Publica primero el archivo firestore.rules incluido en esta versión y vuelve a intentarlo.";
            console.error("Firestore rechazó la sincronización", error);
            notify("❌ Publica las reglas nuevas de Firestore antes de sincronizar");
        } else {
            if(estado) estado.textContent = "La sincronización no pudo completarse.";
            manejarError(error, "No se pudo sincronizar la consulta de compradores");
        }
    } finally {
        liberarBoton();
    }
}

async function handleLogin() {
    const form = document.getElementById("auth-login");
    if(!form.reportValidity()) return;
    const email = normalizarEmailCuenta(document.getElementById("login-email").value);
    const pass = document.getElementById("login-pass").value;
    const liberar = bloquearEnvioAcceso("auth-login-submit", "Ingresando…");
    if(!liberar) return;
    try {
        avisoAcceso("Comprobando tus datos…");
        const credencial = await esperarAcceso(auth.signInWithEmailAndPassword(email, pass));
        limpiarCredencialesAcceso();
        if(credencial.user && auth.currentUser?.uid === credencial.user.uid && !currentUserData && !unsubscribeUsuarioActual) iniciarCargaPerfil();
    } catch(error) {
        if(pantallaAcceso === "login") avisoAcceso(esErrorRedAcceso(error) ? "No se pudo confirmar el ingreso. Revisa tu conexión y reintenta." : obtenerMensajeError(error), "error");
    } finally { liberar(); }
}

async function recuperarClave() {
    const form = document.getElementById("auth-reset");
    if(!form.reportValidity()) return;
    const correo = normalizarEmailCuenta(document.getElementById("reset-email").value);
    const liberar = bloquearEnvioAcceso("auth-reset-submit", "Enviando…");
    if(!liberar) return;
    const resultado = "Si existe una cuenta con este correo, recibirás un enlace para crear tu contraseña. Revisa también la carpeta de spam.";
    try {
        auth.languageCode = "es";
        avisoAcceso("Solicitando el enlace…");
        await esperarAcceso(auth.sendPasswordResetEmail(correo));
        if(pantallaAcceso === "reset") avisoAcceso(resultado);
    } catch(error) {
        if(pantallaAcceso !== "reset") return;
        if(error.code === "auth/user-not-found") avisoAcceso(resultado);
        else avisoAcceso(esErrorRedAcceso(error)
            ? "No se pudo confirmar el envío. Revisa tu correo y tu conexión antes de volver a intentarlo."
            : obtenerMensajeError(error), "error");
    } finally { liberar(); }
}

async function handleLogout() {
    const liberarBoton = bloquearBotonActual("SALIENDO...");
    try {
        history.replaceState(null, "", location.pathname + location.search);
        await auth.signOut();
    } catch(error) {
        manejarError(error, "No se pudo cerrar la sesión");
    } finally {
        liberarBoton();
    }
}
function calcularEdad(fecha) {
    if(!fecha) return "---";
    const fNac = new Date(`${fecha}T00:00:00`), fHoy = new Date();
    if(Number.isNaN(fNac.getTime()) || fNac > fHoy) return "---";
    let e = fHoy.getFullYear() - fNac.getFullYear();
    if(fHoy.getMonth() < fNac.getMonth() || (fHoy.getMonth() === fNac.getMonth() && fHoy.getDate() < fNac.getDate())) e--;
    return e + " Años";
}

function notify(msg) {
    const c = document.getElementById('toast-container');
    const d = document.createElement('div'); d.className = 'toast'; d.textContent = String(msg ?? "");
    c.appendChild(d); setTimeout(() => d.remove(), 3000);
}

let promesaCargaExcel = null;

function cargarBibliotecaExcel() {
    if(globalThis.XLSX) return Promise.resolve(globalThis.XLSX);
    if(promesaCargaExcel) return promesaCargaExcel;

    promesaCargaExcel = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = location.protocol === "file:"
            ? "vendor/xlsx/xlsx.full.min.js"
            : "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js";
        script.async = true;
        script.onload = () => globalThis.XLSX
            ? resolve(globalThis.XLSX)
            : reject(new Error("La biblioteca de Excel no se inició correctamente"));
        script.onerror = () => reject(new Error("No fue posible cargar la biblioteca de Excel"));
        document.head.appendChild(script);
    }).catch(error => {
        promesaCargaExcel = null;
        throw error;
    });

    return promesaCargaExcel;
}

async function exportarPersonalExcel() {
    if (!allUsers || allUsers.length === 0) {
        if(typeof notify === "function") notify("⚠️ No hay personal registrado.");
        else alert("⚠️ No hay personal registrado.");
        return;
    }

    const data = allUsers.map(u => ({
        "NOMBRES": u.nombre || "---",
        "APELLIDOS": u.apellido || "---",
        "DOCUMENTO": u.doc || "---",
        "EDAD": u.nacimiento ? calcularEdad(u.nacimiento).replace(" Años", "") : "---",
        "WHATSAPP": u.tel || "---",
        "EQUIPO": u.color || "Gris",
        "BOLETAS ENTREGADAS": Array.isArray(u.boletasEntregadas) ? u.boletasEntregadas.length : 0,
        "FECHA DE REGISTRO": convertirFechaFirestore(u.creado)?.toLocaleDateString('es-CO') || "---"
    }));

    data.sort((a, b) => {
        const comparacionNombres = a.NOMBRES.localeCompare(b.NOMBRES, 'es', { sensitivity: 'base' });
        if (comparacionNombres !== 0) return comparacionNombres;
        return a.APELLIDOS.localeCompare(b.APELLIDOS, 'es', { sensitivity: 'base' });
    });

    try {
        await cargarBibliotecaExcel();
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Personal");
        guardarLibroExcel(workbook, "Reporte_Personal_Organizado.xlsx");
        
        if(typeof notify === "function") notify("✅ Reporte organizado descargado");
    } catch (err) {
        if(typeof notify === "function") notify("❌ Error al exportar: " + err.message);
        else alert("❌ Error al exportar: " + err.message);
    }
}

async function exportarVentasExcel() {
    try {
        await cargarBibliotecaExcel();
        const filterCol = document.getElementById('filter-color').value, filterEst = 'Todos';
        const rows = [["ITEM", "BOLETA", "EQUIPO", "RECREADOR", "COMPRADOR", "WHATSAPP", "ESTADO", "FECHA"]];
        
        const mapaColores = {}; 
        const mapaCodigos = {};
        allUsers.forEach(u => { 
            mapaColores[u.id] = u.color || 'Gris'; 
            mapaCodigos[u.id] = u.codigoInvitacion || '---'; 
        });
        
        let exportContador = 0;
        allBoletas.forEach(b => {
            const codigoVendedor = mapaCodigos[b.vendedor] || '---';
            if (filtroCodigoGlobal !== "Todos" && codigoVendedor !== filtroCodigoGlobal) return;
            
            const col = mapaColores[b.vendedor] || 'Gris';
            if(filterCol !== "Todos" && col !== filterCol) return;
            if(filterEst !== "Todos" && b.estado !== filterEst) return;
            
            exportContador++;
            const recreador = String(b.recreador || obtenerNombreCompletoUsuario(allUsers.find(u => u.id === b.vendedor) || {}, "---"));
            rows.push([exportContador, b.n || '---', col.toUpperCase(), recreador.toUpperCase(), b.c || b.comprador || '---', b.t || b.whatsapp || '---', b.estado || 'Pendiente', convertirFechaFirestore(b.creado)?.toLocaleDateString() || '---']);
        });
        const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Ventas");
        guardarLibroExcel(wb, "Reporte_Ventas.xlsx");
    } catch(error) {
        manejarError(error, "No se pudo exportar el reporte de ventas");
    }
}

// ==========================================
// NUEVO CÓDIGO - SISTEMA DE ANUNCIO FLOTANTE (ACTUALIZADO PRIORI)
// ==========================================

let anunciosFlotantesData = [];
let anuncioTimer = null;
let anuncioListaTimer = null;
const estadisticasAnunciosEnMemoria = new Map();

function obtenerFechaLimiteAnuncio(valor) {
    if(typeof valor === "number") return valor;
    return obtenerMilisegundosFecha(valor);
}

function normalizarAnunciosFlotantes(data = {}) {
    if(Array.isArray(data.anuncios)) {
        return data.anuncios
            .filter(anuncio => anuncio && anuncio.texto)
            .map(anuncio => ({
                ...anuncio,
                id: String(anuncio.id || `anuncio_${obtenerMilisegundosFecha(anuncio.timestamp) || Date.now()}`),
                fechaLimite: obtenerFechaLimiteAnuncio(anuncio.fechaLimite) || 0
            }));
    }

    if(data.texto) {
        const timestampLegacy = obtenerMilisegundosFecha(data.timestamp) || Date.now();
        return [{
            id: String(data.id || `anuncio_legacy_${timestampLegacy}`),
            texto: data.texto,
            color: data.color,
            duracion: data.duracion,
            intervaloMin: data.intervaloMin,
            cantidad: data.cantidad,
            fechaLimite: obtenerFechaLimiteAnuncio(data.fechaLimite) || 0,
            timestamp: data.timestamp || timestampLegacy,
            version: data.version || timestampLegacy,
            lanzadoPor: data.lanzadoPor || ""
        }];
    }

    return [];
}

function anuncioFlotanteEstaVigente(anuncio, ahora = Date.now()) {
    const fechaLimite = obtenerFechaLimiteAnuncio(anuncio.fechaLimite);
    return !fechaLimite || fechaLimite > ahora;
}

function obtenerClaveEstadisticasAnuncio(anuncio) {
    const version = anuncio.version || obtenerMilisegundosFecha(anuncio.timestamp) || "actual";
    const cuenta = normalizarEmailCuenta(auth.currentUser?.email) || "sin-cuenta";
    return `anuncio_stats_${cuenta}_${anuncio.id}_${version}`;
}

function leerEstadisticasAnuncio(anuncio) {
    const clave = obtenerClaveEstadisticasAnuncio(anuncio);
    try {
        const guardadas = JSON.parse(localStorage.getItem(clave) || "null") || estadisticasAnunciosEnMemoria.get(clave);
        return {
            count: Number(guardadas?.count) || 0,
            lastShow: Number(guardadas?.lastShow) || 0
        };
    } catch(error) {
        return estadisticasAnunciosEnMemoria.get(clave) || { count: 0, lastShow: 0 };
    }
}

function detenerCicloAnunciosFlotantes() {
    if(anuncioTimer) clearTimeout(anuncioTimer);
    if(anuncioListaTimer) clearTimeout(anuncioListaTimer);
    anuncioTimer = null;
    anuncioListaTimer = null;
    anunciosFlotantesData = [];
}

// Escuchador en tiempo real para usuarios autenticados
function listenAnuncioFlotante() {
    if(unsubscribeAnuncioFlotante || !auth.currentUser) return;

    unsubscribeAnuncioFlotante = db.collection("configuracion").doc("anuncio_flotante").onSnapshot(doc => {
        if (doc.exists) {
            anunciosFlotantesData = normalizarAnunciosFlotantes(doc.data());
        } else {
            anunciosFlotantesData = [];
        }

        renderListaAnunciosFlotantes();
        evaluarAnuncioCiclo();
    }, error => {
        manejarError(error, "No se pudo cargar el anuncio flotante");
    });
}

// Conserva el límite de apariciones y el intervalo de cada anuncio por usuario.
function evaluarAnuncioCiclo() {
    if (anuncioTimer) clearTimeout(anuncioTimer);
    const now = Date.now();
    const pendientes = anunciosFlotantesData
        .filter(anuncio => anuncioFlotanteEstaVigente(anuncio, now))
        .map(anuncio => {
            const stats = leerEstadisticasAnuncio(anuncio);
            const cantidad = Math.max(1, Number(anuncio.cantidad) || 1);
            const intervaloMs = Math.max(1, Number(anuncio.intervaloMin) || 1) * 60 * 1000;
            const proximaAparicion = stats.count === 0 ? now : stats.lastShow + intervaloMs;
            return { anuncio, stats, cantidad, proximaAparicion };
        })
        .filter(item => item.stats.count < item.cantidad)
        .sort((a, b) => a.proximaAparicion - b.proximaAparicion);

    if(pendientes.length === 0) return;

    const siguiente = pendientes[0];
    if(siguiente.proximaAparicion > now) {
        const espera = Math.min(Math.max(250, siguiente.proximaAparicion - now), 2147483000);
        anuncioTimer = setTimeout(evaluarAnuncioCiclo, espera);
        return;
    }

    mostrarAnuncioFlotante(siguiente.anuncio.texto, siguiente.anuncio.color, siguiente.anuncio.duracion);
    siguiente.stats.count++;
    siguiente.stats.lastShow = now;
    const clave = obtenerClaveEstadisticasAnuncio(siguiente.anuncio);
    estadisticasAnunciosEnMemoria.set(clave, { ...siguiente.stats });
    try {
        localStorage.setItem(clave, JSON.stringify(siguiente.stats));
    } catch(error) {
        // La sesión sigue respetando los intervalos aunque el navegador bloquee el almacenamiento.
    }

    const esperaSiguiente = Math.max(1500, (Math.max(1, Number(siguiente.anuncio.duracion) || 10) * 1000) + 600);
    anuncioTimer = setTimeout(evaluarAnuncioCiclo, esperaSiguiente);
}

function formatearFechaAnuncio(fechaLimite) {
    const milisegundos = obtenerFechaLimiteAnuncio(fechaLimite);
    if(!milisegundos) return "Sin fecha límite";
    return new Date(milisegundos).toLocaleString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatearFechaAnuncioParaInput(fechaLimite) {
    const milisegundos = obtenerFechaLimiteAnuncio(fechaLimite);
    if(!milisegundos) return "";
    const fecha = new Date(milisegundos);
    const fechaLocal = new Date(fecha.getTime() - (fecha.getTimezoneOffset() * 60000));
    return fechaLocal.toISOString().slice(0, 16);
}

function renderListaAnunciosFlotantes() {
    const container = document.getElementById('admin-anuncios-lista');
    const contador = document.getElementById('admin-anuncios-total');
    if(!container || !contador) return;

    if(anuncioListaTimer) clearTimeout(anuncioListaTimer);

    const ahora = Date.now();
    const vigentes = anunciosFlotantesData
        .filter(anuncio => anuncioFlotanteEstaVigente(anuncio, ahora))
        .sort((a, b) => (obtenerMilisegundosFecha(b.timestamp) || 0) - (obtenerMilisegundosFecha(a.timestamp) || 0));

    contador.innerText = vigentes.length;

    if(vigentes.length === 0) {
        container.innerHTML = `<div class="floating-list-empty"><i class="fa-regular fa-bell-slash"></i><p>No hay anuncios vigentes</p><span>Los nuevos anuncios aparecerán en esta lista.</span></div>`;
        return;
    }

    container.innerHTML = vigentes.map(anuncio => {
        const anuncioIdEvento = codificarDatoEvento(anuncio.id);
        const colorSeguro = obtenerColorSeguro(anuncio.color);
        const duracion = Math.max(1, Number(anuncio.duracion) || 10);
        const intervalo = Math.max(1, Number(anuncio.intervaloMin) || 1);
        const cantidad = Math.max(1, Number(anuncio.cantidad) || 1);

        return `<article class="floating-list-card" style="--announcement-accent:${colorSeguro};">
            <div class="floating-list-card-top">
                <span class="floating-list-status"><i></i> VIGENTE</span>
                <span class="floating-list-expiry"><i class="fa-regular fa-clock"></i> Hasta ${escaparHTML(formatearFechaAnuncio(anuncio.fechaLimite))}</span>
            </div>
            <p class="floating-list-message">${escaparHTML(anuncio.texto)}</p>
            <div class="floating-list-meta">
                <span><i class="fa-regular fa-hourglass-half"></i> ${duracion} s</span>
                <span><i class="fa-solid fa-rotate"></i> Cada ${intervalo} min</span>
                <span><i class="fa-regular fa-eye"></i> ${cantidad} veces</span>
            </div>
            <div class="floating-list-actions">
                <button type="button" class="floating-action-edit" onclick="editarAnuncioFlotante(decodeURIComponent('${anuncioIdEvento}'))"><i class="fa-solid fa-pen"></i> Editar</button>
                <button type="button" class="floating-action-delete" onclick="eliminarAnuncioFlotante(decodeURIComponent('${anuncioIdEvento}'))"><i class="fa-solid fa-trash"></i> Eliminar</button>
            </div>
        </article>`;
    }).join('');

    const proximaExpiracion = vigentes
        .map(anuncio => obtenerFechaLimiteAnuncio(anuncio.fechaLimite))
        .filter(fecha => fecha && fecha > ahora)
        .sort((a, b) => a - b)[0];

    if(proximaExpiracion) {
        const espera = Math.min(Math.max(1000, proximaExpiracion - ahora + 500), 2147483000);
        anuncioListaTimer = setTimeout(renderListaAnunciosFlotantes, espera);
    }
}

function actualizarVistaPreviaAnuncio() {
    const preview = document.getElementById('admin-anuncio-preview');
    if(!preview) return;

    const texto = document.getElementById('admin-anuncio-texto').value.trim() || "Tu anuncio aparecerá aquí";
    const color = obtenerColorSeguro(document.getElementById('admin-anuncio-color').value);
    const contrasteOscuro = color === '#00f0ff' || color === '#10b981' || color === '#f59e0b';

    preview.style.setProperty('--preview-color', color);
    preview.style.color = contrasteOscuro ? '#07111f' : '#ffffff';
    preview.querySelector('span').innerText = texto;
}

function editarAnuncioFlotante(id) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede editar anuncios flotantes");

    const anuncio = anunciosFlotantesData.find(item => item.id === id);
    if(!anuncio) return notify("⚠️ El anuncio ya no está disponible");

    document.getElementById('admin-anuncio-edit-id').value = anuncio.id;
    document.getElementById('admin-anuncio-texto').value = anuncio.texto || "";
    document.getElementById('admin-anuncio-color').value = obtenerColorSeguro(anuncio.color);
    document.getElementById('admin-anuncio-duracion').value = Math.max(1, Number(anuncio.duracion) || 10);
    document.getElementById('admin-anuncio-intervalo').value = Math.max(1, Number(anuncio.intervaloMin) || 1);
    document.getElementById('admin-anuncio-cantidad').value = Math.max(1, Number(anuncio.cantidad) || 1);
    document.getElementById('admin-anuncio-fecha').value = formatearFechaAnuncioParaInput(anuncio.fechaLimite);
    document.getElementById('admin-anuncio-modo').innerText = "EDITANDO ANUNCIO";
    document.getElementById('admin-anuncio-cancelar').style.display = 'inline-flex';
    document.querySelector('#admin-anuncio-guardar span').innerText = "GUARDAR CAMBIOS";

    actualizarVistaPreviaAnuncio();
    document.querySelector('.floating-editor-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cancelarEdicionAnuncioFlotante() {
    document.getElementById('admin-anuncio-edit-id').value = "";
    document.getElementById('admin-anuncio-texto').value = "";
    document.getElementById('admin-anuncio-color').value = "#ff007a";
    document.getElementById('admin-anuncio-duracion').value = 10;
    document.getElementById('admin-anuncio-intervalo').value = 1;
    document.getElementById('admin-anuncio-cantidad').value = 1;
    document.getElementById('admin-anuncio-fecha').value = "";
    document.getElementById('admin-anuncio-modo').innerText = "NUEVO ANUNCIO";
    document.getElementById('admin-anuncio-cancelar').style.display = 'none';
    document.querySelector('#admin-anuncio-guardar span').innerText = "PUBLICAR ANUNCIO";
    actualizarVistaPreviaAnuncio();
}

// El administrador crea o actualiza anuncios dentro del documento existente.
async function publicarAnuncioFlotante() {
    if(!esAdministradorActual()) {
        if(typeof notify === "function") return notify("⛔ Solo el administrador puede publicar anuncios flotantes");
        return alert("⛔ Solo el administrador puede publicar anuncios flotantes");
    }

    const texto = document.getElementById('admin-anuncio-texto').value.trim();
    const color = obtenerColorSeguro(document.getElementById('admin-anuncio-color').value, "");
    
    let duracion = parseInt(document.getElementById('admin-anuncio-duracion').value);
    let intervalo = parseInt(document.getElementById('admin-anuncio-intervalo').value);
    let cantidad = parseInt(document.getElementById('admin-anuncio-cantidad').value);
    let fechaInput = document.getElementById('admin-anuncio-fecha').value;
    const anuncioEditId = document.getElementById('admin-anuncio-edit-id').value;
    
    if (!texto) {
        if(typeof notify === "function") return notify("⚠️ Escribe un texto corto para el anuncio");
        else return alert("⚠️ Escribe un texto corto para el anuncio");
    }
    if (!color) {
        if(typeof notify === "function") return notify("⚠️ Selecciona un color válido");
        else return alert("⚠️ Selecciona un color válido");
    }
    
    // Valores por defecto seguros si el admin deja espacios en blanco
    if (isNaN(duracion) || duracion < 1) duracion = 10; // 10 segundos 
    if (isNaN(intervalo) || intervalo < 1) intervalo = 1; // 1 minuto
    if (isNaN(cantidad) || cantidad < 1) cantidad = 1; // 1 vez
    
    let fechaLimite = 0;
    if (fechaInput) {
        fechaLimite = new Date(fechaInput).getTime();
    } else {
        // Si no se pone fecha, por defecto se destruirá en 24 horas exactas
        fechaLimite = Date.now() + (24 * 60 * 60 * 1000); 
    }

    const liberarBoton = bloquearBotonActual(anuncioEditId ? "GUARDANDO..." : "PUBLICANDO...");
    try {
        const configuracionRef = db.collection("configuracion").doc("anuncio_flotante");
        await db.runTransaction(async transaction => {
            const configuracionDoc = await transaction.get(configuracionRef);
            const anunciosActuales = configuracionDoc.exists
                ? normalizarAnunciosFlotantes(configuracionDoc.data())
                : [];
            const ahora = Date.now();

            if(anuncioEditId) {
                const indice = anunciosActuales.findIndex(anuncio => anuncio.id === anuncioEditId);
                if(indice === -1) throw new Error("El anuncio ya no existe");

                anunciosActuales[indice] = {
                    ...anunciosActuales[indice],
                    texto,
                    color,
                    duracion,
                    intervaloMin: intervalo,
                    cantidad,
                    fechaLimite,
                    version: ahora,
                    actualizadoEn: ahora,
                    actualizadoPor: auth.currentUser.email
                };
            } else {
                anunciosActuales.push({
                    id: `anuncio_${ahora}_${Math.random().toString(36).slice(2, 8)}`,
                    texto,
                    color,
                    duracion,
                    intervaloMin: intervalo,
                    cantidad,
                    fechaLimite,
                    timestamp: ahora,
                    version: ahora,
                    lanzadoPor: auth.currentUser.email
                });
            }

            transaction.set(configuracionRef, {
                anuncios: anunciosActuales,
                actualizado: fechaServidor()
            });
        });
        if(typeof notify === "function") notify(anuncioEditId ? "✅ Anuncio actualizado" : "🚀 Anuncio publicado con éxito");
        cancelarEdicionAnuncioFlotante();
    } catch(error) {
        manejarError(error, anuncioEditId ? "No se pudo actualizar el anuncio" : "No se pudo publicar el anuncio");
    } finally {
        liberarBoton();
    }
}

async function eliminarAnuncioFlotante(id) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar anuncios flotantes");

    const anuncio = anunciosFlotantesData.find(item => item.id === id);
    if(!anuncio) return notify("⚠️ El anuncio ya no está disponible");
    if(!confirm(`¿Eliminar el anuncio flotante: “${anuncio.texto}”?`)) return;

    const liberarBoton = bloquearBotonActual("ELIMINANDO...");
    try {
        const configuracionRef = db.collection("configuracion").doc("anuncio_flotante");
        const eliminado = await db.runTransaction(async transaction => {
            const configuracionDoc = await transaction.get(configuracionRef);
            if(!configuracionDoc.exists) return false;

            const anunciosActuales = normalizarAnunciosFlotantes(configuracionDoc.data());
            const anunciosRestantes = anunciosActuales.filter(item => item.id !== id);
            if(anunciosRestantes.length === anunciosActuales.length) return false;

            if(anunciosRestantes.length === 0) {
                transaction.delete(configuracionRef);
            } else {
                transaction.set(configuracionRef, {
                    anuncios: anunciosRestantes,
                    actualizado: fechaServidor()
                });
            }
            return true;
        });

        if(!eliminado) return notify("⚠️ El anuncio ya había sido eliminado");
        if(document.getElementById('admin-anuncio-edit-id').value === id) cancelarEdicionAnuncioFlotante();
        notify("🗑️ Anuncio flotante eliminado");
    } catch(error) {
        manejarError(error, "No se pudo eliminar el anuncio");
    } finally {
        liberarBoton();
    }
}

// Presentación visual del anuncio para todo el personal.
function mostrarAnuncioFlotante(texto, color, duracionSecs) {
    let el = document.getElementById('floating-announcement');
    if (!el) {
        el = document.createElement('div');
        el.id = 'floating-announcement';
        document.body.appendChild(el);
    }
    
    const newEl = el.cloneNode(true);
    el.parentNode.replaceChild(newEl, el);
    el = newEl;

    el.style.display = 'flex';
    const colorSeguro = obtenerColorSeguro(color);
    el.style.setProperty('--announcement-color', colorSeguro);
    el.style.color = '#ffffff';

    const icono = document.createElement('span');
    icono.className = 'floating-announcement-icon';
    icono.innerHTML = '<i class="fa-solid fa-bolt"></i>';
    const mensaje = document.createElement('span');
    mensaje.className = 'floating-announcement-message';
    mensaje.textContent = String(texto ?? "");
    el.replaceChildren(icono, mensaje);
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.style.setProperty('--anim-duration', `${duracionSecs}s`);
    
    setTimeout(() => {
        el.style.display = 'none';
    }, (duracionSecs * 1000) + 500);
}
// ==========================================
// NUEVO CÓDIGO - SISTEMA DE VERIFICACIÓN DE PAGOS E HISTORIAL (SOLO OPCIÓN 2 - PRIORI)
// ==========================================

// 1. Modificada: Abrir el modal de pago directamente sin lógica del enlace viejo
function gestionarEnlacePago() {
    const modal = document.getElementById('modal-pago');
    renderBoletasParaPagar();
    modal.style.display = 'flex';
}

function renderBoletasParaPagar() {
    const email = auth.currentUser.email;
    const container = document.getElementById('lista-boletas-pendientes-pago');
    container.innerHTML = '';
    
    let misPendientes = allBoletas.filter(b => b.vendedor === email && b.estado === 'Pendiente');
    
    if(misPendientes.length === 0) {
        container.innerHTML = '<p style="font-size:0.65rem; color:var(--text-muted); text-align:center;">No tienes boletas pendientes de pago.</p>';
        return;
    }
    
    let html = '<div style="display:flex; flex-wrap:wrap; gap:5px; justify-content:center; max-height:120px; overflow-y:auto; padding:5px; background:rgba(0,0,0,0.3); border-radius:8px; border:1px solid rgba(0,240,255,0.2);">';
    misPendientes.forEach(b => {
        html += `<label style="font-size:0.6rem; background:rgba(255,255,255,0.05); padding:6px 10px; border-radius:6px; cursor:pointer; display:flex; align-items:center; gap:5px; border:1px solid rgba(255,255,255,0.1);"><input type="checkbox" class="chk-boleta-pago" value="${escaparHTML(b.id)}" data-n="${escaparHTML(b.n)}"> N° ${escaparHTML(b.n)}</label>`;
    });
    html += '</div>';
    container.innerHTML = html;
}

// 2. Lógica para capturar y subir todos los datos
async function enviarComprobantePago() {
    if(!auth.currentUser || !currentUserData) return notify("⚠️ Inicia sesión para registrar un pago");
    const btn = document.getElementById('btn-enviar-pago');
    if(btn?.disabled) return;
    const checkboxes = [...document.querySelectorAll('.chk-boleta-pago:checked')];
    if(!checkboxes.length) return notify("⚠️ Selecciona al menos una boleta para pagar");
    if(checkboxes.length > 200) return notify("⚠️ Puedes solicitar hasta 200 boletas en un pago");

    const monto = document.getElementById('pago-monto').value.trim();
    const metodo = document.getElementById('pago-metodo').value;
    const receptor = document.getElementById('pago-receptor').value.trim();
    const capacitacion = document.getElementById('pago-capacitacion').value;
    if(!/^[1-9]\d{0,11}$/.test(monto)) return notify("⚠️ Ingresa un valor positivo, sin puntos ni decimales");
    if(!metodo || !receptor || !capacitacion) return notify("⚠️ Completa todos los datos de la entrega");

    const boletasSeleccionadas = checkboxes.map(chk => {
        const registro = allBoletas.find(boleta => boleta.id === chk.value);
        return registro && registro.vendedor === auth.currentUser.email && registro.estado === 'Pendiente'
            ? { id: registro.id, n: registro.n } : null;
    });
    const idsSeleccionados = new Set(boletasSeleccionadas.map(boleta => boleta?.id));
    if(idsSeleccionados.size !== boletasSeleccionadas.length || boletasSeleccionadas.includes(null)) {
        return notify("⚠️ Actualiza la lista y selecciona únicamente tus boletas pendientes");
    }

    const fileInput = document.getElementById('input-comprobante-pago');
    const archivo = fileInput?.files?.[0];
    if(!archivo) return notify("⚠️ Sube la foto del comprobante");
    if(btn) {
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> PROCESANDO...';
        btn.disabled = true;
    }

    try {
        const comprobanteUrl = await procesarImagenBoletaVirtual(archivo);
        await db.collection("solicitudes_pago").add({
            recreadorEmail: auth.currentUser.email,
            recreadorNombre: obtenerNombreCompletoUsuario(currentUserData),
            equipo: currentUserData.color || "Gris",
            boletas: boletasSeleccionadas,
            monto, metodo, receptor, capacitacion, comprobanteUrl,
            estado: 'Pendiente', creado: fechaServidor()
        });
        document.getElementById('modal-pago').style.display = 'none';
        fileInput.value = "";
        for(const id of ['pago-monto', 'pago-metodo', 'pago-receptor', 'pago-capacitacion']) {
            document.getElementById(id).value = "";
        }
        notify("✅ Solicitud enviada a administración");
    } catch(error) {
        manejarError(error, "No se pudo enviar la solicitud de pago");
    } finally {
        if(btn) {
            btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> ENVIAR SOLICITUD';
            btn.disabled = false;
        }
    }
}

// 3. Escuchador para Coordinador General y Administrador con los pagos PENDIENTES
function listenPagosPendientes() {
    if(unsubscribePagosPendientes || !puedeGestionarPagosActual()) return;

    const container = document.getElementById('admin-pagos-list');
    if(!container) return;

    mostrarEstadoLista("admin-pagos-list", "Cargando pagos pendientes...");
    unsubscribePagosPendientes = db.collection("solicitudes_pago")
        .where("estado", "==", "Pendiente")
        .onSnapshot(snap => {
            comprobantesTemp = {};

            if(snap.empty) {
                container.innerHTML = '<p style="text-align:center; font-size:0.65rem; color:var(--text-muted);">No hay pagos pendientes por verificar en este momento.</p>';
                return;
            }

            const tarjetas = [];
            snap.forEach(doc => {
                const d = doc.data();
                const bolStr = Array.isArray(d.boletas) ? d.boletas.map(b => b?.n ?? '').join(', ') : '---';
                comprobantesTemp[doc.id] = esComprobanteSeguro(d.comprobanteUrl) ? d.comprobanteUrl : '';
                const pagoIdEvento = codificarDatoEvento(doc.id);

                tarjetas.push(`
                    <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(16,185,129,0.3); padding:15px; border-radius:12px;">
                        <p style="margin:0 0 5px 0; font-size:0.65rem; color:#10b981; font-weight:800;">${escaparHTML(String(d.recreadorNombre || '---').toUpperCase())} <span style="color:#94a3b8; font-weight:400;">(${escaparHTML(d.equipo || '---')})</span></p>
                        <p style="margin:0 0 10px 0; font-size:0.65rem;">Boletas solicitadas: <b style="color:white;">${escaparHTML(bolStr)}</b></p>

                        <div style="background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px; margin-bottom: 10px; font-size: 0.6rem; color: #cbd5e1;">
                            <div style="margin-bottom: 3px;"><span style="color:var(--accent); font-weight:800;">Entrega:</span> $${escaparHTML(d.monto)} (${escaparHTML(d.metodo)})</div>
                            <div style="margin-bottom: 3px;"><span style="color:var(--accent); font-weight:800;">Entregado a:</span> ${escaparHTML(d.receptor)}</div>
                            <div><span style="color:var(--accent); font-weight:800;">¿Asiste capacitación?:</span> ${escaparHTML(d.capacitacion)}</div>
                        </div>

                        <div class="payment-action-row" style="display:flex; gap:5px; flex-wrap:wrap;">
                            <button class="btn-mini" style="min-width:80px; background:rgba(0,240,255,0.1); border-color:var(--accent); color:var(--accent);" onclick="verFotoComprobante(decodeURIComponent('${pagoIdEvento}'))"><i class="fa-solid fa-image"></i> VER FOTO</button>
                            <button class="btn-mini" style="min-width:80px; background:rgba(16,185,129,0.2); color:#10b981; border-color:#10b981;" onclick="verificarPago(decodeURIComponent('${pagoIdEvento}'), true)"><i class="fa-solid fa-check"></i> VERIFICADO</button>
                            <button class="btn-mini" style="min-width:80px; background:rgba(239,68,68,0.2); color:#ef4444; border-color:#ef4444;" onclick="verificarPago(decodeURIComponent('${pagoIdEvento}'), false)"><i class="fa-solid fa-xmark"></i> NO</button>
                        </div>
                    </div>
                `);
            });
            container.innerHTML = tarjetas.join("");
        }, error => {
            mostrarEstadoLista("admin-pagos-list", "No fue posible cargar los pagos.", "error");
            manejarError(error, "No se pudieron cargar los pagos pendientes");
        });
}

function verFotoComprobante(id) {
    if(!puedeGestionarPagosActual()) return notify("⛔ No tienes permiso para ver comprobantes");

    const base64 = comprobantesTemp[id];
    if(!esComprobanteSeguro(base64)) return notify("⚠️ El comprobante no contiene una imagen válida");
    const modal = document.getElementById("modal-comprobante-pago");
    const imagen = document.getElementById("imagen-comprobante-pago");
    if(!modal || !imagen) return notify("⚠️ No se pudo abrir el visor del comprobante");

    imagen.onerror = () => {
        cerrarComprobantePago();
        notify("⚠️ No se pudo mostrar la imagen del comprobante");
    };
    imagen.src = base64;
    modal.style.display = "flex";
    document.body.classList.add("modal-open");
}

function cerrarComprobantePago() {
    const modal = document.getElementById("modal-comprobante-pago");
    const imagen = document.getElementById("imagen-comprobante-pago");
    if(modal) modal.style.display = "none";
    if(imagen) {
        imagen.onerror = null;
        imagen.removeAttribute("src");
    }
    document.body.classList.remove("modal-open");
}

function cerrarComprobantePagoDesdeFondo(evento) {
    if(evento?.target?.id === "modal-comprobante-pago") cerrarComprobantePago();
}

function obtenerVerificadorPago(pago = {}) {
    const email = String(pago.verificadoPor || "").trim();
    const usuario = allUsers.find(actual => actual.id === email);
    const nombrePerfil = usuario ? obtenerNombreCompletoUsuario(usuario, email) : "";
    const nombre = String(pago.verificadoPorNombre || nombrePerfil || email || "No registrado").trim();
    const rango = String(
        pago.verificadoPorRango
        || usuario?.rango
        || (email === ADMIN_EMAIL ? "Administrador" : "")
    ).trim();

    return { nombre, email, rango };
}

async function verificarPago(solicitudId, aprobado) {
    if(!puedeGestionarPagosActual()) return notify("⛔ No tienes permiso para aprobar pagos");

    if(!confirm(aprobado ? '¿Aprobar comprobante y ACTIVAR estas boletas seleccionadas?' : '¿Rechazar este pago? Las boletas seguirán en estado Pendiente.')) return;
    const liberarBoton = bloquearBotonActual("PROCESANDO...");
    const datosVerificador = {
        // Conserva exactamente los campos ya autorizados por las reglas de Firebase.
        // El nombre y el rango se resuelven al mostrar el historial usando este correo.
        verificadoPor: normalizarEmailCuenta(auth.currentUser?.email),
        fechaVerificacion: fechaServidor()
    };

    try {
        if(aprobado) {
            const solicitudRef = db.collection("solicitudes_pago").doc(solicitudId);
            const solDoc = await solicitudRef.get();

            if(!solDoc.exists) {
                throw new Error("La solicitud de pago ya no existe");
            }

            const d = solDoc.data();

            if(d.estado !== 'Pendiente') {
                throw new Error("Esta solicitud ya fue procesada");
            }

            if(!Array.isArray(d.boletas) || d.boletas.length === 0 || d.boletas.length > 200) {
                throw new Error("La solicitud no contiene boletas válidas");
            }
            const idsBoletas = d.boletas.map(boleta => String(boleta?.id || ""));
            if(new Set(idsBoletas).size !== idsBoletas.length) {
                throw new Error("La solicitud contiene boletas repetidas");
            }

            const boletasPreparadas = await Promise.all(d.boletas.map(async b => {
                if(!b.id) throw new Error("Una de las boletas no tiene identificador");
                const referencia = db.collection("boletas").doc(b.id);
                const documento = await referencia.get();
                if(!documento.exists) throw new Error(`La boleta ${b.n || "seleccionada"} ya no existe`);
                const datos = documento.data();
                if(datos.vendedor !== d.recreadorEmail || datos.estado !== "Pendiente") {
                    throw new Error(`La boleta ${datos.n || b.n || "seleccionada"} no está pendiente a nombre de este vendedor`);
                }
                const equipo = await obtenerEquipoRegistradorBoleta(datos);
                const datosConsulta = crearDatosConsultaBoleta({ ...datos, equipo, estado: "Activa" }, b.id);
                const consultaRef = datosConsulta
                    ? await obtenerReferenciaConsultaBoleta(datosConsulta.n, datosConsulta.whatsapp)
                    : null;
                return { referencia, consultaRef, datosConsulta };
            }));
            
            const batch = db.batch();
            boletasPreparadas.forEach(item => {
                batch.update(item.referencia, { estado: 'Activa' });
                if(item.consultaRef) {
                    batch.set(item.consultaRef, item.datosConsulta);
                }
            });

            batch.update(solicitudRef, {
                estado: 'Aprobado',
                ...datosVerificador
            });

            await batch.commit();
            if(typeof notify === "function") notify("✅ Pago aprobado y boletas activadas exitosamente");
        } else {
            await db.collection("solicitudes_pago").doc(solicitudId).update({
                estado: 'Rechazado',
                ...datosVerificador
            });
            if(typeof notify === "function") notify("❌ Pago rechazado");
        }
    } catch (error) {
        manejarError(error, "No se pudo procesar el pago");
    } finally {
        liberarBoton();
    }
}

// 4. LÓGICA DE HISTORIAL DE PAGOS (CON BOTONES DE BORRADO)
function toggleHistorialPagos() {
    if(!puedeGestionarPagosActual()) return notify("⛔ No tienes permiso para ver pagos");

    const histDiv = document.getElementById('admin-pagos-historial-wrapper');
    if(histDiv.style.display === 'none') {
        histDiv.style.display = 'flex';
        cargarHistorialPagos();
    } else {
        detenerEscuchadorHistorialPagos();
    }
}

function cargarHistorialPagos() {
    if(!puedeGestionarPagosActual()) return notify("⛔ No tienes permiso para ver pagos");
    if(listenerHistorialPagos) return;

    const container = document.getElementById('admin-pagos-historial');
    container.innerHTML = '<p style="text-align:center; font-size:0.65rem; color:var(--text-muted);"><i class="fa-solid fa-spinner fa-spin"></i> Cargando historial...</p>';
    
    listenerHistorialPagos = db.collection("solicitudes_pago")
        .where("estado", "==", "Aprobado")
        .onSnapshot(snap => {
            if(snap.empty) {
                container.innerHTML = '<p style="text-align:center; font-size:0.65rem; color:var(--text-muted);">No hay pagos verificados en el historial.</p>';
                return;
            }
            
            let historial = [];
            snap.forEach(doc => {
                historial.push({ id: doc.id, ...doc.data() });
            });
            
            historial.sort((a, b) => obtenerMilisegundosFecha(b.fechaVerificacion) - obtenerMilisegundosFecha(a.fechaVerificacion));

            const esAdmin = esAdministradorActual();
            const tarjetas = [];
            
            historial.forEach(d => {
                const bolStr = Array.isArray(d.boletas) ? d.boletas.map(b => b?.n ?? '').join(', ') : '---';
                comprobantesTemp[d.id] = esComprobanteSeguro(d.comprobanteUrl) ? d.comprobanteUrl : '';
                const fechaHistorial = convertirFechaFirestore(d.fechaVerificacion || d.creado);
                const fechaStr = fechaHistorial ? fechaHistorial.toLocaleString() : '---';
                const pagoIdEvento = codificarDatoEvento(d.id);
                const verificador = obtenerVerificadorPago(d);
                const verificadorNombre = escaparHTML(verificador.nombre);
                const verificadorDetalle = [
                    verificador.rango,
                    verificador.email && verificador.email !== verificador.nombre ? verificador.email : ""
                ].filter(Boolean).join(" · ");
                const botonEliminar = esAdmin
                    ? `<button class="btn-mini" style="justify-content:center; background:rgba(239,68,68,0.1); border-color:#ef4444; color:#ef4444;" onclick="borrarPagoHistorial(decodeURIComponent('${pagoIdEvento}'))"><i class="fa-solid fa-trash"></i></button>`
                    : '';

                tarjetas.push(`
                    <div style="background:rgba(0,0,0,0.3); border:1px solid rgba(255,255,255,0.1); padding:15px; border-radius:12px; opacity: 0.85;">
                        <div style="display:flex; justify-content:space-between; align-items: flex-start; margin-bottom: 5px;">
                            <p style="margin:0; font-size:0.65rem; color:#e2e8f0; font-weight:800;">${escaparHTML(String(d.recreadorNombre || '---').toUpperCase())} <span style="color:#94a3b8; font-weight:400;">(${escaparHTML(d.equipo || '---')})</span></p>
                            <span style="font-size: 0.45rem; color: #10b981; border: 1px solid #10b981; border-radius: 4px; padding: 3px 5px; font-weight: 800;">VERIFICADO</span>
                        </div>
                        <p style="margin:0 0 5px 0; font-size:0.5rem; color:#94a3b8;"><i class="fa-regular fa-clock"></i> ${fechaStr}</p>
                        <p style="margin:0 0 8px 0; padding:7px 9px; border:1px solid rgba(16,185,129,0.22); border-radius:7px; background:rgba(16,185,129,0.07); font-size:0.55rem; color:var(--text-soft);">
                            <i class="fa-solid fa-user-check" style="color:#10b981;"></i>
                            Validado por: <b style="color:var(--text-main);">${verificadorNombre}</b>${verificadorDetalle ? ` <span style="color:var(--text-muted);">(${escaparHTML(verificadorDetalle)})</span>` : ''}
                        </p>
                        <p style="margin:0 0 10px 0; font-size:0.65rem;">Boletas: <b style="color:white;">${escaparHTML(bolStr)}</b></p>
                        
                        <div style="background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px; margin-bottom: 10px; font-size: 0.6rem; color: #cbd5e1;">
                            <div style="margin-bottom: 3px;"><span style="color:var(--accent); font-weight:800;">Entrega:</span> $${escaparHTML(d.monto)} (${escaparHTML(d.metodo)})</div>
                            <div style="margin-bottom: 3px;"><span style="color:var(--accent); font-weight:800;">Entregado a:</span> ${escaparHTML(d.receptor)}</div>
                            <div><span style="color:var(--accent); font-weight:800;">¿Asiste capacitación?:</span> ${escaparHTML(d.capacitacion)}</div>
                        </div>
                        
                        <div class="payment-action-row" style="display: flex; gap: 5px; flex-wrap:wrap;">
                            <button class="btn-mini" style="justify-content:center; background:rgba(0,240,255,0.1); border-color:var(--accent); color:var(--accent);" onclick="verFotoComprobante(decodeURIComponent('${pagoIdEvento}'))"><i class="fa-solid fa-image"></i> VER FOTO</button>
                            ${botonEliminar}
                        </div>
                    </div>
                `);
            });
            container.innerHTML = tarjetas.join("");
        }, error => {
            mostrarEstadoLista("admin-pagos-historial", "No fue posible cargar el historial de pagos.", "error");
            manejarError(error, "No se pudo cargar el historial de pagos");
        });
}

// 5. FUNCIONES PARA ELIMINAR REGISTROS
async function borrarPagoHistorial(id) {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede eliminar pagos");

    if(!confirm("¿Seguro que deseas eliminar este registro del historial? (Las boletas seguirán activas). Esta acción no se puede deshacer.")) return;
    const liberarBoton = bloquearBotonActual("ELIMINANDO...");
    try {
        await db.collection("solicitudes_pago").doc(id).delete();
        if(typeof notify === "function") notify("✅ Registro eliminado exitosamente");
    } catch(error) {
        manejarError(error, "No se pudo eliminar el pago");
    } finally {
        liberarBoton();
    }
}

async function borrarTodoHistorialPagos() {
    if(!esAdministradorActual()) return notify("⛔ Solo el administrador puede vaciar el historial");

    if(!confirm("⚠️ ¿ESTÁS SEGURO DE VACIAR TODO EL HISTORIAL DE PAGOS? Esto borrará todos los comprobantes aprobados definitivamente.")) return;
    const liberarBoton = bloquearBotonActual("ELIMINANDO...");

    try {
        const snapshot = await db.collection("solicitudes_pago").where("estado", "==", "Aprobado").get();
        if (snapshot.empty) {
            if(typeof notify === "function") notify("⚠️ El historial ya está vacío");
            return;
        }
        
        const batch = db.batch();
        snapshot.forEach(doc => {
            batch.delete(doc.ref);
        });
        
        await batch.commit();
        if(typeof notify === "function") notify("✅ Historial vaciado exitosamente");
    } catch(error) {
        manejarError(error, "No se pudo vaciar el historial");
    } finally {
        liberarBoton();
    }
}

async function exportarPagosExcel() {
    if(!puedeGestionarPagosActual()) return notify("⛔ No tienes permiso para exportar pagos");

    const liberarBoton = bloquearBotonActual("GENERANDO...");
    try {
        await cargarBibliotecaExcel();
        const snap = await db.collection("solicitudes_pago").orderBy("creado", "desc").get();
        if(snap.empty) {
            if(typeof notify === "function") notify("⚠️ No hay pagos registrados.");
            else alert("⚠️ No hay pagos registrados.");
            return;
        }
        
        const data = [];
        snap.forEach(doc => {
            const p = doc.data();
            const usuario = allUsers.find(u => u.id === p.recreadorEmail) || {};
            const nombreCompleto = (p.recreadorNombre || "").trim();
            const partesNombre = nombreCompleto.split(/\s+/).filter(Boolean);
            const nombres = usuario.nombre || partesNombre.shift() || "---";
            const apellidos = usuario.apellido || partesNombre.join(" ") || "---";

            data.push({
                "NOMBRES": nombres,
                "APELLIDOS": apellidos,
                "COLOR DE EQUIPO": p.equipo || usuario.color || "Gris",
                "DINERO ENTREGADO": Number(p.monto) || 0
            });
        });

        data.sort((a, b) => {
            const comparacionNombres = a.NOMBRES.localeCompare(b.NOMBRES, 'es', { sensitivity: 'base' });
            if (comparacionNombres !== 0) return comparacionNombres;
            return a.APELLIDOS.localeCompare(b.APELLIDOS, 'es', { sensitivity: 'base' });
        });

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Pagos");
        guardarLibroExcel(workbook, "Reporte_Pagos_General.xlsx");
        
        if(typeof notify === "function") notify("✅ Reporte de pagos generado");
    } catch (error) {
        manejarError(error, "No se pudo generar el reporte de pagos");
    } finally {
        liberarBoton();
    }
}

// Si no se pudo cargar Firebase o este archivo, el HTML ofrece recargar.
window.logisticaAplicacionLista = true;
document.getElementById("app-inicio-aviso").hidden = true;

// Aviso de imagen para el personal autenticado.
let unsubscribeAvisoImagen = [];
let avisosImagen = new Map();
let avisoImagenEditando = null;
let imagenAvisoPreparada = "";
let temporizadorAvisoImagen = null;
let avisoImagenPuedeCerrar = false;
let claveAvisoAbierto = "";
let secuenciaImagenAviso = 0;
const avisosCerradosEnEstaCarga = new Set();

function referenciaAvisoImagen(id) {
    return id === "anterior"
        ? db.collection("configuracion").doc("aviso_imagen")
        : db.collection("avisos_imagen").doc(id);
}

function listenAvisoImagen() {
    if(unsubscribeAvisoImagen.length || !auth.currentUser || !currentUserData) return;
    const consulta = esAdministradorActual()
        ? db.collection("avisos_imagen")
        : db.collection("avisos_imagen").where("activo", "==", true);
    const actualizar = () => {
        if(esAdministradorActual()) renderListaAvisosImagen();
        else mostrarSiguienteAvisoImagen();
    };
    const errorLectura = error => {
        const estado = document.getElementById("aviso-imagen-estado");
        if(estado) estado.textContent = "No se pudieron cargar los avisos. Revisa las reglas de Firebase.";
        console.warn("No se pudieron leer los avisos", error.code);
    };
    unsubscribeAvisoImagen.push(consulta.onSnapshot(snapshot => {
        const anteriores = new Map(avisosImagen);
        avisosImagen.clear();
        if(anteriores.has("anterior")) avisosImagen.set("anterior", anteriores.get("anterior"));
        snapshot.forEach(doc => avisosImagen.set(doc.id, {...doc.data(), id: doc.id}));
        actualizar();
    }, errorLectura));
    // Mantiene accesible el aviso publicado con la versión anterior.
    unsubscribeAvisoImagen.push(referenciaAvisoImagen("anterior").onSnapshot(doc => {
        if(doc.exists && doc.data().imagen) avisosImagen.set("anterior", {...doc.data(), id: "anterior"});
        else avisosImagen.delete("anterior");
        actualizar();
    }, errorLectura));
}

function avisosImagenOrdenados() {
    return [...avisosImagen.values()].sort((a, b) => (b.version || 0) - (a.version || 0));
}

function mostrarSiguienteAvisoImagen() {
    const dialogo = document.getElementById("dialog-aviso-imagen");
    if(!dialogo || dialogo.open || !auth.currentUser || !currentUserData || esAdministradorActual()) return;
    const siguiente = avisosImagenOrdenados().find(aviso =>
        aviso.activo && /^data:image\/(jpeg|png|webp);base64,/.test(aviso.imagen || "")
        && !avisosCerradosEnEstaCarga.has(aviso.id + ":" + aviso.version));
    if(siguiente) mostrarDialogoAvisoImagen(siguiente, siguiente.id + ":" + siguiente.version);
}

function mostrarDialogoAvisoImagen(aviso, clave = "") {
    const dialogo = document.getElementById("dialog-aviso-imagen");
    if(!dialogo || !aviso?.imagen) return;
    clearInterval(temporizadorAvisoImagen);
    claveAvisoAbierto = clave;
    document.getElementById("aviso-imagen-dialog-titulo").textContent = aviso.titulo || "Comunicado";
    const img = document.getElementById("aviso-imagen-grande");
    img.src = aviso.imagen;
    img.alt = aviso.titulo || "Imagen del comunicado";
    const cerrar = document.getElementById("aviso-imagen-cerrar");
    const cuenta = document.getElementById("aviso-imagen-cuenta");
    avisoImagenPuedeCerrar = false;
    cerrar.disabled = true;
    cuenta.textContent = "Cerrar en 5 s";
    if(!dialogo.open) dialogo.showModal();
    dialogo.oncancel = evento => { evento.preventDefault(); cerrarAvisoImagen(); };
    const fin = Date.now() + 5000;
    temporizadorAvisoImagen = setInterval(() => {
        const segundos = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
        cuenta.textContent = segundos ? "Cerrar en " + segundos + " s" : "Puedes cerrar";
        if(!segundos) {
            clearInterval(temporizadorAvisoImagen);
            temporizadorAvisoImagen = null;
            avisoImagenPuedeCerrar = true;
            cerrar.disabled = false;
        }
    }, 200);
}

function cerrarAvisoImagen(forzar = false) {
    if(!forzar && !avisoImagenPuedeCerrar) return;
    const eraPublicado = Boolean(claveAvisoAbierto);
    if(eraPublicado && !forzar) avisosCerradosEnEstaCarga.add(claveAvisoAbierto);
    clearInterval(temporizadorAvisoImagen);
    temporizadorAvisoImagen = null;
    claveAvisoAbierto = "";
    avisoImagenPuedeCerrar = false;
    const dialogo = document.getElementById("dialog-aviso-imagen");
    if(dialogo?.open) dialogo.close();
    document.getElementById("aviso-imagen-grande")?.removeAttribute("src");
    if(eraPublicado && !forzar) setTimeout(mostrarSiguienteAvisoImagen, 0);
}

function detenerAvisoImagen() {
    unsubscribeAvisoImagen.forEach(fn => fn());
    unsubscribeAvisoImagen = [];
    avisosImagen.clear();
    avisoImagenEditando = null;
    imagenAvisoPreparada = "";
    secuenciaImagenAviso++;
    cerrarAvisoImagen(true);
}

function renderListaAvisosImagen() {
    const lista = document.getElementById("lista-avisos-imagen");
    const estado = document.getElementById("aviso-imagen-estado");
    if(!lista || !esAdministradorActual()) return;
    lista.replaceChildren();
    const avisos = avisosImagenOrdenados();
    if(estado) estado.textContent = avisos.length + " aviso(s) guardado(s).";
    if(!avisos.length) {
        const vacio = document.createElement("small");
        vacio.textContent = "Todavía no hay avisos publicados.";
        lista.append(vacio);
    }
    avisos.forEach(aviso => {
        const fila = document.createElement("div");
        fila.className = "aviso-imagen-fila";
        const imagen = document.createElement("img");
        imagen.src = aviso.imagen;
        imagen.alt = "";
        const nombre = document.createElement("strong");
        nombre.textContent = (aviso.titulo || "Comunicado") + (aviso.activo ? "" : " · Inactivo");
        const editar = document.createElement("button");
        editar.type = "button";
        editar.className = "btn-mini";
        editar.textContent = "Editar";
        editar.onclick = () => editarAvisoImagen(aviso.id);
        const borrar = document.createElement("button");
        borrar.type = "button";
        borrar.className = "btn-mini";
        borrar.textContent = "Borrar";
        borrar.onclick = () => borrarAvisoImagen(aviso.id);
        fila.append(imagen, nombre, editar, borrar);
        lista.append(fila);
    });
}

function cancelarEdicionAvisoImagen() {
    avisoImagenEditando = null;
    imagenAvisoPreparada = "";
    secuenciaImagenAviso++;
    document.getElementById("aviso-imagen-archivo").value = "";
    document.getElementById("aviso-imagen-titulo").value = "";
    const preview = document.getElementById("aviso-imagen-preview");
    preview.hidden = true;
    preview.removeAttribute("src");
    document.getElementById("aviso-imagen-publicar").textContent = "Publicar aviso";
}

function editarAvisoImagen(id) {
    if(!esAdministradorActual()) return;
    const aviso = avisosImagen.get(id);
    if(!aviso) return;
    cancelarEdicionAvisoImagen();
    avisoImagenEditando = id;
    document.getElementById("aviso-imagen-titulo").value = aviso.titulo || "";
    const preview = document.getElementById("aviso-imagen-preview");
    preview.src = aviso.imagen;
    preview.hidden = false;
    document.getElementById("aviso-imagen-publicar").textContent = "Guardar cambios";
    document.getElementById("admin-aviso-imagen").scrollIntoView({behavior: "smooth", block: "start"});
}

async function borrarAvisoImagen(id) {
    if(!esAdministradorActual() || !auth.currentUser || !avisosImagen.has(id)) return;
    if(!confirm("¿Borrar este aviso de forma permanente?")) return;
    try {
        await referenciaAvisoImagen(id).delete();
        if(avisoImagenEditando === id) cancelarEdicionAvisoImagen();
        notify("Aviso borrado.");
    } catch(error) { manejarError(error, "No se pudo borrar el aviso"); }
}

async function prepararImagenAviso(archivo) {
    if(!esAdministradorActual() || !archivo) return;
    const turno = ++secuenciaImagenAviso;
    imagenAvisoPreparada = "";
    const preview = document.getElementById("aviso-imagen-preview");
    preview.hidden = true;
    if(!["image/jpeg","image/png","image/webp"].includes(archivo.type) || archivo.size > MAXIMO_BYTES_ARCHIVO_IMAGEN) {
        return notify("Selecciona una imagen JPG, PNG o WEBP de hasta 50 MB.");
    }
    try {
        const imagen = await cargarImagenDesdeArchivo(archivo);
        let lado = 1600, resultado = "";
        for(let intento = 0; intento < 8; intento++) {
            const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(imagen.width * escala));
            canvas.height = Math.max(1, Math.round(imagen.height * escala));
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#fff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height);
            resultado = canvas.toDataURL("image/jpeg", Math.max(.55, .9 - intento * .05));
            if(resultado.length <= 700000) break;
            lado = Math.round(lado * .82);
        }
        if(turno !== secuenciaImagenAviso) return;
        if(!resultado || resultado.length > 700000) throw new Error("No se pudo reducir la imagen.");
        imagenAvisoPreparada = resultado;
        preview.src = resultado;
        preview.hidden = false;
    } catch(error) { manejarError(error, "No se pudo preparar la imagen"); }
}

function previsualizarAvisoImagen() {
    if(!esAdministradorActual()) return;
    const imagen = imagenAvisoPreparada || avisosImagen.get(avisoImagenEditando)?.imagen;
    if(!imagen) return notify("Selecciona una imagen primero.");
    mostrarDialogoAvisoImagen({imagen, titulo: document.getElementById("aviso-imagen-titulo").value.trim() || "Comunicado"});
}

async function publicarAvisoImagen() {
    if(!esAdministradorActual() || !auth.currentUser) return;
    const anterior = avisosImagen.get(avisoImagenEditando);
    const imagen = imagenAvisoPreparada || anterior?.imagen;
    const titulo = document.getElementById("aviso-imagen-titulo").value.trim() || "Comunicado";
    if(!imagen) return notify("Selecciona una imagen primero.");
    const liberar = bloquearBotonActual("Guardando…");
    try {
        const ref = avisoImagenEditando ? referenciaAvisoImagen(avisoImagenEditando) : db.collection("avisos_imagen").doc();
        await ref.set({
            imagen, titulo, activo: true, version: Date.now(),
            actualizado: fechaServidor(), actualizadoPor: auth.currentUser.email
        });
        cancelarEdicionAvisoImagen();
        notify("Aviso guardado.");
    } catch(error) { manejarError(error, "No se pudo guardar el aviso"); }
    finally { liberar(); }
}
