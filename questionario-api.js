// Configuração da API
const API_BASE_URL = window.location.origin + '/api/quiz';

let currentQuestionIndex = 0;
let userAnswers = [];
let startTime = null;
let endTime = null;
let quizUser = null;
let questions = [];

// Elementos DOM
const questionContainer = document.getElementById('questionContainer');
const questionNumber = document.getElementById('questionNumber');
const questionText = document.getElementById('questionText');
const optionsContainer = document.getElementById('optionsContainer');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const currentUserSpan = document.getElementById('currentUser');
const logoutBtn = document.getElementById('logoutBtn');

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

// Buscar perguntas da API
async function loadQuestions() {
    try {
        const response = await apiRequest('/questions');
        if (response.success && response.questions.length > 0) {
            questions = response.questions.map(q => ({
                id: q.id,
                text: q.question,
                options: q.options,
                correct: q.correct_answer
            }));
        } else {
            // Fallback para perguntas padrão se não houver na API
            questions = getDefaultQuestions();
        }
    } catch (error) {
        console.error('Erro ao carregar perguntas:', error);
        // Usar perguntas padrão em caso de erro
        questions = getDefaultQuestions();
    }
}

// Perguntas padrão (fallback)
function getDefaultQuestions() {
    return [
        {
            id: 'q1',
            text: 'Qual é o slogan atual do McDonald\'s?',
            options: [
                'I\'m Lovin\' It',
                'We Love to See You Smile',
                'You Deserve a Break Today',
                'Have You Had Your Break Today?'
            ],
            correct: 0
        },
        {
            id: 'q2',
            text: 'Em que ano foi fundado o McDonald\'s?',
            options: [
                '1940',
                '1955',
                '1960',
                '1948'
            ],
            correct: 1
        },
        {
            id: 'q3',
            text: 'Qual é o hambúrguer mais famoso do McDonald\'s?',
            options: [
                'Quarter Pounder',
                'Big Mac',
                'McChicken',
                'Cheeseburger'
            ],
            correct: 1
        },
        {
            id: 'q4',
            text: 'Quem são os fundadores do McDonald\'s?',
            options: [
                'Ray Kroc',
                'Irmãos McDonald',
                'Colonel Sanders',
                'Dave Thomas'
            ],
            correct: 1
        },
        {
            id: 'q5',
            text: 'Qual é a bebida mais vendida no McDonald\'s?',
            options: [
                'Milk Shake',
                'Suco',
                'Coca-Cola',
                'Café'
            ],
            correct: 2
        }
    ];
}

// Salvar resposta na API
async function saveUserResponse(username, responses, score) {
    try {
        await apiRequest('/responses', {
            method: 'POST',
            body: JSON.stringify({
                username: username,
                responses: responses,
                score: score
            })
        });
    } catch (error) {
        console.error('Erro ao salvar resposta:', error);
        // Fallback para localStorage se a API falhar
        const quizData = {
            username: username,
            responses: responses,
            score: score,
            completedAt: new Date().toISOString()
        };
        
        let allResponses = JSON.parse(localStorage.getItem('quizResponses') || '[]');
        const existingIndex = allResponses.findIndex(r => r.username === username);
        
        if (existingIndex >= 0) {
            allResponses[existingIndex] = quizData;
        } else {
            allResponses.push(quizData);
        }
        
        localStorage.setItem('quizResponses', JSON.stringify(allResponses));
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', async function() {
    // Verificar se há usuário logado
    quizUser = sessionStorage.getItem('currentUser');
    if (!quizUser) {
        window.location.href = 'index.html';
        return;
    }
    
    currentUserSpan.textContent = quizUser;
    
    // Carregar perguntas
    await loadQuestions();
    
    // Inicializar quiz
    initializeQuiz();
    
    // Event listeners
    prevBtn.addEventListener('click', previousQuestion);
    nextBtn.addEventListener('click', nextQuestion);
    submitBtn.addEventListener('click', submitQuiz);
    logoutBtn.addEventListener('click', logout);
});

// Inicializar quiz
function initializeQuiz() {
    startTime = new Date();
    userAnswers = new Array(questions.length).fill(null);
    currentQuestionIndex = 0;
    
    showQuestion();
    updateProgress();
    updateNavigationButtons();
}

