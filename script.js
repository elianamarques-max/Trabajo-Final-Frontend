/* ============================================
   CONSTANTES Y CONFIGURACIÓN
   ============================================ */

const TOTAL_MODULES = 9;
const PROGRESS_PER_MODULE = Math.round(100 / TOTAL_MODULES);
const API_BASE_URL = 'http://localhost:5001/api'; // URL del backend (puerto 5001)

/* ============================================
   DATOS DE LOS MÓDULOS
   ============================================ */

const modulesData = {
    ecommerce: {
        title: 'Ecommerce & CRM',
        description: 'Aprende cómo funcionan las plataformas de venta online y sistemas de gestión de relaciones con clientes (CRM). Domina las mejores prácticas para mejorar ventas e interacción con clientes.',
        videoId: 'dQw4w9WgXcQ'
    },
    marketing: {
        title: 'Marketing Digital',
        description: 'Estrategias digitales efectivas: SEO, SEM, email marketing y más. Aprende a planificar y ejecutar campañas que generen resultados reales.',
        videoId: 'dQw4w9WgXcQ'
    },
    softskills: {
        title: 'Soft Skills',
        description: 'Desarrolla habilidades blandas esenciales: comunicación, liderazgo, trabajo en equipo y resolución de problemas. Indispensables en cualquier entorno profesional.',
        videoId: 'dQw4w9WgXcQ'
    },
    design: {
        title: 'Experience Design',
        description: 'Crea experiencias de usuario memorables. Aprende UX/UI design, prototipado y las mejores prácticas de diseño digital.',
        videoId: 'dQw4w9WgXcQ'
    },
    analytics: {
        title: 'Analítica Avanzada',
        description: 'Domina el análisis de datos: Google Analytics, Business Intelligence, data visualization. Toma decisiones basadas en datos.',
        videoId: 'dQw4w9WgXcQ'
    },
    genai: {
        title: 'GenAI',
        description: 'Inteligencia Artificial Generativa: ChatGPT, prompting, aplicaciones prácticas. El futuro es ahora, ¡aprende a usarlo!',
        videoId: 'dQw4w9WgXcQ'
    },
    advertising: {
        title: 'Digital Advertising',
        description: 'Publicidad digital en Google Ads, Facebook/Instagram Ads, LinkedIn. Crea campañas que conviertan visitantes en clientes.',
        videoId: 'dQw4w9WgXcQ'
    },
    channels: {
        title: 'Canales Digitales',
        description: 'Estrategia omnicanal: email, redes sociales, web. Integra todos tus canales para una experiencia de cliente coherente.',
        videoId: 'dQw4w9WgXcQ'
    },
    growth: {
        title: 'Growth Hacking',
        description: 'Estrategias de crecimiento acelerado: viral marketing, product-market fit, optimización de funnel de ventas.',
        videoId: 'dQw4w9WgXcQ'
    }
};

/* ============================================
   FUNCIONES DE AUTENTICACIÓN (LOGIN)
   ============================================ */

/**
 * Maneja el envío del formulario de login
 */
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                contrasena: password
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Guardar token y usuario en localStorage
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.usuario));
            localStorage.setItem('moduleProgress', JSON.stringify({})); // Resetear progreso local
            
            // Redirigir a index.html
            window.location.href = 'index.html';
        } else {
            // Mostrar error
            errorMessage.textContent = '❌ ' + (data.mensaje || 'Error al iniciar sesión');
            errorMessage.style.display = 'block';
            document.getElementById('password').value = '';
        }
    } catch (error) {
        console.error('Error en login:', error);
        errorMessage.textContent = '❌ Error de conexión con el servidor';
        errorMessage.style.display = 'block';
    }
}

/**
 * Verifica si el usuario está autenticado
 */
async function checkAuthentication() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    // Si estamos en la página de index.html y no hay token, redirigir a login
    if (window.location.pathname.includes('index.html')) {
        if (!token) {
            window.location.href = 'login.html';
            return;
        }
        
        // Verificar que el token sea válido con el backend
        try {
            const response = await fetch(`${API_BASE_URL}/verificar-token`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (!response.ok) {
                // Token inválido o expirado
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = 'login.html';
            }
        } catch (error) {
            console.warn('No se pudo verificar token con el servidor:', error);
            // Permitir continuar con token local en caso de problemas de conexión
        }
    }
}

/**
 * Cierra la sesión del usuario
 */
function handleLogout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }
}

/* ============================================
   FUNCIONES DE NAVEGACIÓN ENTRE VISTAS
   ============================================ */

/**
 * Muestra la vista de módulos (grid de tarjetas)
 */
function showModulesView() {
    const modulesView = document.getElementById('modulesView');
    const moduleDetailView = document.getElementById('moduleDetailView');
    
    if (modulesView && moduleDetailView) {
        modulesView.style.display = 'block';
        moduleDetailView.style.display = 'none';
    }
}

/**
 * Muestra la vista de detalle del módulo con el video
 */
function showModuleDetail(moduleName) {
    const module = modulesData[moduleName];
    
    if (!module) return;
    
    document.getElementById('moduleTitle').textContent = module.title;
    document.getElementById('moduleDescription').textContent = module.description;
    
    const videoUrl = `https://www.youtube.com/embed/${module.videoId}`;
    document.getElementById('videoIframe').src = videoUrl;
    
    const modulesView = document.getElementById('modulesView');
    const moduleDetailView = document.getElementById('moduleDetailView');
    
    if (modulesView && moduleDetailView) {
        modulesView.style.display = 'none';
        moduleDetailView.style.display = 'block';
    }
    
    window.scrollTo(0, 0);
}

