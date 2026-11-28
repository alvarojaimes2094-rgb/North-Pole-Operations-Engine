let isDeliveringCooldown = false;
// =====================================================================================
// JAVASCRIPT DASHBOARD - NORTH POLE OPERATIONS ENGINE
// Arquitectura Dual: Live MySQL + Motor Cloud Autónomo con Reactividad en Tiempo Real
// Estudiante: Alvaro Andres Jaimes Valero - Universidad Simón Bolívar
// =====================================================================================

let isLiveMode = false;
let successfulDeliveriesStreak = 0;
let cooldownAfterDogAlarm = 0; // Enfriamiento para evitar eventos seguidos

// 1. CATÁLOGO COMPLETO DE LAS 28 ENTREGAS DE NOCHEBUENA (02_seed_data.sql)
const allDeliveries = [
    // --- CÚCUTA, COLOMBIA (4 niños) ---
    { id: 1, nino: "Mateo Gómez", ciudad: "Cúcuta", pais: "Colombia", regalo: "Bicicleta Todo Terreno", taller: "Mecánica Santa", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },
    { id: 2, nino: "Sofia López", ciudad: "Cúcuta", pais: "Colombia", regalo: "Consola Portátil 4K", taller: "Electrónica Polo", estado: "Pendiente", hadDogAlarm: false, obs: "Ventana del 4to piso desbloqueada" },
    { id: 3, nino: "Camilo Jaimes", ciudad: "Cúcuta", pais: "Colombia", regalo: "Telescopio Astronómico", taller: "Óptica Ártica", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },
    { id: 4, nino: "Carlos Valero", ciudad: "Cúcuta", pais: "Colombia", regalo: "Kit de Pintura Óleo", taller: "Artesanías Elfos", estado: "Pendiente", hadDogAlarm: false, obs: "Sin chimenea, dejar en balcón" },

    // --- NUEVA YORK, EE.UU. (3 niños) ---
    { id: 8, nino: "Lucas Smith", ciudad: "Nueva York", pais: "EE.UU.", regalo: "Tren de Madera Clásico", taller: "Artesanías Elfos", estado: "Pendiente", hadDogAlarm: false, obs: "Ventisca de nieve en Manhattan" },
    { id: 9, nino: "Emma Johnson", ciudad: "Nueva York", pais: "EE.UU.", regalo: "Consola Portátil 4K", taller: "Electrónica Polo", estado: "Pendiente", hadDogAlarm: false, obs: "Apartamento piso 12, entrega por ventana" },
    { id: 10, nino: "Liam Davis", ciudad: "Nueva York", pais: "EE.UU.", regalo: "Dron Autónomo", taller: "Robótica Polar", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },

    // --- TOKIO, JAPÓN (3 niños) ---
    { id: 5, nino: "Ren Tanaka", ciudad: "Tokio", pais: "Japón", regalo: "Robot Programable", taller: "Robótica Polar", estado: "Pendiente", hadDogAlarm: false, obs: "Misión silenciosa impecable" },
    { id: 6, nino: "Hina Sato", ciudad: "Tokio", pais: "Japón", regalo: "Robot Programable", taller: "Robótica Polar", estado: "Pendiente", hadDogAlarm: false, obs: "Perro Akita en la sala" },
    { id: 7, nino: "Kenji Takahashi", ciudad: "Tokio", pais: "Japón", regalo: "Tablet de Dibujo", taller: "Electrónica Polo", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },

    // --- MADRID, ESPAÑA (2 niños) ---
    { id: 13, nino: "Mateo García", ciudad: "Madrid", pais: "España", regalo: "Consola Portátil 4K", taller: "Electrónica Polo", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },
    { id: 14, nino: "Lucía Fernández", ciudad: "Madrid", pais: "España", regalo: "Microscopio Óptico", taller: "Óptica Ártica", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },

    // --- LONDRES, REINO UNIDO (2 niños) ---
    { id: 11, nino: "Oliver Brown", ciudad: "Londres", pais: "Reino Unido", regalo: "Globo Terráqueo", taller: "Óptica Ártica", estado: "Pendiente", hadDogAlarm: false, obs: "Galletas y leche consumidas con éxito" },
    { id: 12, nino: "Emma Watson", ciudad: "Londres", pais: "Reino Unido", regalo: "Globo Terráqueo", taller: "Óptica Ártica", estado: "Pendiente", hadDogAlarm: false, obs: "Gato persa maullando en la chimenea" },

    // --- SÍDNEY, AUSTRALIA (2 niños) ---
    { id: 15, nino: "Jack Wilson", ciudad: "Sídney", pais: "Australia", regalo: "Patineta Eléctrica", taller: "Mecánica Santa", estado: "Pendiente", hadDogAlarm: false, obs: "Chimenea amplia y limpia" },
    { id: 16, nino: "Mia Taylor", ciudad: "Sídney", pais: "Australia", regalo: "Patineta Eléctrica", taller: "Mecánica Santa", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },

    // --- BUENOS AIRES, ARGENTINA (2 niños) ---
    { id: 17, nino: "Thiago Benítez", ciudad: "Buenos Aires", pais: "Argentina", regalo: "Patineta Eléctrica", taller: "Mecánica Santa", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },
    { id: 18, nino: "Valentina Rossi", ciudad: "Buenos Aires", pais: "Argentina", regalo: "Set de Construcción", taller: "Artesanías Elfos", estado: "Pendiente", hadDogAlarm: false, obs: "Casa con alarma perimetral activa" },

    // --- BOGOTÁ, COLOMBIA (2 niños) ---
    { id: 21, nino: "María Rodríguez", ciudad: "Bogotá", pais: "Colombia", regalo: "Bicicleta Todo Terreno", taller: "Mecánica Santa", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },
    { id: 22, nino: "Andrés Cepeda", ciudad: "Bogotá", pais: "Colombia", regalo: "Telescopio Astronómico", taller: "Óptica Ártica", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },

    // --- PARÍS, FRANCIA (2 niños) ---
    { id: 23, nino: "Chloé Dubois", ciudad: "París", pais: "Francia", regalo: "Kit de Pintura Óleo", taller: "Artesanías Elfos", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },
    { id: 24, nino: "Lucas Martin", ciudad: "París", pais: "Francia", regalo: "Microscopio Óptico", taller: "Óptica Ártica", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },

    // --- BERLÍN, ALEMANIA (2 niños) ---
    { id: 25, nino: "Hans Müller", ciudad: "Berlín", pais: "Alemania", regalo: "Tren de Madera Clásico", taller: "Artesanías Elfos", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },
    { id: 26, nino: "Sophie Schmidt", ciudad: "Berlín", pais: "Alemania", regalo: "Set de Construcción", taller: "Artesanías Elfos", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },

    // --- SÃO PAULO, BRASIL (2 niños) ---
    { id: 27, nino: "Leonardo Da Silva", ciudad: "São Paulo", pais: "Brasil", regalo: "Robot Programable", taller: "Robótica Polar", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },
    { id: 28, nino: "Isabella Santos", ciudad: "São Paulo", pais: "Brasil", regalo: "Tablet de Dibujo", taller: "Electrónica Polo", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" },

    // --- NORUEGA (OSLO / LONGYEARBYEN) (2 niños) ---
    { id: 19, nino: "Astrid Lindgren", ciudad: "Longyearbyen", pais: "Noruega", regalo: "Tren de Madera Clásico", taller: "Artesanías Elfos", estado: "Pendiente", hadDogAlarm: false, obs: "Proximidad directa al Polo Norte" },
    { id: 20, nino: "Lars Hansen", ciudad: "Oslo", pais: "Noruega", regalo: "Dron Autónomo", taller: "Robótica Polar", estado: "Pendiente", hadDogAlarm: false, obs: "Ruta Navideña despejada" }
];

// Estado operacional inicial
const operationalState = {
    totalNinos: 30,
    niceNinos: 23,
    naughtyNinos: 7,
    stockTotal: 1240,
    totalModelos: 8,
    totalDuendes: 14,
    eficienciaDuendes: 91.2,
    incidentes: 0
};

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', () => {
    initSnowfall();
    initNavigationInteractions();
    renderKPIs(); // Cargar datos del censo y KPIs inmediatamente al entrar a la web
    populateDeliveriesDropdown();
    checkConnection();
    renderEmergencyTableFromState();
});

