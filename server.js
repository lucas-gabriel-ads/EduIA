require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middlewares ────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Inicializa o cliente Gemini ────────────────────────────────────────────
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('\n❌ ERRO: A variável GEMINI_API_KEY não está definida no arquivo .env');
  console.error('   Crie um arquivo .env com: GEMINI_API_KEY=sua_chave_aqui');
  console.error('   Obtenha sua chave gratuita em: https://aistudio.google.com/app/apikey\n');
}

// ─── Endpoint principal: gera resumo + quiz ─────────────────────────────────
app.post('/api/generate', async (req, res) => {
  const { texto, nivel } = req.body;

  if (!texto || texto.trim().length < 30) {
    return res.status(400).json({
      erro: 'O texto é muito curto. Por favor, cole o conteúdo completo da matéria.'
    });
  }

  if (!apiKey) {
    return res.status(500).json({
      erro: 'Chave de API não configurada. Verifique o arquivo .env do servidor.'
    });
  }

  const nivelLabel = {
    'fundamental1': 'Ensino Fundamental I (1º ao 5º ano)',
    'fundamental2': 'Ensino Fundamental II (6º ao 9º ano)',
    'medio': 'Ensino Médio'
  }[nivel] || 'Ensino Fundamental II';

  const prompt = `Você é um assistente pedagógico especializado em educação pública brasileira.
Sua missão é ajudar professores sobrecarregados a criar materiais de apoio acessíveis.

A partir do TEXTO DA MATÉRIA abaixo, crie:

1. Um RESUMO em linguagem extremamente simples e acessível para alunos do ${nivelLabel}.
   - Use frases curtas e diretas
   - Prefira palavras do cotidiano, evite jargões
   - Use analogias com situações do dia a dia quando possível
   - Organize em pequenos parágrafos fáceis de ler
   - Tom amigável e encorajador

2. Um QUIZ de fixação com EXATAMENTE 5 perguntas de múltipla escolha.
   - Cada pergunta deve ter 4 alternativas (A, B, C, D)
   - As perguntas devem cobrir os pontos mais importantes do texto
   - A explicação da resposta deve ser simples e educativa

Retorne APENAS um JSON válido, sem texto adicional, sem markdown, sem blocos de código.
O JSON deve seguir EXATAMENTE este formato:

{
  "resumo": "texto do resumo aqui",
  "quiz": [
    {
      "pergunta": "Texto da pergunta?",
      "alternativas": {
        "A": "Alternativa A",
        "B": "Alternativa B",
        "C": "Alternativa C",
        "D": "Alternativa D"
      },
      "resposta_correta": "A",
      "explicacao": "Explicação curta e amigável de por que A é a resposta correta."
    }
  ]
}

TEXTO DA MATÉRIA:
${texto.trim()}`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7,
        maxOutputTokens: 4096,
      }
    });

    console.log(`\n📚 Gerando material para: ${nivelLabel}`);
    console.log(`   Tamanho do texto: ${texto.trim().length} caracteres`);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Tenta parsear o JSON retornado pelo modelo
    let dados;
    try {
      dados = JSON.parse(responseText);
    } catch {
      // Tenta extrair JSON de resposta com markdown (fallback)
      const match = responseText.match(/\{[\s\S]*\}/);
      if (match) {
        dados = JSON.parse(match[0]);
      } else {
        throw new Error('A IA retornou um formato inválido. Tente novamente.');
      }
    }

    // Valida estrutura mínima
    if (!dados.resumo || !Array.isArray(dados.quiz) || dados.quiz.length === 0) {
      throw new Error('Resposta da IA incompleta. Tente com um texto mais longo.');
    }

    console.log(`   ✅ Material gerado com sucesso! (${dados.quiz.length} perguntas)\n`);
    res.json(dados);

  } catch (error) {
    console.error('❌ Erro ao chamar a API Gemini:', error.message);

    if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key')) {
      return res.status(401).json({
        erro: 'Chave de API inválida. Verifique sua GEMINI_API_KEY no arquivo .env'
      });
    }
    if (error.message?.includes('QUOTA') || error.message?.includes('quota') || error.message?.includes('429')) {
      if (error.message?.includes('limit: 0')) {
        return res.status(429).json({
          erro: 'Sua chave de API não possui acesso à camada gratuita (Free Tier). Isso geralmente acontece se o Google AI Studio não oferece o plano gratuito na sua região (como na Europa) ou se requer ativação de faturamento no projeto.'
        });
      }
      return res.status(429).json({
        erro: 'Limite de uso da API atingido. Aguarde alguns minutos e tente novamente.'
      });
    }

    res.status(500).json({
      erro: error.message || 'Erro interno ao processar o texto. Tente novamente.'
    });
  }
});

// ─── Fallback: serve o frontend para qualquer rota ──────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── Inicia o servidor ──────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║   🎓 Assistente de Aprendizagem Adaptativa               ║');
  console.log('║   Projeto de Extensão — IA para Devs                     ║');
  console.log('╠══════════════════════════════════════════════════════════╣');
  console.log(`║   🌐 Acesse: http://localhost:${PORT}                       ║`);
  console.log(`║   📡 API:    http://localhost:${PORT}/api/generate          ║`);
  console.log('╚══════════════════════════════════════════════════════════╝\n');

  if (!apiKey) {
    console.log('⚠️  Configure sua chave de API para ativar a geração de materiais.\n');
  } else {
    console.log('✅ API Key configurada. O sistema está pronto para uso!\n');
  }
});
