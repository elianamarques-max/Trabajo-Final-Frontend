/* ============================================
   CONFIGURACIÓN
   ============================================ */

const TOTAL_MODULES = 9;
const IDENTITY_API_URL = 'https://identitytoolkit.googleapis.com/v1/accounts';
const BACKEND_API_URL = 'https://trabajo-final-marques-armas-backend-506160926608.europe-west1.run.app/api';
let currentUser = null;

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
   AUTENTICACIÓN CON IDENTITY PLATFORM
   ============================================ */

window.switchAuthTab = function(tab) {
    document.querySelectorAll('.auth-tab').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[onclick="switchAuthTab('${tab}')"]`).classList.add('active');
    document.getElementById('loginForm')?.classList.remove('active');
    document.getElementById('registerForm')?.classList.remove('active');
    if (tab === 'login') {
        document.getElementById('loginForm')?.classList.add('active');
    } else if (tab === 'register') {
        document.getElementById('registerForm')?.classList.add('active');
    }
};

window.handleRegister = async function(event) {
    event.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value;
    const errorMsg = document.getElementById('registerErrorMessage');
    const successMsg = document.getElementById('registerSuccessMessage');
    
    if (password !== passwordConfirm) {
        errorMsg.textContent = '❌ Las contraseñas no coinciden';
        errorMsg.style.display = 'block';
        successMsg.style.display = 'none';
        return;
    }
    
    try {
        const response = await fetch(`${IDENTITY_API_URL}:signUp?key=${window.GOOGLE_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: email,
                password: password,
                returnSecureToken: true
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error?.message || 'Error al registrar');
        }
        
        localStorage.setItem('authToken', data.idToken);
        localStorage.setItem('userId', data.localId);
        localStorage.setItem('userName', name);
        
        successMsg.textContent = '✅ Cuenta creada exitosamente. Puedes iniciar sesión ahora.';
        successMsg.style.display = 'block';
        errorMsg.style.display = 'none';
        document.getElementById('registerForm').reset();
        
        setTimeout(() => window.switchAuthTab('login'), 2000);
        
    } catch (error) {
        console.error('Error:', error);
        errorMsg.textContent = '❌ ' + (error.message || 'Error al crear la cuenta');
        errorMsg.style.display = 'block';
        successMsg.style.display = 'none';
    }
};

window.handleLogin = async function(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorMsg = document.getElementById('loginErrorMessage');
    
    try {
        const response = await fetch(`${IDENTITY_API_URL}:signInWithPassword?key=${window.GOOGLE_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: email,
                password: password,
                returnSecureToken: true
            })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error?.message || 'Credenciales inválidas');
        }
        
        localStorage.setItem('authToken', data.idToken);
        localStorage.setItem('userId', data.localId);
        console.log('✓ Usuario autenticado:', email);
        window.location.href = 'index.html';
        
    } catch (error) {
        console.error('Error:', error);
        errorMsg.textContent = '❌ ' + (error.message || 'Error al iniciar sesión');
        errorMsg.style.display = 'block';
        document.getElementById('loginPassword').value = '';
    }
};

function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    const isLoginPage = window.location.pathname.includes('login.html');
    const isIndexPage = window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/Trabajo Final/');
    
    if (!token && isIndexPage) {
        window.location.href = 'login.html';
    } else if (token && isLoginPage) {
        window.location.href = 'index.html';
    }
}

window.handleLogout = function() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        window.location.href = 'login.html';
    }
};

/* ============================================
   NAVEGACIÓN ENTRE VISTAS
   ============================================ */

window.showModulesView = function() {
    const modulesView = document.getElementById('modulesView');
    const moduleDetailView = document.getElementById('moduleDetailView');
    if (modulesView && moduleDetailView) {
        modulesView.style.display = 'block';
        moduleDetailView.style.display = 'none';
    }
};

window.showModuleDetail = function(moduleName) {
    const module = modulesData[moduleName];
    if (!module) return;
    
    document.getElementById('moduleTitle').textContent = module.title;
    document.getElementById('moduleDescription').textContent = module.description;
    document.getElementById('videoIframe').src = `https://www.youtube.com/embed/${module.videoId}`;
    
    const modulesView = document.getElementById('modulesView');
    const moduleDetailView = document.getElementById('moduleDetailView');
    if (modulesView && moduleDetailView) {
        modulesView.style.display = 'none';
        moduleDetailView.style.display = 'block';
    }
    window.scrollTo(0, 0);
};

/* ============================================
   PROGRESO CON LOCALSTORAGE
   ============================================ */

function loadSavedProgress() {
    const progressData = JSON.parse(localStorage.getItem('moduleProgress') || '{}');
    Object.keys(progressData).forEach(moduleName => {
        const checkbox = document.querySelector(`input[data-module="${moduleName}"]`);
        if (checkbox) checkbox.checked = true;
    });
    updateProgress();
}

window.updateProgress = function() {
    const checkboxes = document.querySelectorAll('.module-checkbox:checked');
    const completedCount = checkboxes.length;
    const progressPercentage = Math.round((completedCount / TOTAL_MODULES) * 100);
    
    const progressBar = document.getElementById('progressBar');
    const progressPercentageElement = document.getElementById('progressPercentage');
    
    if (progressBar) progressBar.style.width = progressPercentage + '%';
    if (progressPercentageElement) progressPercentageElement.textContent = progressPercentage + '%';
    
    const progressData = {};
    checkboxes.forEach(checkbox => {
        progressData[checkbox.getAttribute('data-module')] = true;
    });
    localStorage.setItem('moduleProgress', JSON.stringify(progressData));
    
    if (progressPercentage === 100) {
        const msg = document.createElement('div');
        msg.style.cssText = 'position:fixed;top:20px;right:20px;background:#4CAF50;color:white;padding:20px 30px;border-radius:8px;z-index:1000;box-shadow:0 4px 12px rgba(0,0,0,0.2)';
        msg.textContent = '🎉 ¡Felicidades! ¡Completaste todos los módulos!';
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), 4000);
    }
};

/* ============================================
   INICIALIZACIÓN
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    loadSavedProgress();
    
    const moduleCards = document.querySelectorAll('.module-card');
    moduleCards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (e.target.type !== 'checkbox' && !e.target.classList.contains('checkmark')) {
                window.showModuleDetail(this.getAttribute('data-module'));
            }
        });
    });
    
    console.log('✅ Página cargada correctamente.');
});