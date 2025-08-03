document.addEventListener('DOMContentLoaded', () => {
    // Elementos do DOM
    const startBtn = document.getElementById('start-btn');
    const nextBtn = document.getElementById('next-btn');
    const backBtn = document.getElementById('back-btn');
    const restartBtn = document.getElementById('restart-btn');
    const questionText = document.getElementById('question-text');
    const responseSlider = document.getElementById('response');
    const currentValue = document.getElementById('current-value');
    const progressBar = document.getElementById('progress-bar');
    const introScreen = document.getElementById('intro');
    const quizScreen = document.getElementById('quiz');
    const resultsScreen = document.getElementById('results');
    const feedbackContainer = document.getElementById('feedback-container');
    const currentQuestionEl = document.getElementById('current-question');
    const totalQuestionsEl = document.getElementById('total-questions');

    // Perguntas organizadas por pilar
    const questionsByPillar = {
        "Confiança": [
            "Você se sente seguro(a) emocionalmente com seu parceiro(a)?",
            "Você confia nas intenções do seu parceiro(a)?",
            "Consigo contar com você nos momentos difíceis?",
            "Sinto que você me respeita mesmo nas discordâncias?",
            "Você se sente confortável em aceitar as decisões do seu parceiro(a) durante discordâncias?"
        ],
        "Comunicação": [
            "É fácil conversar com você sobre o que eu sinto?",
            "Sinto que sou ouvido(a) de verdade?",
            "Você me entende sem que eu precise explicar muito?",
            "Você consegue me acalmar com palavras?",
            "Você percebe que suas discussões levam a soluções práticas?"
        ],
        "Afeto e Conexão": [
            "Você sente que seu parceiro(a) demonstra afeto no cotidiano?",
            "Sinto que há carinho entre nós?",
            "Temos momentos que me fazem sorrir ao lembrar?",
            "Sinto carinho nas nossas interações, mesmo sem toque físico?",
            "Você se sente desejado(a) pelo seu parceiro(a)?"
        ],
        "Presença e Disponibilidade": [
            "Sinto que você está presente quando estamos juntos?",
            "Você demonstra interesse pelo meu mundo?",
            "Me sinto prioridade para você?",
            "Você sente que seu parceiro(a) se importa com seus sentimentos?",
            "Sei que posso te procurar quando preciso?"
        ],
        "Futuro e Compromisso": [
            "Você sente que seu parceiro(a) está comprometido(a) com o relacionamento?",
            "Você percebe que seu parceiro(a) inclui você em planos de longo prazo?",
            "Acredita que a nossa relação pode crescer?",
            "Imaginar um futuro ao seu lado me traz paz?",
            "Vejo consistência no nosso vínculo?"
        ]
    };

    // Variáveis de estado
    let currentQuestionIndex = 0;
    let responses = {};
    let allQuestions = [];

    // Inicialização do questionário
    function initQuiz() {
        // Transforma o objeto de pilares em array de perguntas
        allQuestions = [];
        for (const pillar in questionsByPillar) {
            questionsByPillar[pillar].forEach(question => {
                allQuestions.push({
                    pillar,
                    text: question
                });
            });
        }
        
        // Embaralha as perguntas
        allQuestions = shuffleArray(allQuestions);
        
        // Atualiza contador total de perguntas
        totalQuestionsEl.textContent = allQuestions.length;
        
        currentQuestionIndex = 0;
        responses = {};
        updateQuestion();
    }

    // Função para embaralhar array
    function shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    // Atualiza a pergunta atual
    function updateQuestion() {
        if (currentQuestionIndex >= allQuestions.length) {
            showResults();
            return;
        }

        const question = allQuestions[currentQuestionIndex];
        questionText.textContent = question.text;
        currentValue.textContent = '5';
        responseSlider.value = 5;
        currentQuestionEl.textContent = currentQuestionIndex + 1;
        
        updateProgress();
        
        // Mostra/oculta botão de voltar
        backBtn.style.visibility = currentQuestionIndex > 0 ? 'visible' : 'hidden';
        
        // Altera texto do último botão
        nextBtn.innerHTML = currentQuestionIndex === allQuestions.length - 1 
            ? 'Ver Resultados <i class="fas fa-chart-pie"></i>' 
            : 'Próxima <i class="fas fa-arrow-right"></i>';
    }

    // Atualiza a barra de progresso
    function updateProgress() {
        const progress = ((currentQuestionIndex + 1) / allQuestions.length) * 100;
        progressBar.style.width = `${progress}%`;
    }

    // Mostra os resultados
    function showResults() {
        quizScreen.classList.add('hidden');
        resultsScreen.classList.remove('hidden');
        feedbackContainer.innerHTML = '';
        
        const pillarAverages = calculatePillarAverages();
        
        // Ordena os pilares por pontuação (do menor para o maior)
        const sortedPillars = Object.keys(pillarAverages).sort((a, b) => {
            return pillarAverages[a] - pillarAverages[b];
        });
        
        // Exibe os resultados ordenados
        sortedPillars.forEach(pillar => {
            const average = pillarAverages[pillar];
            const roundedAverage = Math.round(average * 10) / 10;
            
            const feedbackItem = document.createElement('div');
            feedbackItem.className = 'feedback-item';
            feedbackItem.innerHTML = `
                <h3>${pillar} - ${roundedAverage}/10</h3>
                <p><strong>Situação:</strong> ${getSituationText(pillar, average)}</p>
                <p><strong>Reflexão:</strong> ${getReflection(pillar, average)}</p>
                <p><strong>Ação sugerida:</strong> ${getAction(pillar, average)}</p>
            `;
            feedbackContainer.appendChild(feedbackItem);
        });

        // Adiciona botão de copiar para IA
        addCopyButton(pillarAverages);
    }

    // Adiciona botão de copiar para análise com IA
    function addCopyButton(pillarAverages) {
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'copy-container';
        
        const copyBtn = document.createElement('button');
        copyBtn.id = 'copy-to-chatgpt';
        copyBtn.className = 'btn-secondary';
        copyBtn.innerHTML = '<i class="fas fa-robot"></i> Gerar Análise com IA';
        
        buttonContainer.appendChild(copyBtn);
        feedbackContainer.appendChild(buttonContainer);
        
        copyBtn.addEventListener('click', async () => {
            const analysisText = generateAnalysisText(pillarAverages);
            
            try {
                await navigator.clipboard.writeText(analysisText);
                copyBtn.innerHTML = '<i class="fas fa-check"></i> Copiado!';
                copyBtn.style.backgroundColor = '#4CAF50';
                
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="fas fa-robot"></i> Copiar novamente';
                    copyBtn.style.backgroundColor = '';
                }, 2000);
            } catch (err) {
                console.error('Falha ao copiar:', err);
                // Fallback para navegadores antigos
                const textarea = document.createElement('textarea');
                textarea.value = analysisText;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                
                copyBtn.innerHTML = '<i class="fas fa-check"></i> Copiado (manualmente)';
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="fas fa-robot"></i> Copiar novamente';
                }, 2000);
            }
        });
    }

    // Calcula médias por pilar
    function calculatePillarAverages() {
        const pillarSums = {};
        const pillarCounts = {};
        
        // Inicializa
        for (const pillar in questionsByPillar) {
            pillarSums[pillar] = 0;
            pillarCounts[pillar] = 0;
        }
        
        // Soma as respostas
        for (const questionIndex in responses) {
            const response = responses[questionIndex];
            pillarSums[response.pillar] += response.value;
            pillarCounts[response.pillar]++;
        }
        
        // Calcula médias
        const averages = {};
        for (const pillar in pillarSums) {
            averages[pillar] = pillarCounts[pillar] > 0 
                ? pillarSums[pillar] / pillarCounts[pillar] 
                : 0;
        }
        
        return averages;
    }

    // Gera texto para análise com IA
    function generateAnalysisText(pillarAverages) {
        let text = `📊 Resultados do Teste LNTP 3.5 - Análise Emocional de Relacionamento\n\n`;
        text += `🔍 Médias por Pilar:\n`;
        
        // Adiciona médias formatadas
        for (const pillar in pillarAverages) {
            text += `• ${pillar}: ${pillarAverages[pillar].toFixed(1)}/10\n`;
        }
        
        text += `\n📝 Respostas Detalhadas:\n`;
        allQuestions.forEach((q, index) => {
            if (responses[index]) {
                text += `\n[${q.pillar}] ${q.text}\n`;
                text += `Resposta: ${responses[index].value}/10 (${getResponseLabel(responses[index].value)})\n`;
            }
        });
        
        text += `\n💡 Sugestões para Análise:\n`;
        text += `1. Quais são os pontos fortes e fracos deste relacionamento?\n`;
        text += `2. Como o casal pode melhorar nos pilares com menores pontuações?\n`;
        text += `3. Quais ações práticas podem ser tomadas com base nas respostas?\n`;
        text += `4. Como a comunicação pode ser aprimorada?\n`;
        text += `5. Quais são as perspectivas para o futuro deste relacionamento?\n`;
        
        return text;
    }

    // Classifica a resposta em categorias
    function getResponseLabel(score) {
        if (score <= 3) return "Insatisfação significativa";
        if (score <= 6) return "Instabilidade ou dúvida";
        if (score <= 8) return "Satisfação consistente";
        return "Alinhamento pleno";
    }

    // Funções de feedback
    function getSituationText(pillar, average) {
        if (average <= 3) return `Este pilar está em estado crítico. ${pillar} precisa de atenção imediata.`;
        if (average <= 6) return `${pillar} está funcional, mas pode melhorar significativamente.`;
        if (average <= 8) return `Vocês têm uma boa base de ${pillar.toLowerCase()}.`;
        return `Excelente! ${pillar} é um ponto forte do relacionamento.`;
    }

    function getReflection(pillar, average) {
        const scoreRange = getScoreRange(average);
        const reflections = {
            "Confiança": {
                "0-3": "O que te faria confiar 10% mais no seu parceiro esta semana?",
                "4-6": "Quando foi a última vez que você sentiu que podia confiar cegamente?",
                "7-8": "Como vocês podem transformar essa confiança em base para sonhos maiores?",
                "9-10": "Que lições sobre confiança vocês poderiam ensinar a outros casais?"
            },
            "Comunicação": {
                "0-3": "Qual é o assunto mais difícil que vocês precisam conversar?",
                "4-6": "Como poderiam criar um momento sagrado para conversas importantes?",
                "7-8": "De que forma a comunicação de vocês os ajuda a superar desafios externos?",
                "9-10": "Que código ou sinal privado poderiam criar para momentos sensíveis?"
            },
            "Afeto e Conexão": {
                "0-3": "Se o afeto de vocês fosse uma planta, o que estaria faltando?",
                "4-6": "Qual gesto simples do seu parceiro te faz sentir mais amado(a)?",
                "7-8": "Como podem transformar rotinas em rituais de conexão?",
                "9-10": "Que tradição afetiva vocês poderiam criar para celebrar essa sintonia?"
            },
            "Presença e Disponibilidade": {
                "0-3": "Se tivesse 5 minutos de atenção total do parceiro hoje, como usaria?",
                "4-6": "Qual é o maior 'ladrão' da presença de vocês? (celular, trabalho, etc)",
                "7-8": "Como criam momentos de presença real nos dias mais corridos?",
                "9-10": "De que forma essa disponibilidade mútua inspira pessoas ao redor?"
            },
            "Futuro e Compromisso": {
                "0-3": "Se nada mudar em 6 meses, como se sentirá sobre essa relação?",
                "4-6": "Qual pequeno passo concreto mostraria compromisso esta semana?",
                "7-8": "Como equilibram sonhos individuais com planos conjuntos?",
                "9-10": "Que legado emocional querem construir juntos daqui a 10 anos?"
            }
        };
        return reflections[pillar][scoreRange];
    }

    function getAction(pillar, average) {
        const scoreRange = getScoreRange(average);
        const actions = {
            "Confiança": {
                "0-3": "Conte uma pequena verdade que você normalmente omitiria (ex.: 'Ontem não falei que...')",
                "4-6": "Pergunte: 'O que eu posso fazer nos próximos 3 dias para você se sentir mais seguro(a)?'",
                "7-8": "Deixe seu parceiro ver uma conversa aleatória do seu celular por 1 minuto",
                "9-10": "Compartilhe um segredo que você nunca contou a ninguém (pode ser algo simples)"
            },
            "Comunicação": {
                "0-3": "Na próxima conversa, diga: 'A palavra que mais me machucou foi ______'",
                "4-6": "Repita com suas palavras o que você entendeu antes de responder",
                "7-8": "Experimentem ficar 2 minutos em silêncio após uma discussão antes de continuar",
                "9-10": "Criem um código secreto para quando precisarem de uma pausa (ex.: 'Preciso de ar')"
            },
            "Afeto e Conexão": {
                "0-3": "Toque no braço/ombro do parceiro ao dizer algo importante hoje",
                "4-6": "Mande uma mensagem dizendo: 'Lembrei de você quando vi ______'",
                "7-8": "Faça algo que seu parceiro gosta sem avisar (ex.: preparar o café do jeito dele)",
                "9-10": "Inventem um gesto único (ex.: aperto de mão especial) para usar em público"
            },
            "Presença e Disponibilidade": {
                "0-3": "Desligue notificações por 30 minutos quando estiverem juntos",
                "4-6": "Olhe nos olhos quando o parceiro disser 'Eu me sinto...'",
                "7-8": "Chegue 5 minutos mais cedo no seu próximo encontro",
                "9-10": "Fiquem 10 minutos em silêncio juntos (ex.: vendo o pôr do sol)"
            },
            "Futuro e Compromisso": {
                "0-3": "Sugira: 'Vamos fazer algo diferente sábado? Pode ser simples como...'",
                "4-6": "Pergunte: 'O que você mais quer fazer nos próximos 3 meses?'",
                "7-8": "Planejem uma viagem de 1 dia para um lugar próximo",
                "9-10": "Escrevam juntos 3 sonhos para o próximo ano e colem na geladeira"
            }
        };
        return actions[pillar][scoreRange];
    }

    function getScoreRange(average) {
        if (average <= 3) return "0-3";
        if (average <= 6) return "4-6";
        if (average <= 8) return "7-8";
        return "9-10";
    }

    // Event Listeners
    startBtn.addEventListener('click', () => {
        introScreen.classList.add('hidden');
        quizScreen.classList.remove('hidden');
        initQuiz();
    });

    nextBtn.addEventListener('click', () => {
        // Salva a resposta atual
        responses[currentQuestionIndex] = {
            pillar: allQuestions[currentQuestionIndex].pillar,
            value: parseInt(responseSlider.value)
        };
        
        // Avança ou mostra resultados
        if (currentQuestionIndex < allQuestions.length - 1) {
            currentQuestionIndex++;
            updateQuestion();
        } else {
            showResults();
        }
    });

    backBtn.addEventListener('click', () => {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            updateQuestion();
        }
    });

    restartBtn.addEventListener('click', () => {
        resultsScreen.classList.add('hidden');
        introScreen.classList.remove('hidden');
    });

    responseSlider.addEventListener('input', (e) => {
        currentValue.textContent = e.target.value;
    });
});