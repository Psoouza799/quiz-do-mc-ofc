// Estado da aplicação
let questions = [];
let questionIdCounter = 1;

// Perguntas originais (baseadas nos PDFs)
const originalQuestions = [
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

// Elementos DOM
const questionsContainer = document.getElementById('questionsContainer');
const questionCount = document.getElementById('questionCount');
const addQuestionBtn = document.getElementById('addQuestionBtn');
const resetBtn = document.getElementById('resetBtn');
const saveBtn = document.getElementById('saveBtn');
const backBtn = document.getElementById('backBtn');
const successModal = document.getElementById('successModal');
const confirmModal = document.getElementById('confirmModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const confirmBtn = document.getElementById('confirmBtn');
const confirmTitle = document.getElementById('confirmTitle');
const confirmMessage = document.getElementById('confirmMessage');

// Variáveis para confirmação
let pendingAction = null;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Verificar se é admin
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser || currentUser.toLowerCase() !== 'admin') {
        alert('Acesso negado. Apenas administradores podem editar perguntas.');
        window.location.href = 'index.html';
        return;
    }
    
    // Carregar perguntas
    loadQuestions();
    
    // Event listeners
    addQuestionBtn.addEventListener('click', addNewQuestion);
    resetBtn.addEventListener('click', showResetConfirmation);
    saveBtn.addEventListener('click', saveQuestions);
    backBtn.addEventListener('click', goBack);
    closeModalBtn.addEventListener('click', closeSuccessModal);
    cancelBtn.addEventListener('click', closeConfirmModal);
    confirmBtn.addEventListener('click', executeConfirmAction);
    
    // Renderizar perguntas
    renderQuestions();
});

// Carregar perguntas do localStorage ou usar originais
function loadQuestions() {
    const savedQuestions = localStorage.getItem('customQuestions');
    if (savedQuestions) {
        questions = JSON.parse(savedQuestions);
    } else {
        questions = JSON.parse(JSON.stringify(originalQuestions));
    }
    
    // Atualizar contador de IDs
    questionIdCounter = questions.length + 1;
}

// Renderizar todas as perguntas
function renderQuestions() {
    questionsContainer.innerHTML = '';
    
    questions.forEach((question, index) => {
        const questionCard = createQuestionCard(question, index);
        questionsContainer.appendChild(questionCard);
    });
    
    updateQuestionCount();
}

// Criar card de pergunta
function createQuestionCard(question, index) {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.innerHTML = `
        <div class="question-header">
            <div class="question-number">Pergunta ${index + 1}</div>
            <div class="question-actions">
                <button class="btn-remove" onclick="showRemoveConfirmation(${index})">
                    <i class="fas fa-trash"></i>
                    Remover
                </button>
            </div>
        </div>
        
        <div class="form-group">
            <label class="form-label">Texto da Pergunta</label>
            <textarea class="form-input form-textarea" 
                      placeholder="Digite o texto da pergunta..."
                      onchange="updateQuestionText(${index}, this.value)">${question.text}</textarea>
        </div>
        
        <div class="form-group">
            <label class="form-label">Opções de Resposta</label>
            <div class="options-container">
                ${question.options.map((option, optionIndex) => `
                    <div class="option-group ${question.correct === optionIndex ? 'correct' : ''}">
                        <div class="option-checkbox-container">
                            <label class="option-checkbox">
                                <input type="checkbox" 
                                       ${question.correct === optionIndex ? 'checked' : ''}
                                       onchange="updateCorrectAnswer(${index}, ${optionIndex}, this.checked)">
                                <span class="checkmark">
                                    <i class="fas fa-check"></i>
                                </span>
                            </label>
                            <span class="correct-label">Correta</span>
                        </div>
                        <input type="text" 
                               class="form-input option-input" 
                               placeholder="Digite a opção de resposta..."
                               value="${option}"
                               onchange="updateOptionText(${index}, ${optionIndex}, this.value)">
                        <button class="btn-remove-option" onclick="removeOption(${index}, ${optionIndex})">
                            <i class="fas fa-times"></i>
                            Remover
                        </button>
                    </div>
                `).join('')}
                
                ${question.options.length < 6 ? `
                    <button class="btn-success" onclick="addOption(${index})" style="margin-top: 10px;">
                        <i class="fas fa-plus"></i>
                        Adicionar Opção
                    </button>
                ` : ''}
            </div>
        </div>
    `;
    
    return card;
}

// Atualizar texto da pergunta
function updateQuestionText(questionIndex, newText) {
    questions[questionIndex].text = newText;
}

// Atualizar texto da opção
function updateOptionText(questionIndex, optionIndex, newText) {
    questions[questionIndex].options[optionIndex] = newText;
}

// Atualizar resposta correta
function updateCorrectAnswer(questionIndex, optionIndex, isChecked) {
    if (isChecked) {
        // Desmarcar outras opções
        const otherCheckboxes = document.querySelectorAll(`input[onchange*="updateCorrectAnswer(${questionIndex}"]`);
        otherCheckboxes.forEach((checkbox, index) => {
            if (index !== optionIndex) {
                checkbox.checked = false;
            }
        });
        
        questions[questionIndex].correct = optionIndex;
    } else {
        // Se desmarcou a única opção correta, não permitir
        const checkbox = event.target;
        checkbox.checked = true;
        showNotification('Pelo menos uma opção deve estar marcada como correta', 'warning');
        return;
    }
    
    // Atualizar visual das opções
    renderQuestions();
}

