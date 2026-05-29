/* ═══════════════════════════════════════════════════════════════════════════
   EduIA — App.js
   Lógica do frontend: formulário, loading, renderização de resultados e quiz
═══════════════════════════════════════════════════════════════════════════ */

'use strict';

// ─── Elementos DOM ───────────────────────────────────────────────────────────
const form            = document.getElementById('form-gerar');
const textarea        = document.getElementById('textarea-conteudo');
const selectNivel     = document.getElementById('select-nivel');
const charCounter     = document.getElementById('char-counter');
const btnGerar        = document.getElementById('btn-gerar');
const btnNovo         = document.getElementById('btn-novo');
const btnCopyResumo   = document.getElementById('btn-copy-resumo');
const btnRefazer      = document.getElementById('btn-refazer');
const btnCloseError   = document.getElementById('btn-close-error');

const loadingSection  = document.getElementById('loading-section');
const resultadoSection= document.getElementById('resultado-section');
const errorBanner     = document.getElementById('error-banner');
const errorMessage    = document.getElementById('error-message');
const formSection     = document.querySelector('.form-section');

const resumoContent   = document.getElementById('resumo-content');
const quizContent     = document.getElementById('quiz-content');
const quizFooter      = document.getElementById('quiz-footer');
const quizResultMsg   = document.getElementById('quiz-result-msg');
const quizScoreBadge  = document.getElementById('quiz-score-badge');

// Passos do loading
const lstep1 = document.getElementById('lstep-1');
const lstep2 = document.getElementById('lstep-2');
const lstep3 = document.getElementById('lstep-3');

// ─── Estado Global ───────────────────────────────────────────────────────────
let dadosGerados     = null;   // { resumo, quiz }
let respostasUsuario = {};     // { indiceQuestao: letraEscolhida }
let acertos          = 0;
let quizFinalizado   = false;

// ─── Contador de Caracteres ──────────────────────────────────────────────────
textarea.addEventListener('input', () => {
  const len = textarea.value.length;
  charCounter.textContent = `${len.toLocaleString('pt-BR')} caracteres`;

  charCounter.classList.remove('warn', 'ok');
  if (len >= 30 && len < 100) charCounter.classList.add('warn');
  else if (len >= 100)        charCounter.classList.add('ok');
});

// ─── Animação do Loading ─────────────────────────────────────────────────────
function animateLoadingSteps() {
  const steps   = [lstep1, lstep2, lstep3];
  const delays  = [0, 1800, 3600];

  steps.forEach((step, i) => {
    step.classList.remove('active', 'done');
    setTimeout(() => {
      step.classList.add('active');
    }, delays[i]);
  });
}

function finishLoadingSteps() {
  [lstep1, lstep2, lstep3].forEach(step => {
    step.classList.remove('active');
    step.classList.add('done');
  });
}

// ─── Mostrar/Ocultar Seções ──────────────────────────────────────────────────
function showLoading() {
  formSection.classList.add('hidden');
  loadingSection.classList.remove('hidden');
  resultadoSection.classList.add('hidden');
  hideError();
  animateLoadingSteps();
}

