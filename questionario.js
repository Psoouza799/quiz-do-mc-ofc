// Estado do quiz
let currentQuestionIndex = 0;
let userAnswers = [];
let startTime = null;
let endTime = null;
let quizUser = null;

// Perguntas do quiz (baseadas nos PDFs)
const questions = [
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
const quizContainer = document.getElementById('quizContainer');
const currentQuestionSpan = document.getElementById('currentQuestion');
const totalQuestionsSpan = document.getElementById('totalQuestions');
const progressFill = document.getElementById('progressFill');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const finishBtn = document.getElementById('finishBtn');
const resultsSection = document.getElementById('resultsSection');
const reviewSection = document.getElementById('reviewSection');
const currentUserSpan = document.getElementById('currentUser');

// Elementos de resultado
const scoreNumber = document.getElementById('scoreNumber');
const scorePercentage = document.getElementById('scorePercentage');
const correctAnswers = document.getElementById('correctAnswers');
const incorrectAnswers = document.getElementById('incorrectAnswers');
const totalTime = document.getElementById('totalTime');
const reviewBtn = document.getElementById('reviewBtn');
const retakeBtn = document.getElementById('retakeBtn');
const homeBtn = document.getElementById('homeBtn');
const closeReviewBtn = document.getElementById('closeReviewBtn');
const reviewContent = document.getElementById('reviewContent');

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Verificar usuário logado
    quizUser = localStorage.getItem('quizUser') || localStorage.getItem('currentUser');
    if (!quizUser) {
        alert('Usuário não identificado. Redirecionando para a página inicial.');
        window.location.href = 'index.html';
        return;
    }
    
    currentUserSpan.textContent = quizUser;
    
    // Inicializar quiz
    initializeQuiz();
    
    // Event listeners
    prevBtn.addEventListener('click', previousQuestion);
    nextBtn.addEventListener('click', nextQuestion);
    finishBtn.addEventListener('click', finishQuiz);
    reviewBtn.addEventListener('click', showReview);
    retakeBtn.addEventListener('click', retakeQuiz);
    homeBtn.addEventListener('click', goHome);
    closeReviewBtn.addEventListener('click', closeReview);
    
    // Iniciar cronômetro
    startTime = new Date();
});

// Inicializar quiz
function initializeQuiz() {
    totalQuestionsSpan.textContent = questions.length;
    userAnswers = new Array(questions.length).fill(null);
    showQuestion(0);
}

// Mostrar questão
function showQuestion(index) {
    currentQuestionIndex = index;
    currentQuestionSpan.textContent = index + 1;
    
    // Atualizar barra de progresso
    const progress = ((index + 1) / questions.length) * 100;
    progressFill.style.width = `${progress}%`;
    
    // Criar HTML da questão
    const question = questions[index];
    const questionHTML = `
        <div class="question-card">
            <div class="question-header">
                <div class="question-number">Questão ${index + 1} de ${questions.length}</div>
                <h2 class="question-text">${question.text}</h2>
                <p class="question-subtitle">Selecione a alternativa correta</p>
            </div>
            <div class="options-container">
                ${question.options.map((option, optionIndex) => `
                    <div class="option-item">
                        <input type="radio" 
                               id="${question.id}_${optionIndex}" 
                               name="${question.id}" 
                               value="${optionIndex}" 
                               class="option-input"
                               ${userAnswers[index] === optionIndex ? 'checked' : ''}>
                        <label for="${question.id}_${optionIndex}" class="option-label">
                            <div class="option-checkbox">
                                <i class="fas fa-check"></i>
                            </div>
                            <span class="option-text">${option}</span>
                        </label>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    quizContainer.innerHTML = questionHTML;
    
    // Adicionar event listeners para as opções
    const optionInputs = document.querySelectorAll(`input[name="${question.id}"]`);
    optionInputs.forEach(input => {
        input.addEventListener('change', function() {
            userAnswers[index] = parseInt(this.value);
            updateNavigationButtons();
        });
    });
    
    // Atualizar botões de navegação
    updateNavigationButtons();
}

