// Configuração da API
const API_BASE_URL = window.location.origin + '/api/quiz';

let allResults = [];
let filteredResults = [];
let currentSort = 'date-desc';
let currentSearch = '';

// Elementos DOM
const totalParticipants = document.getElementById('totalParticipants');
const averageScore = document.getElementById('averageScore');
const bestScore = document.getElementById('bestScore');
const lastAttempt = document.getElementById('lastAttempt');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const exportBtn = document.getElementById('exportBtn');
const clearBtn = document.getElementById('clearBtn');
const backBtn = document.getElementById('backBtn');
const resultsTableBody = document.getElementById('resultsTableBody');
const emptyState = document.getElementById('emptyState');
const detailModal = document.getElementById('detailModal');
const confirmModal = document.getElementById('confirmModal');
const closeDetailBtn = document.getElementById('closeDetailBtn');
const cancelBtn = document.getElementById('cancelBtn');
const confirmActionBtn = document.getElementById('confirmActionBtn');
const confirmTitle = document.getElementById('confirmTitle');
const confirmMessage = document.getElementById('confirmMessage');
const modalBody = document.getElementById('modalBody');

// Variáveis para confirmação
let pendingAction = null;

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

// Carregar resultados da API
async function loadResultsFromAPI() {
    try {
        const response = await apiRequest('/responses');
        if (response.success) {
            return response.responses.map(r => ({
                username: r.username,
                score: r.score || 0,
                totalQuestions: r.responses?.totalQuestions || 5,
                completedAt: r.completed_at,
                answers: r.responses?.answers || [],
                duration: r.responses?.duration || 0,
                startTime: r.responses?.startTime,
                endTime: r.responses?.endTime
            }));
        }
        return [];
    } catch (error) {
        console.error('Erro ao carregar resultados da API:', error);
        return [];
    }
}

// Carregar resultados do localStorage (fallback)
function loadResultsFromLocalStorage() {
    try {
        const data = localStorage.getItem('quizResponses');
        if (data) {
            return JSON.parse(data);
        }
        return [];
    } catch (error) {
        console.error('Erro ao carregar do localStorage:', error);
        return [];
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', async function() {
    // Verificar se é admin
    const currentUser = sessionStorage.getItem('currentUser');
    if (!currentUser || currentUser.toLowerCase() !== 'admin') {
        alert('Acesso negado. Apenas administradores podem visualizar resultados.');
        window.location.href = 'index.html';
        return;
    }
    
    // Carregar dados
    await loadResults();
    
    // Event listeners
    searchInput.addEventListener('input', handleSearch);
    sortSelect.addEventListener('change', handleSort);
    exportBtn.addEventListener('click', exportToCSV);
    clearBtn.addEventListener('click', showClearConfirmation);
    backBtn.addEventListener('click', goBack);
    closeDetailBtn.addEventListener('click', closeDetailModal);
    
    // Event listeners para modais
    cancelBtn.addEventListener('click', closeConfirmModal);
    confirmActionBtn.addEventListener('click', executeConfirmedAction);
    
    // Fechar modal clicando fora
    detailModal.addEventListener('click', function(e) {
        if (e.target === detailModal) {
            closeDetailModal();
        }
    });
    
    confirmModal.addEventListener('click', function(e) {
        if (e.target === confirmModal) {
            closeConfirmModal();
        }
    });
});

// Carregar resultados
async function loadResults() {
    try {
        showNotification('Carregando resultados...', 'info');
        
        // Tentar carregar da API primeiro
        let apiResults = await loadResultsFromAPI();
        
        // Se não houver resultados na API, tentar localStorage
        if (apiResults.length === 0) {
            const localResults = loadResultsFromLocalStorage();
            allResults = localResults;
        } else {
            allResults = apiResults;
        }
        
        filteredResults = [...allResults];
        updateStatistics();
        renderResults();
        
        if (allResults.length > 0) {
            showNotification('Resultados carregados com sucesso!', 'success');
        }
        
    } catch (error) {
        console.error('Erro ao carregar resultados:', error);
        showNotification('Erro ao carregar resultados', 'error');
    }
}

// Atualizar estatísticas
function updateStatistics() {
    if (allResults.length === 0) {
        totalParticipants.textContent = '0';
        averageScore.textContent = '0%';
        bestScore.textContent = '0%';
        lastAttempt.textContent = 'Nenhum';
        return;
    }
    
    // Total de participantes
    totalParticipants.textContent = allResults.length;
    
    // Pontuação média
    const avgScore = allResults.reduce((sum, result) => {
        const percentage = (result.score / (result.totalQuestions || 5)) * 100;
        return sum + percentage;
    }, 0) / allResults.length;
    averageScore.textContent = `${avgScore.toFixed(1)}%`;
    
    // Melhor pontuação
    const bestPercentage = Math.max(...allResults.map(result => 
        (result.score / (result.totalQuestions || 5)) * 100
    ));
    bestScore.textContent = `${bestPercentage.toFixed(1)}%`;
    
    // Última tentativa
    const sortedByDate = [...allResults].sort((a, b) => 
        new Date(b.completedAt) - new Date(a.completedAt)
    );
    const lastResult = sortedByDate[0];
    lastAttempt.textContent = formatDate(lastResult.completedAt);
}