// Mostrar pergunta atual
function showQuestion() {
    const question = questions[currentQuestionIndex];
    
    questionNumber.textContent = currentQuestionIndex + 1;
    questionText.textContent = question.text;
    
    // Limpar opções anteriores
    optionsContainer.innerHTML = '';
    
    // Criar opções
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        optionDiv.innerHTML = `
            <input type="radio" id="option${index}" name="question" value="${index}">
            <label for="option${index}">${option}</label>
        `;
        
        // Marcar se já foi respondida
        if (userAnswers[currentQuestionIndex] === index) {
            optionDiv.querySelector('input').checked = true;
        }
        
        // Event listener para salvar resposta
        optionDiv.querySelector('input').addEventListener('change', function() {
            if (this.checked) {
                userAnswers[currentQuestionIndex] = parseInt(this.value);
                updateNavigationButtons();
            }
        });
        
        optionsContainer.appendChild(optionDiv);
    });
}

// Atualizar barra de progresso
function updateProgress() {
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    progressBar.style.width = `${progress}%`;
    progressText.textContent = `${currentQuestionIndex + 1} de ${questions.length}`;
}

// Atualizar botões de navegação
function updateNavigationButtons() {
    prevBtn.disabled = currentQuestionIndex === 0;
    nextBtn.disabled = currentQuestionIndex === questions.length - 1;
    
    // Mostrar botão de envio na última pergunta
    if (currentQuestionIndex === questions.length - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'inline-flex';
    } else {
        nextBtn.style.display = 'inline-flex';
        submitBtn.style.display = 'none';
    }
    
    // Habilitar próximo/envio apenas se a pergunta atual foi respondida
    const isAnswered = userAnswers[currentQuestionIndex] !== null;
    nextBtn.disabled = nextBtn.disabled || !isAnswered;
    submitBtn.disabled = !isAnswered || userAnswers.includes(null);
}

// Pergunta anterior
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showQuestion();
        updateProgress();
        updateNavigationButtons();
    }
}

// Próxima pergunta
function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1 && userAnswers[currentQuestionIndex] !== null) {
        currentQuestionIndex++;
        showQuestion();
        updateProgress();
        updateNavigationButtons();
    }
}

// Enviar quiz
async function submitQuiz() {
    if (userAnswers.includes(null)) {
        showNotification('Por favor, responda todas as perguntas antes de enviar', 'warning');
        return;
    }
    
    endTime = new Date();
    
    // Calcular pontuação
    let score = 0;
    userAnswers.forEach((answer, index) => {
        if (answer === questions[index].correct) {
            score++;
        }
    });
    
    // Preparar dados para salvar
    const quizData = {
        answers: userAnswers,
        score: score,
        totalQuestions: questions.length,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration: Math.round((endTime - startTime) / 1000) // em segundos
    };
    
    try {
        // Salvar na API
        await saveUserResponse(quizUser, quizData, score);
        
        // Salvar no sessionStorage para a página de resultados
        sessionStorage.setItem('quizResult', JSON.stringify(quizData));
        
        showNotification('Quiz enviado com sucesso!', 'success');
        
        // Redirecionar para resultados após um breve delay
        setTimeout(() => {
            window.location.href = 'resultados.html';
        }, 1500);
        
    } catch (error) {
        console.error('Erro ao enviar quiz:', error);
        showNotification('Erro ao enviar quiz. Tente novamente.', 'error');
    }
}

// Logout
function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'index.html';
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

// Adicionar suporte a teclas de atalho
document.addEventListener('keydown', function(e) {
    // Setas para navegar
    if (e.key === 'ArrowLeft' && !prevBtn.disabled) {
        previousQuestion();
    } else if (e.key === 'ArrowRight' && !nextBtn.disabled) {
        nextQuestion();
    }
    
    // Enter para enviar (se na última pergunta)
    if (e.key === 'Enter' && currentQuestionIndex === questions.length - 1 && !submitBtn.disabled) {
        submitQuiz();
    }
    
    // Números 1-4 para selecionar opções
    if (e.key >= '1' && e.key <= '4') {
        const optionIndex = parseInt(e.key) - 1;
        const option = document.getElementById(`option${optionIndex}`);
        if (option) {
            option.checked = true;
            userAnswers[currentQuestionIndex] = optionIndex;
            updateNavigationButtons();
        }
    }
});

// Prevenir saída acidental
window.addEventListener('beforeunload', function(e) {
    if (userAnswers.some(answer => answer !== null)) {
        e.preventDefault();
        e.returnValue = '';
    }
});

