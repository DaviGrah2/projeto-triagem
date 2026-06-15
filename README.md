# Assistente Técnico Industrial — Triagem de Falhas com IA

Sistema de triagem e diagnóstico de falhas de maquinário industrial utilizando Google Gemini AI.

## Estrutura do Projeto

```
projeto-triagem/
├── backend/          → Servidor Express + integração Gemini
└── frontend/         → Interface React (painel IHM)
```

## Como Rodar

### 1. Backend

```bash
cd backend
npm install

# Crie o arquivo .env com sua chave:
echo "GEMINI_API_KEY=sua_chave_aqui" > .env

npm start
# Servidor em http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# Interface em http://localhost:5173
```

## Onde obter a chave Gemini

Acesse https://aistudio.google.com/app/apikey, crie uma chave gratuita e cole no `.env`.

## Funcionalidades

- Seleção de equipamento industrial (10 tipos)
- Descrição livre do sintoma pelo operador
- Geração de protocolo de triagem em 3 passos via Gemini AI
- Sinalização de carregamento durante processamento
- Tratamento de erros com instrução de acionamento manual
- Botão de reset para nova consulta
- Formatação automática do Markdown retornado pela IA