/**
 * Guarda el progreso del usuario en el backend
 */
async function guardarProgresoEnBackend(progressData) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        return; // No hay autenticación
    }
    
    const payloadProgress = {};
    Object.keys(progressData).forEach(moduleName => {
        payloadProgress[moduleName] = {
            completado: true,
            porcentaje: 100
        };
    });
    
    try {
        const response = await fetch(`${API_BASE_URL}/progreso/guardar-todo`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                progreso: payloadProgress
            })
        });
        
        if (!response.ok) {
            console.warn('Error al guardar progreso en backend');
        }
    } catch (error) {
        console.warn('Error de conexión al guardar progreso:', error);
    }
}

/* ============================================
   FUNCIONES DE PROGRESO Y LOCALSTORAGE
   ============================================ */

/**
 * Obtiene el progreso guardado en localStorage
 */
function getProgressFromStorage() {
    const progressData = localStorage.getItem('moduleProgress');
    return progressData ? JSON.parse(progressData) : {};
}

/**
 * Guarda el progreso en localStorage
 */
function saveProgressToStorage(progressData) {
    localStorage.setItem('moduleProgress', JSON.stringify(progressData));
}

/**
 * Carga el progreso guardado y actualiza los checkboxes
 */
async function loadSavedProgress() {
    const token = localStorage.getItem('token');
    
    let progressData = {};
    
    // Si hay token, intentar cargar del backend
    if (token) {
        try {
            const response = await fetch(`${API_BASE_URL}/progreso`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                progressData = data.progreso;
                console.log('✓ Progreso cargado desde el servidor');
            }
        } catch (error) {
            console.warn('No se pudo cargar progreso del servidor:', error);
            // Intentar cargar del localStorage como fallback
            progressData = getProgressFromStorage();
        }
    } else {
        // Sin token, cargar del localStorage
        progressData = getProgressFromStorage();
    }
    
    Object.keys(progressData).forEach(moduleName => {
        const checkbox = document.querySelector(`input[data-module="${moduleName}"]`);
        if (checkbox && (progressData[moduleName] === true || progressData[moduleName].completado)) {
            checkbox.checked = true;
        }
    });
    
    updateProgress();
}

/**
 * Actualiza la barra de progreso
 */
async function updateProgress() {
    const checkboxes = document.querySelectorAll('.module-checkbox:checked');
    const completedCount = checkboxes.length;
    const progressPercentage = Math.round((completedCount / TOTAL_MODULES) * 100);
    
    // Actualizar barra visual
    const progressBar = document.getElementById('progressBar');
    const progressPercentageElement = document.getElementById('progressPercentage');
    
    if (progressBar) {
        progressBar.style.width = progressPercentage + '%';
    }
    
    if (progressPercentageElement) {
        progressPercentageElement.textContent = progressPercentage + '%';
    }
    
    // Guardar progreso localmente
    const progressData = {};
    checkboxes.forEach(checkbox => {
        progressData[checkbox.getAttribute('data-module')] = true;
    });
    saveProgressToStorage(progressData);
    
    // Guardar en backend si hay token
    const token = localStorage.getItem('token');
    if (token) {
        try {
            await guardarProgresoEnBackend(progressData);
        } catch (error) {
            console.warn('No se pudo guardar progreso en backend:', error);
        }
    }
    
    // Mensaje de celebración si llegó al 100%
    if (progressPercentage === 100) {
        showCelebration();
    }
}

/**
 * Muestra un mensaje de celebración cuando se completan todos los módulos
 */
function showCelebration() {
    // Crear un toast/notificación temporal
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #4CAF50;
        color: white;
        padding: 20px 30px;
        border-radius: 8px;
        font-weight: bold;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        animation: slideIn 0.3s ease;
    `;
    message.textContent = '🎉 ¡Felicidades! ¡Completaste todos los módulos!';
    document.body.appendChild(message);
    
    // Eliminar el mensaje después de 4 segundos
    setTimeout(() => {
        message.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => message.remove(), 300);
    }, 4000);
}

/* ============================================
   FUNCIONES AUXILIARES
   ============================================ */

/**
 * Actualiza el módulo con el video de YouTube
 */
function updateModuleVideo(moduleName, newVideoId) {
    if (modulesData[moduleName]) {
        modulesData[moduleName].videoId = newVideoId;
        console.log(`Video actualizado para: ${moduleName}`);
    }
}

/**
 * Agrega un nuevo módulo
 */
function addNewModule(key, data) {
    modulesData[key] = data;
    console.log(`Nuevo módulo agregado: ${data.title}`);
}

/* ============================================
   ANIMACIONES CSS DINÁMICAS
   ============================================ */

// Agregar estilos para las animaciones de notificación
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

/* ============================================
   INICIALIZACIÓN AL CARGAR LA PÁGINA
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticación
    checkAuthentication();
    
    // Cargar progreso guardado
    loadSavedProgress();
    
    // Agregar eventos a las tarjetas de módulos
    const moduleCards = document.querySelectorAll('.module-card');
    moduleCards.forEach(card => {
        card.addEventListener('click', function(e) {
            // No ejecutar si se hace clic en el checkbox
            if (e.target.type !== 'checkbox' && !e.target.classList.contains('checkmark')) {
                const moduleName = this.getAttribute('data-module');
                showModuleDetail(moduleName);
            }
        });
    });
    
    console.log('✅ Página cargada correctamente.');
    console.log('📊 Progreso de módulos: ' + (getProgressFromStorage().length || 0) + ' completados');
});