// Atualizar botões de navegação
function updateNavigationButtons() {
    // Botão anterior
    prevBtn.style.display = currentQuestionIndex > 0 ? 'inline-flex' : 'none';
    
    // Botão próximo/finalizar
    if (currentQuestionIndex === questions.length - 1) {
        nextBtn.style.display = 'none';
        finishBtn.style.display = 'inline-flex';
        finishBtn.disabled = userAnswers[currentQuestionIndex] === null;
    } else {
        nextBtn.style.display = 'inline-flex';
        finishBtn.style.display = 'none';
        nextBtn.disabled = userAnswers[currentQuestionIndex] === null;
    }
}

// Questão anterior
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        showQuestion(currentQuestionIndex - 1);
    }
}

// Próxima questão
function nextQuestion() {
    if (currentQuestionIndex < questions.length - 1 && userAnswers[currentQuestionIndex] !== null) {
        showQuestion(currentQuestionIndex + 1);
    }
}

// Finalizar quiz
function finishQuiz() {
    if (userAnswers[currentQuestionIndex] === null) {
        showNotification('Por favor, responda a questão atual antes de finalizar', 'warning');
        return;
    }
    
    // Verificar se todas as questões foram respondidas
    const unansweredQuestions = userAnswers.findIndex(answer => answer === null);
    if (unansweredQuestions !== -1) {
        showNotification(`Questão ${unansweredQuestions + 1} não foi respondida`, 'warning');
        showQuestion(unansweredQuestions);
        return;
    }
    
    endTime = new Date();
    calculateResults();
    showResults();
}

// Calcular resultados
function calculateResults() {
    let correct = 0;
    
    questions.forEach((question, index) => {
        if (userAnswers[index] === question.correct) {
            correct++;
        }
    });
    
    const percentage = Math.round((correct / questions.length) * 100);
    const timeDiff = endTime - startTime;
    const minutes = Math.floor(timeDiff / 60000);
    const seconds = Math.floor((timeDiff % 60000) / 1000);
    
    // Salvar resultado
    const result = {
        user: quizUser,
        score: correct,
        total: questions.length,
        percentage: percentage,
        time: `${minutes}:${seconds.toString().padStart(2, '0')}`,
        date: new Date().toLocaleString('pt-BR'),
        answers: userAnswers.slice()
    };
    
    // Salvar no localStorage
    const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
    results.push(result);
    localStorage.setItem('quizResults', JSON.stringify(results));
    
    return {
        correct,
        incorrect: questions.length - correct,
        percentage,
        timeFormatted: `${minutes}:${seconds.toString().padStart(2, '0')}`
    };
}

// Mostrar resultados
function showResults() {
    const results = calculateResults();
    
    // Atualizar elementos de resultado
    scoreNumber.textContent = results.correct;
    scorePercentage.textContent = `${results.percentage}%`;
    correctAnswers.textContent = results.correct;
    incorrectAnswers.textContent = results.incorrect;
    totalTime.textContent = results.timeFormatted;
    
    // Mostrar seção de resultados
    resultsSection.style.display = 'flex';
    
    // Efeito de confete para pontuações altas
    if (results.percentage >= 70) {
        startConfetti();
        setTimeout(stopConfetti, 3000);
    }
    
    // Animar pontuação
    animateScore(results.correct);
}

// Animar pontuação
function animateScore(finalScore) {
    let currentScore = 0;
    const increment = finalScore / 20;
    const timer = setInterval(() => {
        currentScore += increment;
        if (currentScore >= finalScore) {
            currentScore = finalScore;
            clearInterval(timer);
        }
        scoreNumber.textContent = Math.floor(currentScore);
    }, 50);
}

