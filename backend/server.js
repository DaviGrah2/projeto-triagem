import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
const PORT = 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Rota de saude
app.get("/", (req, res) => {
  res.json({ status: "online", servico: "Assistente Tecnico Industrial" });
});

// Rota principal de diagnostico
app.post("/diagnostico", async (req, res) => {
  const { equipamento, sintoma } = req.body;

  if (!equipamento || !sintoma) {
    return res.status(400).json({
      erro: "Os campos 'equipamento' e 'sintoma' sao obrigatorios.",
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      erro: "Chave de API nao configurada no servidor.",
    });
  }

  const prompt = `
Voce e um Engenheiro de Manutencao Senior com mais de 20 anos de experiencia em automacao industrial e manutencao preditiva de maquinas pesadas.
Sua funcao EXCLUSIVA e fornecer protocolos rapidos de triagem para operadores de chao de fabrica com nivel tecnico inicial.

EQUIPAMENTO COM FALHA: ${equipamento}
SINTOMA RELATADO PELO OPERADOR: ${sintoma}

INSTRUCOES OBRIGATORIAS:
- Responda APENAS sobre o equipamento e sintoma informados acima. Nao generalize.
- Gere exatamente 3 passos de triagem numerados (Passo 1, Passo 2, Passo 3).
- O Passo 1 DEVE sempre abordar seguranca operacional: verifique se e necessario aplicar Lockout/Tagout (LOTO), isolar a maquina ou acionar parada de emergencia antes de qualquer inspecao.
- Os passos seguintes devem focar em diagnostico visual e sensorial.
- Use linguagem tecnica, direta e objetiva.
- Finalize com uma linha de alerta indicando em quais condicoes o operador deve acionar imediatamente a equipe de engenharia.

FORMATO DE RESPOSTA:
**Protocolo de Triagem - ${equipamento}**

**Passo 1 - Seguranca Operacional:**
[instrucao de seguranca especifica para este equipamento e sintoma]

**Passo 2 - Inspecao Visual e Sensorial:**
[o que o operador deve verificar fisicamente]

**Passo 3 - Verificacao Tecnica:**
[medicao, leitura de painel, codigo de erro ou teste simples a realizar]

**Acionar Engenharia Imediatamente se:**
[condicoes criticas especificas para este caso]
`.trim();

  try {
    const geminiURL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
    const resposta = await fetch(geminiURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!resposta.ok) {
      const erroDetalhes = await resposta.json();

      return res.status(502).json({
        erro: erroDetalhes,
      });
    }

    const dados = await resposta.json();
    const textoDiagnostico = dados?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textoDiagnostico) {
      return res.status(502).json({
        erro: "A IA nao retornou um diagnostico valido. Tente novamente.",
      });
    }

    return res.json({ diagnostico: textoDiagnostico });
  } catch (erro) {
    console.error("Erro interno no servidor:", erro);
    return res.status(500).json({
      erro: "Erro interno no servidor. Acione a manutencao manualmente.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(
    `Chave Gemini: ${process.env.GEMINI_API_KEY ? "Carregada OK" : "NAO ENCONTRADA"}`,
  );
});