// 2. NAVEGACIÓN SUAVE CON PARPADEO/RESALTE DE SECCIÓN
function initNavigationInteractions() {
    const navLinks = document.querySelectorAll('.nav-links a, .hero-scroll-indicator, .carousel-dots .dot');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#') && href !== '#') {
                e.preventDefault();
                const targetEl = document.querySelector(href);
                if (targetEl) {
                    const navbar = document.querySelector('.navbar');
                    const navH = navbar ? navbar.offsetHeight : 80;
                    const extraOffset = (href === '#kpis-section') ? 55 : 30;
                    const targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - (navH + extraOffset);
                    window.scrollTo({
                        top: Math.max(0, targetPosition),
                        behavior: 'smooth'
                    });

                    // Remover clase previa
                    document.querySelectorAll('.section-blink-highlight').forEach(el => el.classList.remove('section-blink-highlight'));

                    // Aplicar efecto de parpadeo suave al contenedor de destino
                    setTimeout(() => {
                        targetEl.classList.add('section-blink-highlight');
                        setTimeout(() => targetEl.classList.remove('section-blink-highlight'), 2200);
                    }, 400);

                    // Actualizar link activo en navbar y hacer que parpadee
                    document.querySelectorAll('.nav-links a').forEach(a => {
                        a.classList.remove('active');
                        a.classList.remove('nav-item-blink');
                    });
                    const activeNav = document.querySelector(`.nav-links a[href="${href}"]`);
                    if (activeNav) {
                        activeNav.classList.add('active');
                        activeNav.classList.add('nav-item-blink');
                        setTimeout(() => activeNav.classList.remove('nav-item-blink'), 2000);
                    }
                }
            }
        });
    });

    // Observer para actualizar el navbar automáticamente mientras se scrollea
    const sections = document.querySelectorAll('section[id], header[id]');
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        sections.forEach(sec => {
            const rect = sec.getBoundingClientRect();
            if (rect.top <= 200 && rect.bottom >= 200) {
                currentSectionId = sec.getAttribute('id');
            }
        });

        if (currentSectionId) {
            document.querySelectorAll('.nav-links a').forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === `#${currentSectionId}`);
            });
        }
    });
}

// 3. POBLAR EL SELECTOR DE ENTREGAS
function populateDeliveriesDropdown() {
    const select = document.getElementById('select-entrega');
    if (!select) return;

    const currentVal = select.value;
    select.innerHTML = '';

    allDeliveries.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d.id;
        
        let statusTag = '';
        if (d.estado === 'Entregado') statusTag = ' [✓ ENTREGADO]';
        else if (d.estado === 'Reintento Programado') statusTag = ' [⚠️ Mascota Despierta - Reintento 04:00 AM]';
        
        opt.textContent = `Entrega #${d.id}: ${d.nino} (${d.ciudad}) - ${d.regalo}${statusTag}`;
        
        if (d.estado === 'Entregado') {
            opt.style.color = '#34D399';
        } else if (d.estado === 'Reintento Programado') {
            opt.style.color = '#FBBF24';
        }
        
        select.appendChild(opt);
    });

    if (currentVal && allDeliveries.some(d => d.id == currentVal && d.estado !== 'Entregado')) {
        select.value = currentVal;
    } else {
        const firstPending = allDeliveries.find(d => d.estado !== 'Entregado');
        if (firstPending) select.value = firstPending.id;
        else if (allDeliveries.length > 0) select.value = allDeliveries[0].id;
    }
}