// Adicionar nova opção
function addOption(questionIndex) {
    if (questions[questionIndex].options.length >= 6) {
        showNotification('Máximo de 6 opções por pergunta', 'warning');
        return;
    }
    
    questions[questionIndex].options.push('');
    renderQuestions();
}

// Remover opção
function removeOption(questionIndex, optionIndex) {
    if (questions[questionIndex].options.length <= 2) {
        showNotification('Mínimo de 2 opções por pergunta', 'warning');
        return;
    }
    
    // Se a opção removida era a correta, definir a primeira como correta
    if (questions[questionIndex].correct === optionIndex) {
        questions[questionIndex].correct = 0;
    } else if (questions[questionIndex].correct > optionIndex) {
        questions[questionIndex].correct--;
    }
    
    questions[questionIndex].options.splice(optionIndex, 1);
    renderQuestions();
}

// Adicionar nova pergunta
function addNewQuestion() {
    const newQuestion = {
        id: `q${questionIdCounter++}`,
        text: '',
        options: ['', ''],
        correct: 0
    };
    
    questions.push(newQuestion);
    renderQuestions();
    
    // Scroll para a nova pergunta
    setTimeout(() => {
        const lastCard = questionsContainer.lastElementChild;
        if (lastCard) {
            lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 100);
}

// Mostrar confirmação de remoção
function showRemoveConfirmation(questionIndex) {
    if (questions.length <= 1) {
        showNotification('Deve haver pelo menos uma pergunta no quiz', 'warning');
        return;
    }
    
    pendingAction = () => removeQuestion(questionIndex);
    confirmTitle.textContent = 'Remover Pergunta';
    confirmMessage.textContent = `Tem certeza que deseja remover a pergunta ${questionIndex + 1}? Esta ação não pode ser desfeita.`;
    confirmModal.style.display = 'flex';
}

// Remover pergunta
function removeQuestion(questionIndex) {
    questions.splice(questionIndex, 1);
    renderQuestions();
    showNotification('Pergunta removida com sucesso', 'success');
}

// Mostrar confirmação de reset
function showResetConfirmation() {
    pendingAction = resetToOriginal;
    confirmTitle.textContent = 'Restaurar Perguntas Originais';
    confirmMessage.textContent = 'Tem certeza que deseja restaurar as perguntas originais? Todas as alterações serão perdidas.';
    confirmModal.style.display = 'flex';
}

// Restaurar perguntas originais
function resetToOriginal() {
    questions = JSON.parse(JSON.stringify(originalQuestions));
    questionIdCounter = questions.length + 1;
    renderQuestions();
    showNotification('Perguntas restauradas para o padrão original', 'info');
}

// Salvar perguntas
function saveQuestions() {
    // Validar perguntas
    const validation = validateQuestions();
    if (!validation.valid) {
        showNotification(validation.message, 'error');
        return;
    }
    
    // Salvar no localStorage
    localStorage.setItem('customQuestions', JSON.stringify(questions));
    
    // Mostrar modal de sucesso
    successModal.style.display = 'flex';
}

// Validar perguntas
function validateQuestions() {
    if (questions.length === 0) {
        return { valid: false, message: 'Deve haver pelo menos uma pergunta' };
    }
    
    for (let i = 0; i < questions.length; i++) {
        const question = questions[i];
        
        // Verificar texto da pergunta
        if (!question.text.trim()) {
            return { valid: false, message: `Pergunta ${i + 1}: Texto da pergunta não pode estar vazio` };
        }
        
        // Verificar opções
        if (question.options.length < 2) {
            return { valid: false, message: `Pergunta ${i + 1}: Deve haver pelo menos 2 opções` };
        }
        
        // Verificar se todas as opções têm texto
        for (let j = 0; j < question.options.length; j++) {
            if (!question.options[j].trim()) {
                return { valid: false, message: `Pergunta ${i + 1}, Opção ${j + 1}: Texto da opção não pode estar vazio` };
            }
        }
        
        // Verificar resposta correta
        if (question.correct < 0 || question.correct >= question.options.length) {
            return { valid: false, message: `Pergunta ${i + 1}: Resposta correta inválida` };
        }
    }
    
    return { valid: true };
}

// Atualizar contador de perguntas
function updateQuestionCount() {
    questionCount.textContent = questions.length;
}

// Voltar ao início
function goBack() {
    window.location.href = 'index.html';
}

// Fechar modal de sucesso
function closeSuccessModal() {
    successModal.style.display = 'none';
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
    // Ctrl+S para salvar
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        saveQuestions();
    }
    
    // Ctrl+N para nova pergunta
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        addNewQuestion();
    }
    
    // Escape para fechar modais
    if (e.key === 'Escape') {
        if (successModal.style.display === 'flex') {
            closeSuccessModal();
        } else if (confirmModal.style.display === 'flex') {
            closeConfirmModal();
        }
    }
});

// Auto-save (salvar automaticamente a cada 30 segundos)
setInterval(() => {
    const validation = validateQuestions();
    if (validation.valid) {
        localStorage.setItem('customQuestions', JSON.stringify(questions));
    }
}, 30000);