// Renderizar resultados
function renderResults() {
    if (filteredResults.length === 0) {
        resultsTableBody.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    resultsTableBody.style.display = 'table-row-group';
    emptyState.style.display = 'none';
    
    resultsTableBody.innerHTML = '';
    
    filteredResults.forEach((result, index) => {
        const row = document.createElement('tr');
        row.className = 'result-row';
        
        const percentage = ((result.score || 0) / (result.totalQuestions || 5)) * 100;
        const statusClass = percentage >= 70 ? 'approved' : 'failed';
        const statusText = percentage >= 70 ? 'Aprovado' : 'Reprovado';
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td class="username-cell">
                <div class="user-info">
                    <div class="user-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <span>${result.username}</span>
                </div>
            </td>
            <td class="score-cell">
                <div class="score-info">
                    <span class="score-number">${result.score || 0}/${result.totalQuestions || 5}</span>
                    <span class="score-percentage">${percentage.toFixed(1)}%</span>
                </div>
            </td>
            <td>
                <span class="status-badge ${statusClass}">
                    <i class="fas fa-${percentage >= 70 ? 'check' : 'times'}"></i>
                    ${statusText}
                </span>
            </td>
            <td class="date-cell">${formatDate(result.completedAt)}</td>
            <td class="duration-cell">${formatDuration(result.duration || 0)}</td>
            <td class="actions-cell">
                <button class="btn-action btn-view" onclick="showResultDetail('${result.username}')">
                    <i class="fas fa-eye"></i>
                    Ver Detalhes
                </button>
            </td>
        `;
        
        resultsTableBody.appendChild(row);
    });
}

// Mostrar detalhes do resultado
function showResultDetail(username) {
    const result = allResults.find(r => r.username === username);
    if (!result) return;
    
    const percentage = ((result.score || 0) / (result.totalQuestions || 5)) * 100;
    const statusClass = percentage >= 70 ? 'approved' : 'failed';
    const statusText = percentage >= 70 ? 'Aprovado' : 'Reprovado';
    
    modalBody.innerHTML = `
        <div class="result-detail">
            <div class="detail-header">
                <div class="user-info-large">
                    <div class="user-avatar-large">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="user-details">
                        <h3>${result.username}</h3>
                        <span class="status-badge ${statusClass}">
                            <i class="fas fa-${percentage >= 70 ? 'check' : 'times'}"></i>
                            ${statusText}
                        </span>
                    </div>
                </div>
                
                <div class="score-summary">
                    <div class="score-circle ${statusClass}">
                        <span class="score-number">${result.score || 0}</span>
                        <span class="score-total">/${result.totalQuestions || 5}</span>
                    </div>
                    <div class="score-percentage">${percentage.toFixed(1)}%</div>
                </div>
            </div>
            
            <div class="detail-stats">
                <div class="stat-item">
                    <i class="fas fa-calendar"></i>
                    <span>Data: ${formatDate(result.completedAt)}</span>
                </div>
                <div class="stat-item">
                    <i class="fas fa-clock"></i>
                    <span>Duração: ${formatDuration(result.duration || 0)}</span>
                </div>
                <div class="stat-item">
                    <i class="fas fa-play"></i>
                    <span>Início: ${result.startTime ? formatTime(result.startTime) : 'N/A'}</span>
                </div>
                <div class="stat-item">
                    <i class="fas fa-stop"></i>
                    <span>Fim: ${result.endTime ? formatTime(result.endTime) : 'N/A'}</span>
                </div>
            </div>
            
            <div class="answers-section">
                <h4><i class="fas fa-list"></i> Respostas Detalhadas</h4>
                <div class="answers-list">
                    ${generateAnswersHTML(result.answers || [])}
                </div>
            </div>
        </div>
    `;
    
    detailModal.style.display = 'flex';
}

// Gerar HTML das respostas
function generateAnswersHTML(answers) {
    if (!answers || answers.length === 0) {
        return '<p class="no-answers">Nenhuma resposta registrada</p>';
    }
    
    // Perguntas padrão (você pode buscar da API se necessário)
    const defaultQuestions = [
        {
            text: 'Qual é o slogan atual do McDonald\'s?',
            options: ['I\'m Lovin\' It', 'We Love to See You Smile', 'You Deserve a Break Today', 'Have You Had Your Break Today?'],
            correct: 0
        },
        {
            text: 'Em que ano foi fundado o McDonald\'s?',
            options: ['1940', '1955', '1960', '1948'],
            correct: 1
        },
        {
            text: 'Qual é o hambúrguer mais famoso do McDonald\'s?',
            options: ['Quarter Pounder', 'Big Mac', 'McChicken', 'Cheeseburger'],
            correct: 1
        },
        {
            text: 'Quem são os fundadores do McDonald\'s?',
            options: ['Ray Kroc', 'Irmãos McDonald', 'Colonel Sanders', 'Dave Thomas'],
            correct: 1
        },
        {
            text: 'Qual é a bebida mais vendida no McDonald\'s?',
            options: ['Milk Shake', 'Suco', 'Coca-Cola', 'Café'],
            correct: 2
        }
    ];
    
    return answers.map((answer, index) => {
        const question = defaultQuestions[index];
        if (!question) return '';
        
        const isCorrect = answer === question.correct;
        const userAnswer = question.options[answer] || 'Não respondida';
        const correctAnswer = question.options[question.correct];
        
        return `
            <div class="answer-item ${isCorrect ? 'correct' : 'incorrect'}">
                <div class="question-text">
                    <span class="question-number">${index + 1}.</span>
                    ${question.text}
                </div>
                <div class="answer-details">
                    <div class="user-answer">
                        <i class="fas fa-${isCorrect ? 'check' : 'times'}"></i>
                        <span>Sua resposta: ${userAnswer}</span>
                    </div>
                    ${!isCorrect ? `
                        <div class="correct-answer">
                            <i class="fas fa-lightbulb"></i>
                            <span>Resposta correta: ${correctAnswer}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Buscar resultados
function handleSearch() {
    currentSearch = searchInput.value.toLowerCase().trim();
    applyFilters();
}

// Ordenar resultados
function handleSort() {
    currentSort = sortSelect.value;
    applyFilters();
}

// Aplicar filtros
function applyFilters() {
    // Filtrar por busca
    filteredResults = allResults.filter(result => 
        result.username.toLowerCase().includes(currentSearch)
    );
    
    // Ordenar
    switch (currentSort) {
        case 'name-asc':
            filteredResults.sort((a, b) => a.username.localeCompare(b.username));
            break;
        case 'name-desc':
            filteredResults.sort((a, b) => b.username.localeCompare(a.username));
            break;
        case 'score-asc':
            filteredResults.sort((a, b) => (a.score || 0) - (b.score || 0));
            break;
        case 'score-desc':
            filteredResults.sort((a, b) => (b.score || 0) - (a.score || 0));
            break;
        case 'date-asc':
            filteredResults.sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));
            break;
        case 'date-desc':
        default:
            filteredResults.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
            break;
    }
    
    renderResults();
}

// Exportar para CSV
function exportToCSV() {
    if (allResults.length === 0) {
        showNotification('Nenhum resultado para exportar', 'warning');
        return;
    }
    
    const headers = ['Nome', 'Pontuação', 'Total', 'Porcentagem', 'Status', 'Data', 'Duração'];
    const csvContent = [
        headers.join(','),
        ...allResults.map(result => {
            const percentage = ((result.score || 0) / (result.totalQuestions || 5)) * 100;
            const status = percentage >= 70 ? 'Aprovado' : 'Reprovado';
            
            return [
                `"${result.username}"`,
                result.score || 0,
                result.totalQuestions || 5,
                `${percentage.toFixed(1)}%`,
                status,
                `"${formatDate(result.completedAt)}"`,
                `"${formatDuration(result.duration || 0)}"`
            ].join(',');
        })
    ].join('\\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `quiz-resultados-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Resultados exportados com sucesso!', 'success');
}

// Mostrar confirmação de limpeza
function showClearConfirmation() {
    if (allResults.length === 0) {
        showNotification('Nenhum resultado para limpar', 'warning');
        return;
    }
    
    confirmTitle.textContent = 'Confirmar Limpeza';
    confirmMessage.textContent = `Tem certeza que deseja limpar todos os ${allResults.length} resultados? Esta ação não pode ser desfeita.`;
    pendingAction = 'clear';
    confirmModal.style.display = 'flex';
}

// Executar ação confirmada
function executeConfirmedAction() {
    if (pendingAction === 'clear') {
        clearAllResults();
    }
    closeConfirmModal();
}

// Limpar todos os resultados
function clearAllResults() {
    // Limpar localStorage
    localStorage.removeItem('quizResponses');
    
    // Limpar arrays
    allResults = [];
    filteredResults = [];
    
    // Atualizar interface
    updateStatistics();
    renderResults();
    
    showNotification('Todos os resultados foram limpos', 'success');
}

// Fechar modal de detalhes
function closeDetailModal() {
    detailModal.style.display = 'none';
}

// Fechar modal de confirmação
function closeConfirmModal() {
    confirmModal.style.display = 'none';
    pendingAction = null;
}

// Voltar para dashboard
function goBack() {
    window.location.href = 'index.html';
}

// Funções utilitárias
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatTime(timeString) {
    if (!timeString) return 'N/A';
    
    const date = new Date(timeString);
    return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function formatDuration(seconds) {
    if (!seconds || seconds === 0) return 'N/A';
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    if (minutes > 0) {
        return `${minutes}m ${remainingSeconds}s`;
    } else {
        return `${remainingSeconds}s`;
    }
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