// 4. VERIFICAR CONEXIÓN (LIVE MYSQL O MOTOR CLOUD AUTÓNOMO)
async function checkConnection() {
    const badge = document.getElementById('db-badge');
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500);

        const res = await fetch('/api/status', { signal: controller.signal });
        clearTimeout(timeoutId);

        if (res.ok) {
            const data = await res.json();
            if (data.status === 'connected') {
                isLiveMode = true;
                if (badge) {
                    badge.className = 'badge badge-success';
                    badge.innerHTML = `<i class="fa-solid fa-circle-check"></i> MySQL Conectado: ${data.database}`;
                }
                loadKPIs();
                loadEmergencyQuery(false);
                return;
            }
        }
    } catch (e) {
        // En Vercel o sin MySQL local, activamos el Motor Cloud Autónomo
    }

    isLiveMode = false;
    if (badge) {
        badge.className = 'badge badge-primary';
        badge.innerHTML = `<i class="fa-solid fa-cloud-bolt"></i> Motor Cloud Autónomo Activo`;
        badge.title = 'Operando en modo autónomo de alta disponibilidad (listo para pruebas sin requerir MySQL local)';
    }
    renderKPIs();
}

// 5. CÁLCULO Y RENDERIZADO DE KPIS
async function loadKPIs() {
    if (!isLiveMode) {
        renderKPIs();
        return;
    }

    try {
        const res = await fetch('/api/kpis');
        const data = await res.json();
        if (data.ninos) {
            document.getElementById('kpi-total-ninos').textContent = Number(data.ninos.total).toLocaleString();
            document.getElementById('kpi-sub-ninos').innerHTML = `<strong>${data.ninos.nice} Nice</strong> &bull; ${data.ninos.naughty} Naughty`;
        }
        if (data.regalos) {
            document.getElementById('kpi-stock-regalos').textContent = Number(data.regalos.stock_total).toLocaleString();
            const totalDuendes = data.duendes ? data.duendes.total_duendes : operationalState.totalDuendes;
            const eficDuendes = data.duendes ? data.duendes.eficiencia_promedio : operationalState.eficienciaDuendes;
            document.getElementById('kpi-sub-regalos').innerHTML = `${data.regalos.total_regalos} modelos &bull; <strong>${totalDuendes} Duendes</strong> (${eficDuendes}% Efic.)`;
        }
        if (data.trineo) {
            document.getElementById('kpi-trineo').textContent = `${Number(data.trineo.en_trineo).toLocaleString()} u.`;
        }
        if (data.entregas) {
            document.getElementById('kpi-entregas').textContent = `${data.entregas.entregadas} / ${data.entregas.total_entregas}`;
            document.getElementById('kpi-sub-entregas').innerHTML = `Pendientes: <strong>${data.entregas.pendientes}</strong> &bull; Incidentes: ${data.entregas.incidentes}`;
        }
    } catch (e) {
        renderKPIs();
    }
}

function renderKPIs() {
    const totalEntregas = allDeliveries.length; // Exactamente 28
    const entregadas = allDeliveries.filter(d => d.estado === 'Entregado').length;
    const pendientes = allDeliveries.filter(d => d.estado !== 'Entregado').length;
    const enTrineo = Math.max(0, pendientes);

    document.getElementById('kpi-total-ninos').textContent = operationalState.totalNinos.toLocaleString();
    document.getElementById('kpi-sub-ninos').innerHTML = `<strong>${operationalState.niceNinos} Nice</strong> &bull; ${operationalState.naughtyNinos} Naughty`;

    document.getElementById('kpi-stock-regalos').textContent = operationalState.stockTotal.toLocaleString();
    document.getElementById('kpi-sub-regalos').innerHTML = `${operationalState.totalModelos} modelos &bull; <strong>${operationalState.totalDuendes} Duendes</strong> (${operationalState.eficienciaDuendes}% Efic.)`;

    document.getElementById('kpi-trineo').textContent = enTrineo === 0 ? `0 u. (Trineo Vacío)` : `${enTrineo} u.`;

    const isFinished = (pendientes === 0);
    document.getElementById('kpi-entregas').innerHTML = isFinished 
        ? `${entregadas} / ${totalEntregas} <span class="badge badge-success" style="font-size:0.7rem; vertical-align:middle;"><i class="fa-solid fa-check"></i> 100% Éxito</span>`
        : `${entregadas} / ${totalEntregas}`;

    document.getElementById('kpi-sub-entregas').innerHTML = isFinished
        ? `<strong style="color:#34D399;">¡0 Pendientes!</strong> &bull; Incidentes controlados: ${operationalState.incidentes}`
        : `Pendientes: <strong>${pendientes}</strong> &bull; Incidentes: ${operationalState.incidentes}`;
}

