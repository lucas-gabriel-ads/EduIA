# 🎓 EduIA — Assistente de Aprendizagem Adaptativa

> **Projeto de Extensão · Matéria: IA para Devs**

Aplicação web que usa **Inteligência Artificial (Google Gemini)** para transformar textos de matérias escolares em:
- 📖 **Resumos em linguagem simples e acessível**
- 🧩 **Quiz interativo de fixação** com 5 perguntas explicadas

Desenvolvido para apoiar professores e alunos de **escolas públicas brasileiras**.

---

## 🚀 Como Rodar o Projeto

### 1. Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- Uma chave de API do Google Gemini (gratuita)

### 2. Obtenha sua chave de API gratuita
Acesse: **https://aistudio.google.com/app/apikey**
- Faça login com sua conta Google
- Clique em "Create API Key"
- Copie a chave gerada

### 3. Configure o ambiente
Na pasta do projeto, crie um arquivo `.env` (copie o exemplo):
```
cp .env.example .env
```
Abra o arquivo `.env` e substitua `sua_chave_aqui` pela sua chave:
```
GEMINI_API_KEY=AIzaSy...sua_chave_aqui
```

### 4. Instale as dependências
```bash
npm install
```

### 5. Inicie o servidor
```bash
npm start
```

### 6. Acesse no navegador
```
http://localhost:3000
```

---

## 📁 Estrutura do Projeto

```
IA/
├── server.js          # Backend Express + integração com Google Gemini
├── package.json       # Dependências
├── .env               # ⚠️ Sua chave de API (não compartilhar!)
├── .env.example       # Template da configuração
├── .gitignore
└── public/
    ├── index.html     # Interface principal
    ├── style.css      # Design premium (dark mode + glassmorphism)
    └── app.js         # Lógica do frontend
```

---

## 🎯 Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| **Seleção de nível** | Fundamental I, Fundamental II ou Ensino Médio |
| **Resumo adaptativo** | Linguagem simplificada gerada por IA |
| **Quiz interativo** | 5 perguntas com 4 alternativas e feedback imediato |
| **Explicações** | Cada resposta tem uma explicação educativa |
| **Pontuação** | Contador de acertos ao final do quiz |
| **Copiar resumo** | Botão para copiar o resumo gerado |
| **Refazer quiz** | Possibilidade de tentar novamente |
| **Design responsivo** | Funciona em celular, tablet e computador |

---

## 👥 Público-Alvo

- **Professores**: Economizam horas criando materiais de apoio
- **Alunos**: Têm acesso a resumos adaptados ao seu nível de ensino
- **Escolas públicas**: Democratização de recursos pedagógicos de qualidade

---

## 🌱 Impacto Sociocomunitário

> Este projeto faz parte de um trabalho de extensão que visa democratizar o acesso à educação de qualidade nas escolas públicas brasileiras, auxiliando na redução da evasão escolar e no reforço do aprendizado.

---

## 🛠️ Tecnologias Utilizadas

- **Backend**: Node.js + Express
- **IA**: Google Gemini 2.0 Flash (`@google/generative-ai`)
- **Frontend**: HTML5 + CSS3 + JavaScript (Vanilla)
- **Design**: Dark mode, Glassmorphism, Google Fonts (Inter + Outfit)

---

## ⚠️ Segurança

- A chave de API **nunca** é exposta ao frontend
- O arquivo `.env` está no `.gitignore` e **não deve ser commitado**
- Todas as chamadas à API passam pelo backend seguro

---

*Projeto de Extensão — IA para Devs · 2026*
