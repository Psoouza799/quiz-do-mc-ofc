// Estado da aplicação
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

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se é admin
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser || currentUser.toLowerCase() !== 'admin') {
        alert('Acesso negado. Apenas administradores podem visualizar resultados.');
        window.location.href = 'index.html';
        return;
    }
    
    // Carregar dados
    loadResults();
    
    // Event listeners
    searchInput.addEventListener('input', handleSearch);
    sortSelect.addEventListener('change', handleSort);
    exportBtn.addEventListener('click', exportToCSV);
    clearBtn.addEventListener('click', showClearConfirmation);
    backBtn.addEventListener('click', goBack);
    closeDetailBtn.addEventListener('click', closeDetailModal);
    cancelBtn.addEventListener('click', closeConfirmModal);
    confirmActionBtn.addEventListener('click', executeConfirmAction);
    
    // Renderizar dados
    updateStatistics();
    renderResults();
});

// Carregar resultados do localStorage
function loadResults() {
    const savedResults = localStorage.getItem('quizResults');
    allResults = savedResults ? JSON.parse(savedResults) : [];
    filteredResults = [...allResults];
}

// Atualizar estatísticas
function updateStatistics() {
    if (allResults.length === 0) {
        totalParticipants.textContent = '0';
        averageScore.textContent = '0%';
        bestScore.textContent = '0%';
        lastAttempt.textContent = '-';
        return;
    }
    
    // Total de participantes
    totalParticipants.textContent = allResults.length;
    
    // Média geral
    const totalPercentage = allResults.reduce((sum, result) => sum + result.percentage, 0);
    const average = Math.round(totalPercentage / allResults.length);
    averageScore.textContent = `${average}%`;
    
    // Melhor pontuação
    const best = Math.max(...allResults.map(result => result.percentage));
    bestScore.textContent = `${best}%`;
    
    // Última tentativa
    const sortedByDate = [...allResults].sort((a, b) => new Date(b.date) - new Date(a.date));
    if (sortedByDate.length > 0) {
        const lastDate = new Date(sortedByDate[0].date);
        lastAttempt.textContent = formatRelativeTime(lastDate);
    }
}

// Formatar tempo relativo
function formatRelativeTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Agora mesmo';
    if (diffMins < 60) return `${diffMins}min atrás`;
    if (diffHours < 24) return `${diffHours}h atrás`;
    if (diffDays < 7) return `${diffDays}d atrás`;
    
    return date.toLocaleDateString('pt-BR');
}