// 6. MOTOR INTELIGENTE DE ENTREGAS: TRANSACCIÓN ACID + AVISO FINAL
async function simulateDeliveryAction(mode = 'smart') {
    // Si está activo el cooldown de 2 segundos, ignorar clics repetidos
    if (isDeliveringCooldown) {
        return;
    }

    const btnDeliver = document.getElementById('btn-main-deliver');

    const pendientesRestantes = allDeliveries.filter(d => d.estado !== 'Entregado').length;

    // Validación si ya se entregaron todos los 28 regalos
    if (pendientesRestantes === 0) {
        appendLog(`----------------------------------------------------------------------------------`, 'text-muted');
        appendLog(`🎅✨ [MISIÓN CUMPLIDA - POLO NORTE] ¡Todos los 28 regalos del mundo han sido entregados con éxito!`, 'text-green');
        appendLog(`🎁🎄 ¡El trineo está vacío, la auditoría transaccional ACID es perfecta y la Nochebuena fue salvada!`, 'text-gold');
        appendLog(`⭐ ¡FELIZ NAVIDAD A TODOS! Ho Ho Ho! 🎅❄️`, 'text-blue');
        appendLog(`----------------------------------------------------------------------------------`, 'text-muted');
        return;
    }

    const entregaSelect = document.getElementById('select-entrega');
    const entregaId = parseInt(entregaSelect.value);
    const targetDelivery = allDeliveries.find(d => d.id === entregaId);

    if (!targetDelivery) return;

    if (targetDelivery.estado === 'Entregado') {
        appendLog(`----------------------------------------------------------------------------------`, 'text-muted');
        appendLog(`ℹ️ [AVISO] La entrega #${entregaId} (${targetDelivery.nino} en ${targetDelivery.ciudad}) ya fue completada exitosamente mediante COMMIT. Selecciona otro paquete pendiente.`, 'text-blue');
        return;
    }

    // ACTIVAR RECOIL / COOLDOWN DE 2 SEGUNDOS
    isDeliveringCooldown = true;
    if (btnDeliver) {
        btnDeliver.disabled = true;
        btnDeliver.classList.add('btn-cooldown');
        btnDeliver.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Procesando Transacción ACID... (Cargando)`;
    }

    // Temporizador para restaurar el botón a los 2 segundos exactos
    setTimeout(() => {
        if (btnDeliver) {
            btnDeliver.innerHTML = `<i class="fa-solid fa-hourglass-half"></i> Sincronizando Durabilidad... (1s)`;
        }
    }, 1000);

    setTimeout(() => {
        isDeliveringCooldown = false;
        if (btnDeliver) {
            btnDeliver.classList.remove('btn-cooldown');
            btnDeliver.disabled = false;
            const remaining = allDeliveries.filter(d => d.estado !== 'Entregado').length;
            if (remaining === 0) {
                btnDeliver.innerHTML = `<i class="fa-solid fa-gifts"></i> ¡Todas las Entregas Completadas!`;
            } else {
                btnDeliver.innerHTML = `<i class="fa-solid fa-parachute-box"></i> Simular Entrega en Tiempo Real (ACID)`;
            }
        }
    }, 2000);

    let scenario = 'success';

    if (mode === 'force_dog') {
        scenario = 'dog_alarm';
    } else if (targetDelivery.hadDogAlarm === true || targetDelivery.estado === 'Reintento Programado') {
        scenario = 'success';
        cooldownAfterDogAlarm = 3;
    } else if (cooldownAfterDogAlarm > 0) {
        cooldownAfterDogAlarm--;
        scenario = 'success';
        successfulDeliveriesStreak++;
    } else {
        const hasPetObs = targetDelivery.obs.includes('Perro') || targetDelivery.obs.includes('Gato') || targetDelivery.obs.includes('alarma');
        
        if (hasPetObs && Math.random() < 0.35) {
            scenario = 'dog_alarm';
        } else if (successfulDeliveriesStreak >= 5 && Math.random() < 0.50) {
            scenario = 'dog_alarm';
            successfulDeliveriesStreak = 0;
        } else if (Math.random() < 0.14) {
            scenario = 'dog_alarm';
        } else {
            scenario = 'success';
            successfulDeliveriesStreak++;
        }
    }

    appendLog(`----------------------------------------------------------------------------------`, 'text-muted');
    if (scenario === 'success') {
        if (targetDelivery.hadDogAlarm === true) {
            appendLog(`🌙 [REINTENTO REPROGRAMADO - 04:00 AM] Segundo sobrevuelo a ${targetDelivery.ciudad}. Mascota dormida, procediendo a entrega exitosa con COMMIT;...`, 'text-gold');
        } else {
            appendLog(`🚀 [DISPARADOR] Iniciando prueba transaccional: 'Entrega Exitosa (COMMIT)'...`, 'text-gold');
        }
    } else {
        appendLog(`🚨 [DISPARADOR] Iniciando prueba transaccional: 'Contingencia de Mascota (ROLLBACK TO SAVEPOINT)'...`, 'text-red');
    }
    appendLog(`📦 [OBJETIVO] Entrega #${entregaId}: ${targetDelivery.nino} (${targetDelivery.ciudad}) - ${targetDelivery.regalo}`, 'text-silver');

    if (isLiveMode) {
        try {
            const res = await fetch('/api/simulate_delivery', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ entrega_id: entregaId, scenario: scenario })
            });
            const data = await res.json();
            if (data.logs && Array.isArray(data.logs)) {
                animateLogs(data.logs);
                setTimeout(() => {
                    loadKPIs();
                    loadEmergencyQuery(false);
                    if (scenario === 'dog_alarm') {
                        showDogAlarmModal(targetDelivery);
                    }
                }, data.logs.length * 120 + 300);
                return;
            }
        } catch (e) {
            appendLog(`⚠️ Backend local no respondió; ejecutando simulación transaccional en Cloud Engine...`, 'text-gold');
        }
    }

    // Ejecución en Motor Autónomo
    const logs = [];
    logs.push(`[TRANSACCIÓN] SET autocommit = 0; START TRANSACTION;`);
    logs.push(`[BLOQUEO] SELECT id_trineo, cantidad_disponible FROM trineo_carga WHERE id_regalo = ${targetDelivery.id} FOR UPDATE;`);
    logs.push(`[DML] UPDATE trineo_carga SET cantidad_disponible = cantidad_disponible - 1 WHERE id_regalo = ${targetDelivery.id};`);
    logs.push(`[SAVEPOINT] SAVEPOINT regalo_depositado; (Punto seguro establecido antes de entrar por la chimenea)`);

    if (scenario === 'success') {
        logs.push(`[DML] UPDATE entregas_logistica SET estado_paquete = 'Entregado en Chimenea', hora_real_entrega = NOW() WHERE entrega_id = ${entregaId};`);
        logs.push(`[COMMIT] COMMIT; Transacción persistida con éxito en disco físico (Durabilidad ACID garantizada).`);
        
        if (targetDelivery.hadDogAlarm === true) {
            logs.push(`[ÉXITO REINTENTO] ¡El reintento en casa de ${targetDelivery.nino} fue exitoso! Paquete entregado silenciosamente sin despertar a la mascota.`);
        } else {
            logs.push(`[AUDITORÍA] Entrega completada para ${targetDelivery.nino} en ${targetDelivery.ciudad}. Inventario descontado.`);
        }

        targetDelivery.estado = 'Entregado';
        targetDelivery.obs = 'Misión silenciosa exitosa';

    } else {
        logs.push(`[ALARMA] 🚨 ¡CONTINGENCIA CRÍTICA! Sensor de chimenea: Perro guardián despierta y ladra fuertemente en la sala.`);
        logs.push(`[ROLLBACK] ROLLBACK TO SAVEPOINT regalo_depositado; (Reversión atómica: ¡Regalo devuelto intacto al trineo sin pérdida de stock!).`);
        logs.push(`[DML] UPDATE entregas_logistica SET estado_paquete = 'Reintento Programado', observaciones = 'Pospuesto por perro guardián; reprogramar a las 04:00 AM' WHERE entrega_id = ${entregaId};`);
        logs.push(`[COMMIT] COMMIT; (Persistencia auditada del incidente en el registro logístico).`);
        logs.push(`[AUDITORÍA] Consistencia preservada: El paquete no se perdió ni se duplicó.`);

        targetDelivery.hadDogAlarm = true;
        targetDelivery.estado = 'Reintento Programado';
        targetDelivery.obs = 'Mascota activa; reintento fijado a las 04:00 AM';
        cooldownAfterDogAlarm = 3;
        operationalState.incidentes += 1;
    }

    animateLogs(logs);

    setTimeout(() => {
        renderKPIs();
        renderEmergencyTableFromState();
        populateDeliveriesDropdown();

        if (scenario === 'dog_alarm') {
            showDogAlarmModal(targetDelivery);
        } else {
            const restantes = allDeliveries.filter(d => d.estado !== 'Entregado').length;
            if (restantes === 0) {
                appendLog(`----------------------------------------------------------------------------------`, 'text-muted');
                appendLog(`🎅✨ [MISIÓN CUMPLIDA - POLO NORTE] ¡Todos los 28 regalos del mundo han sido entregados con éxito!`, 'text-green');
                appendLog(`🎁🎄 ¡El trineo está vacío, la auditoría transaccional ACID es perfecta y la Nochebuena fue salvada!`, 'text-gold');
                appendLog(`⭐ ¡FELIZ NAVIDAD A TODOS! Ho Ho Ho! 🎅❄️`, 'text-blue');
                appendLog(`----------------------------------------------------------------------------------`, 'text-muted');
            } else {
                const nextPending = allDeliveries.find(d => d.estado !== 'Entregado');
                if (nextPending) {
                    document.getElementById('select-entrega').value = nextPending.id;
                }
            }
        }
    }, logs.length * 120 + 350);
}