// Mostrar revisão
function showReview() {
    let reviewHTML = '';
    
    questions.forEach((question, index) => {
        const userAnswer = userAnswers[index];
        const isCorrect = userAnswer === question.correct;
        
        reviewHTML += `
            <div class="review-question">
                <div class="review-question-text">
                    ${index + 1}. ${question.text}
                </div>
                <div class="review-options">
                    ${question.options.map((option, optionIndex) => {
                        let className = 'neutral';
                        if (optionIndex === question.correct) {
                            className = 'correct';
                        } else if (optionIndex === userAnswer && !isCorrect) {
                            className = 'incorrect';
                        }
                        
                        const icon = optionIndex === question.correct ? 
                            '<i class="fas fa-check"></i>' : 
                            (optionIndex === userAnswer && !isCorrect ? '<i class="fas fa-times"></i>' : '');
                        
                        return `
                            <div class="review-option ${className}">
                                ${icon} ${option}
                                ${optionIndex === question.correct ? ' (Resposta Correta)' : ''}
                                ${optionIndex === userAnswer && !isCorrect ? ' (Sua Resposta)' : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    });
    
    reviewContent.innerHTML = reviewHTML;
    reviewSection.style.display = 'flex';
}

// Fechar revisão
function closeReview() {
    reviewSection.style.display = 'none';
}

// Refazer quiz
function retakeQuiz() {
    if (confirm('Tem certeza que deseja refazer o quiz? Seu progresso atual será perdido.')) {
        currentQuestionIndex = 0;
        userAnswers = new Array(questions.length).fill(null);
        startTime = new Date();
        endTime = null;
        resultsSection.style.display = 'none';
        reviewSection.style.display = 'none';
        showQuestion(0);
    }
}

// Voltar ao início
function goHome() {
    window.location.href = 'index.html';
}

// Sistema de confete
let confettiCanvas, confettiCtx, confettiParticles, confettiAnimationId;

function initConfetti() {
    confettiCanvas = document.getElementById('confettiCanvas');
    confettiCtx = confettiCanvas.getContext('2d');
    confettiParticles = [];
    
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
}

function startConfetti() {
    initConfetti();
    
    // Criar partículas
    for (let i = 0; i < 100; i++) {
        confettiParticles.push({
            x: Math.random() * confettiCanvas.width,
            y: -10,
            vx: (Math.random() - 0.5) * 6,
            vy: Math.random() * 3 + 2,
            color: `hsl(${Math.random() * 360}, 70%, 60%)`,
            size: Math.random() * 8 + 4,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10
        });
    }
    
    animateConfetti();
}

function animateConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    confettiParticles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.rotation += particle.rotationSpeed;
        
        confettiCtx.save();
        confettiCtx.translate(particle.x, particle.y);
        confettiCtx.rotate(particle.rotation * Math.PI / 180);
        confettiCtx.fillStyle = particle.color;
        confettiCtx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
        confettiCtx.restore();
        
        // Remover partículas que saíram da tela
        if (particle.y > confettiCanvas.height + 10) {
            confettiParticles.splice(index, 1);
        }
    });
    
    if (confettiParticles.length > 0) {
        confettiAnimationId = requestAnimationFrame(animateConfetti);
    }
}

function stopConfetti() {
    if (confettiAnimationId) {
        cancelAnimationFrame(confettiAnimationId);
    }
    confettiParticles = [];
    if (confettiCtx) {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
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
        z-index: 1002;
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

// Redimensionar canvas do confete
window.addEventListener('resize', function() {
    if (confettiCanvas) {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    }
});

// Atalhos de teclado
document.addEventListener('keydown', function(e) {
    if (resultsSection.style.display === 'flex' || reviewSection.style.display === 'flex') {
        return; // Não processar atalhos quando modais estão abertos
    }
    
    // Setas para navegar
    if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
        previousQuestion();
    } else if (e.key === 'ArrowRight' && currentQuestionIndex < questions.length - 1 && userAnswers[currentQuestionIndex] !== null) {
        nextQuestion();
    }
    
    // Enter para finalizar
    if (e.key === 'Enter' && currentQuestionIndex === questions.length - 1 && userAnswers[currentQuestionIndex] !== null) {
        finishQuiz();
    }
    
    // Números 1-4 para selecionar opções
    const num = parseInt(e.key);
    if (num >= 1 && num <= 4) {
        const questionId = questions[currentQuestionIndex].id;
        const optionInput = document.getElementById(`${questionId}_${num - 1}`);
        if (optionInput) {
            optionInput.checked = true;
            userAnswers[currentQuestionIndex] = num - 1;
            updateNavigationButtons();
        }
    }
});