// Renderizar resultados
function renderResults() {
    if (filteredResults.length === 0) {
        resultsTableBody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    resultsTableBody.innerHTML = filteredResults.map((result, index) => `
        <tr>
            <td>
                <div class="user-cell">
                    <div class="user-avatar">
                        ${result.user.charAt(0).toUpperCase()}
                    </div>
                    <div class="user-name">${result.user}</div>
                </div>
            </td>
            <td class="score-cell">${result.score}/${result.total}</td>
            <td class="percentage-cell ${getPercentageClass(result.percentage)}">
                ${result.percentage}%
            </td>
            <td class="time-cell">${result.time}</td>
            <td class="date-cell">${formatDateTime(result.date)}</td>
            <td class="actions-cell">
                <button class="btn-view" onclick="showResultDetail(${allResults.indexOf(result)})">
                    <i class="fas fa-eye"></i>
                    Ver
                </button>
            </td>
        </tr>
    `).join('');
}

// Obter classe CSS baseada na porcentagem
function getPercentageClass(percentage) {
    if (percentage >= 80) return 'percentage-excellent';
    if (percentage >= 60) return 'percentage-good';
    return 'percentage-poor';
}

// Formatar data e hora
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Buscar resultados
function handleSearch(e) {
    currentSearch = e.target.value.toLowerCase();
    applyFilters();
}

// Ordenar resultados
function handleSort(e) {
    currentSort = e.target.value;
    applyFilters();
}

// Aplicar filtros e ordenação
function applyFilters() {
    // Filtrar por busca
    filteredResults = allResults.filter(result => 
        result.user.toLowerCase().includes(currentSearch)
    );
    
    // Ordenar
    switch (currentSort) {
        case 'date-desc':
            filteredResults.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'date-asc':
            filteredResults.sort((a, b) => new Date(a.date) - new Date(b.date));
            break;
        case 'score-desc':
            filteredResults.sort((a, b) => b.percentage - a.percentage);
            break;
        case 'score-asc':
            filteredResults.sort((a, b) => a.percentage - b.percentage);
            break;
        case 'name-asc':
            filteredResults.sort((a, b) => a.user.localeCompare(b.user));
            break;
        case 'name-desc':
            filteredResults.sort((a, b) => b.user.localeCompare(a.user));
            break;
    }
    
    renderResults();
}

// Mostrar detalhes do resultado
function showResultDetail(resultIndex) {
    const result = allResults[resultIndex];
    if (!result) return;
    
    // Carregar perguntas (customizadas ou originais)
    const savedQuestions = localStorage.getItem('customQuestions');
    const questions = savedQuestions ? JSON.parse(savedQuestions) : getOriginalQuestions();
    
    const detailHTML = `
        <div class="detail-section">
            <h4>
                <i class="fas fa-user"></i>
                Informações do Participante
            </h4>
            <div class="detail-grid">
                <div class="detail-item">
                    <div class="detail-label">Nome</div>
                    <div class="detail-value">${result.user}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Pontuação</div>
                    <div class="detail-value">${result.score}/${result.total}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Percentual</div>
                    <div class="detail-value ${getPercentageClass(result.percentage)}">${result.percentage}%</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Tempo Total</div>
                    <div class="detail-value">${result.time}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Data/Hora</div>
                    <div class="detail-value">${formatDateTime(result.date)}</div>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h4>
                <i class="fas fa-clipboard-list"></i>
                Respostas Detalhadas
            </h4>
            <div class="answers-list">
                ${questions.map((question, index) => {
                    const userAnswer = result.answers[index];
                    const isCorrect = userAnswer === question.correct;
                    
                    return `
                        <div class="answer-item ${isCorrect ? 'correct' : 'incorrect'}">
                            <div class="answer-question">
                                ${index + 1}. ${question.text}
                            </div>
                            <div class="answer-response">
                                <strong>Resposta:</strong> ${question.options[userAnswer] || 'Não respondida'}<br>
                                <strong>Correta:</strong> ${question.options[question.correct]}<br>
                                <strong>Status:</strong> ${isCorrect ? '✅ Correta' : '❌ Incorreta'}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
    
    modalBody.innerHTML = detailHTML;
    detailModal.style.display = 'flex';
}

// Fechar modal de detalhes
function closeDetailModal() {
    detailModal.style.display = 'none';
}

// Exportar para CSV
function exportToCSV() {
    if (allResults.length === 0) {
        showNotification('Não há dados para exportar', 'warning');
        return;
    }
    
    const headers = ['Nome', 'Pontuação', 'Total', 'Percentual', 'Tempo', 'Data/Hora'];
    const csvContent = [
        headers.join(','),
        ...allResults.map(result => [
            `"${result.user}"`,
            result.score,
            result.total,
            `${result.percentage}%`,
            `"${result.time}"`,
            `"${result.date}"`
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `quiz-resultados-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Dados exportados com sucesso!', 'success');
}

// Mostrar confirmação de limpeza
function showClearConfirmation() {
    if (allResults.length === 0) {
        showNotification('Não há dados para limpar', 'info');
        return;
    }
    
    pendingAction = clearAllResults;
    confirmTitle.textContent = 'Limpar Todos os Dados';
    confirmMessage.textContent = `Tem certeza que deseja remover todos os ${allResults.length} resultados? Esta ação não pode ser desfeita.`;
    confirmModal.style.display = 'flex';
}

// Limpar todos os resultados
function clearAllResults() {
    localStorage.removeItem('quizResults');
    allResults = [];
    filteredResults = [];
    updateStatistics();
    renderResults();
    showNotification('Todos os dados foram removidos', 'success');
}

// Fechar modal de confirmação
function closeConfirmModal() {
    confirmModal.style.display = 'none';
    pendingAction = null;
}

// Executar ação confirmada
function executeConfirmAction() {
    if (pendingAction) {
        pendingAction();
        pendingAction = null;
    }
    closeConfirmModal();
}

// Voltar ao início
function goBack() {
    window.location.href = 'index.html';
}

// Obter perguntas originais
function getOriginalQuestions() {
    return [
        {
            id: 'q1',
            text: 'Quais sanduíches foram descontinuados do cardápio do McDonald\'s?',
            options: [
                'Big Mac e Quarter Pounder',
                'McCrispy Chicken Melt&Bacon e McCrispy Chicken Elite',
                'McChicken e Filet-O-Fish',
                'McNuggets e McFlurry'
            ],
            correct: 1
        },
        {
            id: 'q2',
            text: 'Qual molho exclusivo foi descontinuado junto com os sanduíches McCrispy Chicken?',
            options: [
                'Molho Barbecue',
                'Molho Tártaro',
                'Molho HoneyFire',
                'Molho Mostarda e Mel'
            ],
            correct: 2
        },
        {
            id: 'q3',
            text: 'Qual o objetivo do Calendário de Recebimento anual e etiquetas de bolinhas?',
            options: [
                'Decorar o restaurante',
                'Garantir a identificação correta dos produtos e rotação PEPS',
                'Marcar datas de promoções',
                'Controlar horários de funcionários'
            ],
            correct: 1
        },
        {
            id: 'q4',
            text: 'Qual marca de bacon congelado os restaurantes começaram a receber, substituindo a Perdigão?',
            options: [
                'Seara',
                'Sadia',
                'Aurora',
                'BRF'
            ],
            correct: 1
        },
        {
            id: 'q5',
            text: 'Quais os tamanhos das fatias de bacon que podem ser encontradas em uma mesma embalagem?',
            options: [
                '5cm e 15cm',
                '10cm e 20cm',
                '8cm e 16cm',
                '12cm e 24cm'
            ],
            correct: 1
        },
        {
            id: 'q6',
            text: 'Qual a novidade no processo de envio do McFlurry para McDelivery?',
            options: [
                'Todos devem ser enviados gelados',
                'Todos devem ser enviados selados',
                'Todos devem ser enviados em embalagem especial',
                'Todos devem ser enviados com colher separada'
            ],
            correct: 1
        },
        {
            id: 'q7',
            text: 'Qual o primeiro passo para aplicar o material de "O POTENCIAL EM NOSSO McDELIVERY"?',
            options: [
                'Treinar os entregadores',
                'Reunir equipe Gerencial',
                'Atualizar o sistema',
                'Comprar novos equipamentos'
            ],
            correct: 1
        },
        {
            id: 'q8',
            text: 'Quais os principais KPIs afetados pela implementação do material McDelivery?',
            options: [
                'Vendas, Lucro e Satisfação',
                'Imprecisão, McExperiência e Vendas',
                'Tempo, Qualidade e Preço',
                'Eficiência, Produtividade e Resultado'
            ],
            correct: 1
        },
        {
            id: 'q9',
            text: 'Qual processo está relacionado ao "Layout Dlv"?',
            options: [
                'Organização do estoque',
                'Posicionamento Reposicionamento Tablet e Função',
                'Limpeza do restaurante',
                'Treinamento de funcionários'
            ],
            correct: 1
        },
        {
            id: 'q10',
            text: 'Qual processo de treinamento está relacionado ao McFlurry?',
            options: [
                'Procedimento de limpeza de equipamentos',
                'Reforço do procedimento operacional de bebidas',
                'Treinamento de atendimento ao cliente',
                'Processo de controle de qualidade'
            ],
            correct: 1
        }
    ];
}

// Sistema de notificações
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 15px 20px;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        z-index: 1001;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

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

// Atalhos de teclado
document.addEventListener('keydown', function(e) {
    // Escape para fechar modais
    if (e.key === 'Escape') {
        if (detailModal.style.display === 'flex') {
            closeDetailModal();
        } else if (confirmModal.style.display === 'flex') {
            closeConfirmModal();
        }
    }
    
    // Ctrl+E para exportar
    if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        exportToCSV();
    }
    
    // Ctrl+F para focar na busca
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        searchInput.focus();
    }
});

// Atualizar dados automaticamente a cada 30 segundos
setInterval(() => {
    const currentLength = allResults.length;
    loadResults();
    
    if (allResults.length !== currentLength) {
        updateStatistics();
        applyFilters();
    }
}, 30000);