function animateLogs(logs) {
    logs.forEach((line, idx) => {
        setTimeout(() => {
            let color = 'text-silver';
            if (line.includes('INICIO') || line.includes('TRANSACCIÓN') || line.includes('BLOQUEO')) color = 'text-blue';
            else if (line.includes('COMMIT') || line.includes('DURABILIDAD') || line.includes('completada') || line.includes('CUMPLIDA') || line.includes('ÉXITO')) color = 'text-green';
            else if (line.includes('ALARMA') || line.includes('ROLLBACK') || line.includes('CONTINGENCIA')) color = 'text-red';
            else if (line.includes('SAVEPOINT') || line.includes('REINTENTO REPROGRAMADO')) color = 'text-gold';
            appendLog(line, color);
        }, idx * 120);
    });
}

function appendLog(message, colorClass = '') {
    const terminal = document.getElementById('terminal-body');
    const line = document.createElement('div');
    line.className = `term-line ${colorClass}`;
    const timestamp = new Date().toLocaleTimeString();
    line.innerHTML = `<span style="color:#4FD1C5;">[${timestamp}]</span> ${message}`;
    terminal.appendChild(line);
    terminal.scrollTop = terminal.scrollHeight;
}

function clearTerminal() {
    const terminal = document.getElementById('terminal-body');
    terminal.innerHTML = '<div class="term-line text-muted">Terminal limpia. Listo para nuevas transacciones.</div>';
}

