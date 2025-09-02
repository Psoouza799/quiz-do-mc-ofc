// Configuração da API
const API_BASE_URL = window.location.origin + '/api/quiz';

let currentUser = null;

// Elementos DOM
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const currentUserSpan = document.getElementById('currentUser');
const logoutBtn = document.getElementById('logoutBtn');
const startQuizBtn = document.getElementById('startQuizBtn');
const editQuestionsBtn = document.getElementById('editQuestionsBtn');
const viewResultsBtn = document.getElementById('viewResultsBtn');
const editQuestionsCard = document.getElementById('editQuestionsCard');
const viewResultsCard = document.getElementById('viewResultsCard');

// Funções da API
async function apiRequest(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Erro na requisição');
        }
        
        return data;
    } catch (error) {
        console.error('Erro na API:', error);
        throw error;
    }
}

// Salvar resposta do usuário
async function saveUserResponse(username, responses, score = null) {
    return await apiRequest('/responses', {
        method: 'POST',
        body: JSON.stringify({
            username: username,
            responses: responses,
            score: score
        })
    });
}

// Buscar todas as respostas
async function getAllResponses() {
    return await apiRequest('/responses');
}

// Buscar resposta de um usuário específico
async function getUserResponse(username) {
    try {
        return await apiRequest(`/responses/${username}`);
    } catch (error) {
        if (error.message.includes('404')) {
            return { success: false, error: 'Resposta não encontrada' };
        }
        throw error;
    }
}

// Buscar perguntas
async function getQuestions() {
    return await apiRequest('/questions');
}

// Inicializar perguntas padrão
async function initDefaultQuestions() {
    return await apiRequest('/init-questions', {
        method: 'POST'
    });
}

// Inicialização
document.addEventListener('DOMContentLoaded', async function() {
    // Inicializar perguntas padrão se necessário
    try {
        await initDefaultQuestions();
    } catch (error) {
        console.error('Erro ao inicializar perguntas:', error);
    }
    
    // Verificar se há usuário logado (mantém no sessionStorage para sessão atual)
    const savedUser = sessionStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = savedUser;
        showDashboard();
    }
    
    // Event listeners
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    startQuizBtn.addEventListener('click', startQuiz);
    editQuestionsBtn.addEventListener('click', editQuestions);
    viewResultsBtn.addEventListener('click', viewResults);
});

// Função de login
function handleLogin(e) {
    e.preventDefault();
    
    const usernameInput = document.getElementById('username');
    const username = usernameInput.value;
    
    // Validar entrada
    const validation = validateUsername(username);
    if (!validation.valid) {
        showNotification(validation.message, 'error');
        usernameInput.focus();
        return;
    }
    
    // Salvar usuário na sessão atual
    currentUser = validation.username;
    sessionStorage.setItem('currentUser', currentUser);
    
    // Mostrar dashboard
    showDashboard();
    
    showNotification(`Bem-vindo, ${currentUser}!`, 'success');
}

// Função de logout
function handleLogout() {
    currentUser = null;
    sessionStorage.removeItem('currentUser');
    showLogin();
    showNotification('Logout realizado com sucesso', 'info');
}

// Mostrar tela de login
function showLogin() {
    loginSection.style.display = 'block';
    dashboardSection.style.display = 'none';
    document.getElementById('username').value = '';
    document.getElementById('username').focus();
}

// Mostrar dashboard
function showDashboard() {
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    currentUserSpan.textContent = currentUser;
    
    // Mostrar opções de admin se for admin
    if (currentUser.toLowerCase() === 'admin') {
        editQuestionsCard.style.display = 'block';
        viewResultsCard.style.display = 'block';
    } else {
        editQuestionsCard.style.display = 'none';
        viewResultsCard.style.display = 'none';
    }
}

// Iniciar quiz
function startQuiz() {
    window.location.href = 'questionario.html';
}

// Editar perguntas
function editQuestions() {
    window.location.href = 'editar-perguntas.html';
}

// Ver resultados
function viewResults() {
    window.location.href = 'resultados.html';
}

// Função para mostrar notificações
function showNotification(message, type = 'info') {
    // Remover notificação existente
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Criar nova notificação
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Adicionar estilos da notificação
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 15px 20px;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
        backdrop-filter: blur(10px);
    `;
    
    // Adicionar ao DOM
    document.body.appendChild(notification);
    
    // Remover automaticamente após 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Função auxiliar para ícones de notificação
function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Função auxiliar para cores de notificação
function getNotificationColor(type) {
    const colors = {
        success: 'linear-gradient(135deg, #48bb78, #38a169)',
        error: 'linear-gradient(135deg, #e53e3e, #c53030)',
        warning: 'linear-gradient(135deg, #ed8936, #dd6b20)',
        info: 'linear-gradient(135deg, #4299e1, #3182ce)'
    };
    return colors[type] || colors.info;
}

// Adicionar estilos de animação para notificações
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 5px;
        border-radius: 50%;
        transition: background-color 0.3s ease;
    }
    
    .notification-close:hover {
        background: rgba(255,255,255,0.2);
    }
`;
document.head.appendChild(notificationStyles);

// Função para validar entrada do usuário
function validateUsername(username) {
    // Remover espaços extras
    username = username.trim();
    
    // Verificar se não está vazio
    if (!username) {
        return { valid: false, message: 'Nome não pode estar vazio' };
    }
    
    // Verificar comprimento mínimo
    if (username.length < 2) {
        return { valid: false, message: 'Nome deve ter pelo menos 2 caracteres' };
    }
    
    // Verificar comprimento máximo
    if (username.length > 50) {
        return { valid: false, message: 'Nome deve ter no máximo 50 caracteres' };
    }
    
    return { valid: true, username: username };
}

// Melhorar a função de login com validação
function handleLogin(e) {
    e.preventDefault();
    
    const usernameInput = document.getElementById('username');
    const username = usernameInput.value;
    
    // Validar entrada
    const validation = validateUsername(username);
    if (!validation.valid) {
        showNotification(validation.message, 'error');
        usernameInput.focus();
        return;
    }
    
    // Salvar usuário
    currentUser = validation.username;
    sessionStorage.setItem('currentUser', currentUser);
    
    // Mostrar dashboard
    showDashboard();
    
    showNotification(`Bem-vindo, ${currentUser}!`, 'success');
}

// Adicionar suporte a teclas de atalho
document.addEventListener('keydown', function(e) {
    // Enter no campo de username
    if (e.key === 'Enter' && document.activeElement.id === 'username') {
        handleLogin(e);
    }
    
    // Escape para logout (se logado)
    if (e.key === 'Escape' && currentUser) {
        handleLogout();
    }
});

// Função para limpar dados do localStorage (útil para desenvolvimento)
function clearAllData() {
    if (confirm('Tem certeza que deseja limpar todos os dados salvos?')) {
        sessionStorage.clear();
        showNotification('Todos os dados foram limpos', 'info');
        location.reload();
    }
}

// Adicionar função de debug (apenas em desenvolvimento)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.clearAllData = clearAllData;
    console.log('Modo de desenvolvimento ativo. Use clearAllData() para limpar dados.');
}