function showResultado() {
  finishLoadingSteps();
  // Pequeno delay para o usuário ver os checkmarks
  setTimeout(() => {
    loadingSection.classList.add('hidden');
    resultadoSection.classList.remove('hidden');
    resultadoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 700);
}

function showForm() {
  formSection.classList.remove('hidden');
  loadingSection.classList.add('hidden');
  resultadoSection.classList.add('hidden');
  hideError();
}

function showError(msg) {
  errorMessage.textContent = msg;
  errorBanner.classList.remove('hidden');
  errorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideError() {
  errorBanner.classList.add('hidden');
}

// ─── Renderiza Resumo ─────────────────────────────────────────────────────────
function renderResumo(texto) {
  // Divide em parágrafos, filtra vazios, e renderiza como <p>
  const paragrafos = texto
    .split(/\n+/)
    .map(p => p.trim())
    .filter(p => p.length > 0);

  resumoContent.innerHTML = paragrafos
    .map(p => `<p>${escapeHtml(p)}</p>`)
    .join('');
}

// ─── Renderiza Quiz ───────────────────────────────────────────────────────────
function renderQuiz(quiz) {
  respostasUsuario = {};
  acertos          = 0;
  quizFinalizado   = false;

  quizContent.innerHTML = '';
  quizFooter.classList.add('hidden');
  quizScoreBadge.classList.remove('visible');
  quizScoreBadge.textContent = '';
  quizResultMsg.textContent  = '';
  quizResultMsg.className    = 'quiz-result-msg';

  quiz.forEach((item, index) => {
    const letras = ['A', 'B', 'C', 'D'];

    const itemEl = document.createElement('div');
    itemEl.className = 'quiz-item';
    itemEl.setAttribute('role', 'listitem');
    itemEl.id = `quiz-item-${index}`;

    // Cabeçalho da questão
    const header = document.createElement('div');
    header.className = 'quiz-item-header';
    header.innerHTML = `
      <div class="quiz-num" aria-hidden="true">${index + 1}</div>
      <p class="quiz-question" id="quiz-q-${index}">${escapeHtml(item.pergunta)}</p>
    `;

    // Opções
    const optionsEl = document.createElement('div');
    optionsEl.className = 'quiz-options';
    optionsEl.setAttribute('role', 'group');
    optionsEl.setAttribute('aria-labelledby', `quiz-q-${index}`);

    letras.forEach(letra => {
      const textoAlternativa = item.alternativas[letra];
      if (!textoAlternativa) return;

      const btn = document.createElement('button');
      btn.className   = 'quiz-option';
      btn.id          = `quiz-opt-${index}-${letra}`;
      btn.setAttribute('data-index', index);
      btn.setAttribute('data-letra', letra);
      btn.setAttribute('aria-label', `Alternativa ${letra}: ${textoAlternativa}`);
      btn.innerHTML   = `
        <span class="quiz-option-letter" aria-hidden="true">${letra}</span>
        <span>${escapeHtml(textoAlternativa)}</span>
      `;

      btn.addEventListener('click', () => handleResposta(index, letra, item));
      optionsEl.appendChild(btn);
    });

    // Div de explicação (oculta até responder)
    const explicacaoEl = document.createElement('div');
    explicacaoEl.className = 'quiz-explanation';
    explicacaoEl.id        = `quiz-exp-${index}`;
    explicacaoEl.innerHTML = `
      <strong>💡 Explicação</strong>
      ${escapeHtml(item.explicacao)}
    `;

    itemEl.appendChild(header);
    itemEl.appendChild(optionsEl);
    itemEl.appendChild(explicacaoEl);
    quizContent.appendChild(itemEl);
  });
}

// ─── Lida com Resposta do Quiz ────────────────────────────────────────────────
function handleResposta(index, letraEscolhida, item) {
  // Ignora se já respondeu esta questão
  if (respostasUsuario[index] !== undefined) return;

  respostasUsuario[index] = letraEscolhida;
  const correta = item.resposta_correta;
  const acertou = letraEscolhida === correta;

  if (acertou) acertos++;

  // Atualiza visual das opções
  const optionsEl = document.querySelector(`#quiz-item-${index} .quiz-options`);
  const botoes = optionsEl.querySelectorAll('.quiz-option');

  botoes.forEach(btn => {
    const letra = btn.getAttribute('data-letra');
    btn.disabled = true;

    if (letra === letraEscolhida && acertou) {
      btn.classList.add('correct');
    } else if (letra === letraEscolhida && !acertou) {
      btn.classList.add('wrong');
    } else if (letra === correta) {
      btn.classList.add('reveal-correct');
    }
  });

  // Mostra explicação
  const explicacaoEl = document.getElementById(`quiz-exp-${index}`);
  explicacaoEl.classList.add('visible');

  // Atualiza badge de pontuação
  const totalRespondidas = Object.keys(respostasUsuario).length;
  quizScoreBadge.textContent = `${acertos}/${totalRespondidas} ✓`;
  quizScoreBadge.classList.add('visible');

  // Se respondeu todas, mostra resultado final
  if (totalRespondidas === dadosGerados.quiz.length) {
    finalizarQuiz();
  }
}

// ─── Finaliza Quiz ────────────────────────────────────────────────────────────
function finalizarQuiz() {
  quizFinalizado = true;
  const total    = dadosGerados.quiz.length;

  quizFooter.classList.remove('hidden');

  let msg = '', cls = '';
  if (acertos === total) {
    msg = `🏆 Perfeito! Você acertou tudo! (${acertos}/${total})`;
    cls = 'perfect';
  } else if (acertos >= total * 0.8) {
    msg = `🌟 Muito bem! ${acertos} de ${total} acertos!`;
    cls = 'great';
  } else if (acertos >= total * 0.5) {
    msg = `👍 Bom trabalho! ${acertos} de ${total} acertos. Continue estudando!`;
    cls = 'ok';
  } else {
    msg = `📚 ${acertos} de ${total} acertos. Que tal rever o resumo?`;
    cls = 'bad';
  }

  quizResultMsg.textContent = msg;
  quizResultMsg.className   = `quiz-result-msg ${cls}`;
  quizResultMsg.setAttribute('role', 'alert');

  quizFooter.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ─── Refazer Quiz ─────────────────────────────────────────────────────────────
function refazerQuiz() {
  if (!dadosGerados) return;
  renderQuiz(dadosGerados.quiz);
}

// ─── Copiar Resumo ────────────────────────────────────────────────────────────
async function copiarResumo() {
  if (!resumoContent.textContent) return;
  try {
    await navigator.clipboard.writeText(resumoContent.textContent.trim());
    btnCopyResumo.classList.add('copied');
    btnCopyResumo.innerHTML = '<span aria-hidden="true">✓</span>';
    btnCopyResumo.setAttribute('aria-label', 'Resumo copiado!');
    setTimeout(() => {
      btnCopyResumo.classList.remove('copied');
      btnCopyResumo.innerHTML = '<span aria-hidden="true">📋</span>';
      btnCopyResumo.setAttribute('aria-label', 'Copiar resumo');
    }, 2000);
  } catch {
    showError('Não foi possível copiar. Selecione o texto manualmente.');
  }
}

// ─── Submit do Formulário ─────────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const texto = textarea.value.trim();
  const nivel = selectNivel.value;

  // Validação
  if (!texto) {
    showError('Por favor, cole o texto da matéria antes de continuar.');
    textarea.focus();
    return;
  }

  if (texto.length < 30) {
    showError('O texto é muito curto. Cole o conteúdo completo da matéria para melhores resultados.');
    textarea.focus();
    return;
  }

  showLoading();
  btnGerar.disabled = true;

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto, nivel }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.erro || `Erro do servidor (${response.status}). Tente novamente.`);
    }

    if (!data.resumo || !Array.isArray(data.quiz) || data.quiz.length === 0) {
      throw new Error('Resposta inválida da IA. Tente com um texto mais detalhado.');
    }

    dadosGerados = data;

    renderResumo(data.resumo);
    renderQuiz(data.quiz);
    showResultado();

  } catch (err) {
    showForm();
    showError(err.message || 'Ocorreu um erro inesperado. Tente novamente em alguns instantes.');
    console.error('[EduIA] Erro:', err);
  } finally {
    btnGerar.disabled = false;
  }
});

// ─── Event Listeners Secundários ─────────────────────────────────────────────
btnNovo.addEventListener('click', () => {
  showForm();
  textarea.value     = '';
  charCounter.textContent = '0 caracteres';
  charCounter.classList.remove('warn', 'ok');
  dadosGerados       = null;
  respostasUsuario   = {};
  acertos            = 0;
  quizFinalizado     = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

btnRefazer.addEventListener('click', refazerQuiz);
btnCopyResumo.addEventListener('click', copiarResumo);
btnCloseError.addEventListener('click', hideError);

// ─── Utilidades ───────────────────────────────────────────────────────────────
function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ─── Init ─────────────────────────────────────────────────────────────────────
console.log(
  '%c🎓 EduIA — Assistente de Aprendizagem Adaptativa\n%cProjeto de Extensão · IA para Devs',
  'color:#6c63ff; font-size:16px; font-weight:bold;',
  'color:#a8a4cc; font-size:12px;'
);