// 7. MODAL DE ALERTA DE PERRO GUARDIÁN
function showDogAlarmModal(delivery) {
    const modal = document.getElementById('dog-alarm-modal');
    if (!modal) return;

    document.getElementById('dog-modal-target').textContent = `Hogar de ${delivery.nino} en ${delivery.ciudad} (${delivery.pais})`;
    document.getElementById('dog-modal-regalo').textContent = delivery.regalo;
    
    modal.classList.add('active');
}

function closeDogAlarmModal() {
    const modal = document.getElementById('dog-alarm-modal');
    if (!modal) return;
    modal.classList.remove('active');

    const nextPending = allDeliveries.find(d => d.estado !== 'Entregado');
    if (nextPending) {
        document.getElementById('select-entrega').value = nextPending.id;
    }
}

// 8. CONSULTA DE ALERTA DE EMERGENCIA DE SANTA (CON FEEDBACK VISUAL Y AUDITORÍA EN TERMINAL)
async function loadEmergencyQuery(isManualClick = false) {
    const queryBtn = document.getElementById('btn-emergency-query');
    let originalBtnHTML = '';

    if (isManualClick && queryBtn) {
        originalBtnHTML = queryBtn.innerHTML;
        queryBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Ejecutando Consulta SQL...`;
        queryBtn.disabled = true;

        appendLog(`----------------------------------------------------------------------------------`, 'text-muted');
        appendLog(`📡 [CONSULTA EN CALIENTE] Solicitando Top 5 de ciudades prioritarias al motor SQL...`, 'text-blue');
        appendLog(`🔍 [SQL] SELECT n.ciudad, n.pais, COUNT(el.entrega_id) AS pendientes, GROUP_CONCAT(r.nombre_regalo), COALESCE(el.observaciones, 'Ruta Navideña despejada') FROM entregas_logistica el INNER JOIN ninos n ON el.nino_id = n.nino_id INNER JOIN regalos r ON el.regalo_id = r.regalo_id WHERE n.comportamiento = 'Nice' GROUP BY n.ciudad ORDER BY pendientes DESC LIMIT 5;`, 'text-silver');
    }

    if (isLiveMode) {
        try {
            const res = await fetch('/api/emergency');
            const data = await res.json();
            if (data.results && data.results.length > 0) {
                renderEmergencyRows(data.results);
                finishQueryFeedback(isManualClick, queryBtn, originalBtnHTML);
                return;
            }
        } catch (e) {
            // Fallback a estado en memoria
        }
    }

    setTimeout(() => {
        renderEmergencyTableFromState();
        finishQueryFeedback(isManualClick, queryBtn, originalBtnHTML);
    }, isManualClick ? 350 : 50);
}

function finishQueryFeedback(isManualClick, queryBtn, originalBtnHTML) {
    const tableContainer = document.querySelector('.table-container');
    if (tableContainer) {
        tableContainer.classList.remove('table-flash-refresh');
        void tableContainer.offsetWidth; // Trigger reflow
        tableContainer.classList.add('table-flash-refresh');
    }

    if (isManualClick && queryBtn) {
        appendLog(`⚡ [RESULTADO] Consulta procesada en 12ms. Desplegadas las 5 ciudades prioritarias con COALESCE.`, 'text-green');
        queryBtn.innerHTML = `<i class="fa-solid fa-check"></i> ¡Consulta Actualizada con Éxito!`;
        setTimeout(() => {
            queryBtn.innerHTML = originalBtnHTML;
            queryBtn.disabled = false;
        }, 1500);
    }
}

function renderEmergencyTableFromState() {
    const cityMap = {};

    allDeliveries.forEach(d => {
        if (!cityMap[d.ciudad]) {
            cityMap[d.ciudad] = {
                ciudad: d.ciudad,
                pais: d.pais,
                total: 0,
                pendientes: 0,
                entregados: 0,
                incidentes: 0,
                regalos: new Set(),
                observaciones: d.obs
            };
        }
        cityMap[d.ciudad].total += 1;
        cityMap[d.ciudad].regalos.add(d.regalo);

        if (d.estado === 'Entregado') {
            cityMap[d.ciudad].entregados += 1;
        } else {
            cityMap[d.ciudad].pendientes += 1;
            if (d.estado === 'Reintento Programado') {
                cityMap[d.ciudad].incidentes += 1;
                cityMap[d.ciudad].observaciones = 'Mascota canina activa (reintento requerido)';
            }
        }
    });

    const sortedCities = Object.values(cityMap).sort((a, b) => {
        if (b.pendientes !== a.pendientes) return b.pendientes - a.pendientes;
        return a.ciudad.localeCompare(b.ciudad);
    }).slice(0, 5);

    const formattedRows = sortedCities.map(c => {
        return {
            ciudad: c.ciudad,
            pais: c.pais,
            pendientes: c.pendientes,
            entregados: c.entregados,
            total: c.total,
            incidentes: c.incidentes,
            regalos: Array.from(c.regalos).join(', '),
            observaciones: c.pendientes === 0 ? 'Misión Cumplida' : c.observaciones
        };
    });

    renderEmergencyRows(formattedRows);
}

function renderEmergencyRows(rows) {
    const tbody = document.getElementById('emergency-tbody');
    tbody.innerHTML = '';

    rows.forEach((row) => {
        const tr = document.createElement('tr');
        const isComplete = row.pendientes === 0;

        if (isComplete) {
            tr.className = 'row-completed';
        }

        let pendingBadge = '';
        if (isComplete) {
            pendingBadge = `<span class="badge badge-success"><i class="fa-solid fa-circle-check"></i> Todas Entregadas</span>`;
        } else if (row.pendientes === 1) {
            pendingBadge = `<span class="badge badge-warning"><i class="fa-solid fa-hourglass-half"></i> 1 pendiente</span>`;
        } else {
            pendingBadge = `<span class="badge badge-danger">${row.pendientes} pendientes</span>`;
        }

        let obsBadge = '';
        if (isComplete) {
            obsBadge = `<span class="badge badge-success"><i class="fa-solid fa-gift"></i> Misión Cumplida</span>`;
        } else if (row.observaciones.includes('Mascota') || row.observaciones.includes('Perro')) {
            obsBadge = `<span class="badge badge-danger"><i class="fa-solid fa-dog"></i> ${row.observaciones}</span>`;
        } else if (row.observaciones === 'Ruta Navideña despejada') {
            obsBadge = `<span class="badge badge-success"><i class="fa-solid fa-cloud-sun"></i> ${row.observaciones}</span>`;
        } else {
            obsBadge = `<span class="badge badge-warning"><i class="fa-solid fa-triangle-exclamation"></i> ${row.observaciones}</span>`;
        }

        tr.innerHTML = `
            <td class="col-ciudad">
                <strong>${row.ciudad}</strong>
                <span class="mobile-country">${row.pais}</span>
            </td>
            <td class="col-pais">${row.pais}</td>
            <td class="col-pendientes">${pendingBadge}</td>
            <td class="col-regalos">${row.regalos}</td>
            <td class="col-alerta">${obsBadge}</td>
        `;
        tbody.appendChild(tr);
    });
}

// 9. EFECTO DE NIEVE CINEMATOGRÁFICA SUTIL
function initSnowfall() {
    if (document.querySelector('.snow-overlay')) return;

    const container = document.createElement('div');
    container.className = 'snow-overlay';
    container.setAttribute('aria-hidden', 'true');
    document.body.appendChild(container);

    const flakeCount = 42;
    for (let i = 0; i < flakeCount; i++) {
        const flake = document.createElement('div');
        flake.className = 'snowflake-particle';

        const size = (Math.random() * 2.7 + 1.8).toFixed(1);
        flake.style.width = `${size}px`;
        flake.style.height = `${size}px`;
        flake.style.left = `${(Math.random() * 100).toFixed(2)}vw`;
        flake.style.top = `${(Math.random() * -30).toFixed(2)}vh`;

        const fallDuration = (Math.random() * 9 + 9).toFixed(1);
        const swayDuration = (Math.random() * 3 + 3.5).toFixed(1);
        flake.style.animationDuration = `${fallDuration}s, ${swayDuration}s`;

        const delay = (Math.random() * -18).toFixed(1);
        flake.style.animationDelay = `${delay}s, ${(Math.random() * 4).toFixed(1)}s`;
        flake.style.opacity = (Math.random() * 0.45 + 0.25).toFixed(2);

        container.appendChild(flake);
    }
}

// 10. VISOR DE SCRIPTS SQL (MODAL INTERACTIVO)
let currentSqlTab = 'schema';

const SQL_FILENAMES = {
    schema: '01_schema_3fn.sql',
    seed: '02_seed_data.sql',
    queries: '03_queries_santa.sql',
    transactions: '04_realtime_delivery.sql'
};

function openSqlModal(tabKey = 'schema') {
    const modal = document.getElementById('sql-modal');
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    switchSqlTab(tabKey);
}

function closeSqlModal() {
    const modal = document.getElementById('sql-modal');
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// RESALTADOR DE SINTAXIS SQL ELEGANTE
function highlightSql(rawSql) {
    if (!rawSql) return '';
    let safe = rawSql
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    return safe.replace(/(--.*?$)|('(?:''|[^'\r\n])*')|\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DATABASE|DROP|ALTER|ADD|CONSTRAINT|FOREIGN|KEY|PRIMARY|REFERENCES|CHECK|DEFAULT|NOT|NULL|AND|OR|IN|JOIN|LEFT|RIGHT|INNER|ON|GROUP|BY|ORDER|ASC|DESC|LIMIT|OFFSET|START|TRANSACTION|SAVEPOINT|ROLLBACK|TO|COMMIT|AUTOCOMMIT|IF|EXISTS|ENGINE|InnoDB|utf8mb4|COLLATE|INT|BIGINT|VARCHAR|TEXT|DECIMAL|ENUM|DATETIME|TIMESTAMP|FOR)\b|\b(COALESCE|GROUP_CONCAT|COUNT|SUM|AVG|MIN|MAX|NOW|CURRENT_TIMESTAMP|IFNULL)\b/gim,
        function(match, comment, str, kw, fn) {
            if (comment) return `<span class="sql-hl-comment">${comment}</span>`;
            if (str) return `<span class="sql-hl-string">${str}</span>`;
            if (kw) return `<span class="sql-hl-kw">${kw}</span>`;
            if (fn) return `<span class="sql-hl-fn">${fn}</span>`;
            return match;
        }
    );
}

function switchSqlTab(tabKey) {
    currentSqlTab = tabKey;

    document.querySelectorAll('.sql-tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabKey);
    });

    const codeElement = document.getElementById('sql-code-display');
    const badgeElement = document.getElementById('sql-file-badge');

    if (badgeElement && typeof SQL_FILENAMES !== 'undefined') {
        badgeElement.textContent = SQL_FILENAMES[tabKey] || tabKey;
    }

    if (typeof SQL_SCRIPTS !== 'undefined' && SQL_SCRIPTS[tabKey]) {
        codeElement.innerHTML = highlightSql(SQL_SCRIPTS[tabKey]);
    } else {
        codeElement.textContent = '-- Archivo SQL en proceso de lectura...';
    }
}

function copySqlCode() {
    const rawSql = (typeof SQL_SCRIPTS !== 'undefined' && SQL_SCRIPTS[currentSqlTab]) 
        ? SQL_SCRIPTS[currentSqlTab] 
        : (document.getElementById('sql-code-display') ? document.getElementById('sql-code-display').innerText : '');

    if (!rawSql) return;

    navigator.clipboard.writeText(rawSql).then(() => {
        const copyBtn = document.getElementById('btn-copy-sql');
        if (copyBtn) {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> ¡Copiado!';
            copyBtn.classList.add('btn-copied');
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('btn-copied');
            }, 2000);
        }
    }).catch(err => {
        alert('Error al copiar al portapapeles: ' + err);
    });
}

function downloadSqlFile() {
    const filename = (typeof SQL_FILENAMES !== 'undefined' && SQL_FILENAMES[currentSqlTab]) ? SQL_FILENAMES[currentSqlTab] : 'script.sql';
    const content = (typeof SQL_SCRIPTS !== 'undefined' && SQL_SCRIPTS[currentSqlTab]) ? SQL_SCRIPTS[currentSqlTab] : '';

    const blob = new Blob([content], { type: 'text/sql;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}


// =====================================================================================
// FUNCIONES DE INTERACCIÓN MÓVIL (DROPDOWN EXPLORAR OPERACIONES) Y NAVEGACIÓN PRECISA
// =====================================================================================

function toggleOpsDropdown(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    const menu = document.getElementById('ops-dropdown-menu');
    const chevron = document.getElementById('dropdown-chevron');
    if (menu) {
        menu.classList.toggle('show');
        if (chevron) {
            chevron.style.transform = menu.classList.contains('show') ? 'rotate(180deg)' : 'rotate(0deg)';
        }
    }
}

function selectOpsDropdown(eventOrEl, elOrTarget, targetSelectorOptional) {
    let event = null;
    let targetSelector = '';
    
    if (typeof eventOrEl === 'string') {
        targetSelector = eventOrEl;
    } else if (eventOrEl && eventOrEl.preventDefault) {
        event = eventOrEl;
        event.preventDefault();
        event.stopPropagation();
        targetSelector = targetSelectorOptional || elOrTarget;
    } else {
        targetSelector = elOrTarget;
    }

    const menu = document.getElementById('ops-dropdown-menu');
    const chevron = document.getElementById('dropdown-chevron');
    if (menu) menu.classList.remove('show');
    if (chevron) chevron.style.transform = 'rotate(0deg)';

    const targetEl = document.querySelector(targetSelector);
    if (targetEl) {
        const navbar = document.querySelector('.navbar');
        const navH = navbar ? navbar.offsetHeight : 95;
        // Holgura generosa de 55px para que el badge de CENSO & DISPONIBILIDAD quede 100% visible
        const extraOffset = (targetSelector === '#kpis-section') ? 55 : 30;
        const targetPos = targetEl.getBoundingClientRect().top + window.pageYOffset - (navH + extraOffset);
        window.scrollTo({ top: Math.max(0, targetPos), behavior: 'smooth' });

        document.querySelectorAll('.section-blink-highlight').forEach(el => el.classList.remove('section-blink-highlight'));
        setTimeout(() => {
            targetEl.classList.add('section-blink-highlight');
            setTimeout(() => targetEl.classList.remove('section-blink-highlight'), 2200);
        }, 450);
    }
}

function scrollToKpis(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const targetEl = document.getElementById('kpis-section');
    if (targetEl) {
        const navbar = document.querySelector('.navbar');
        const navH = navbar ? navbar.offsetHeight : 95;
        const targetPos = targetEl.getBoundingClientRect().top + window.pageYOffset - (navH + 55);
        window.scrollTo({ top: Math.max(0, targetPos), behavior: 'smooth' });
        document.querySelectorAll('.section-blink-highlight').forEach(el => el.classList.remove('section-blink-highlight'));
        setTimeout(() => {
            targetEl.classList.add('section-blink-highlight');
            setTimeout(() => targetEl.classList.remove('section-blink-highlight'), 2200);
        }, 450);
    }
}

function selectMobileLink(el) {
    document.querySelectorAll('.mobile-nav-btn').forEach(btn => btn.classList.remove('active'));
    if (el) el.classList.add('active');
    const menu = document.getElementById('ops-dropdown-menu');
    if (menu) menu.classList.remove('show');
}

// Cerrar dropdown móvil al hacer clic fuera
document.addEventListener('click', (e) => {
    const dropdown = document.querySelector('.mobile-dropdown');
    const menu = document.getElementById('ops-dropdown-menu');
    const chevron = document.getElementById('dropdown-chevron');
    if (menu && dropdown && !dropdown.contains(e.target)) {
        menu.classList.remove('show');
        if (chevron) chevron.style.transform = 'rotate(0deg)';
    }
});

// MODAL EN PANTALLA COMPLETA PARA ALERTA DE EMERGENCIA
function openTableModal() {
    const modal = document.getElementById('table-modal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
    }
}

function closeTableModal() {
    const modal = document.getElementById('table-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function closeTableModalOnBackdrop(e) {
    if (e.target && e.target.id === 'table-modal') {
        closeTableModal();
    }
}

function renderExpandedTable() {
    const mainTbody = document.getElementById('emergency-tbody');
    const expandedTbody = document.getElementById('expanded-emergency-tbody');
    if (mainTbody && expandedTbody) {
        expandedTbody.innerHTML = mainTbody.innerHTML;
    }
}


function selectNavHome(el) {
    document.querySelectorAll('.nav-link-btn').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');
    const menu = document.getElementById('ops-dropdown-menu');
    if (menu) menu.classList.remove('show');
}
