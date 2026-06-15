import { useState } from "react";
import "./App.css";

const EQUIPAMENTOS = [
  "Motor Elétrico de Indução",
  "Esteira Transportadora",
  "CLP / Controlador Lógico Programável",
  "Compressor de Ar Industrial",
  "Bomba Hidráulica",
  "Inversor de Frequência (VFD)",
  "Robô Industrial (Braço Mecânico)",
  "Sistema de Refrigeração Industrial",
  "Painel Elétrico de Distribuição",
  "Prensa Hidráulica",
];

// Converte Markdown simples em HTML seguro
function formatarMarkdown(texto) {
  return texto
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br/>");
}

export default function App() {
  const [equipamento, setEquipamento] = useState("");
  const [sintoma, setSintoma] = useState("");
  const [diagnostico, setDiagnostico] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function handleEnviar() {
    if (!equipamento || !sintoma.trim()) {
      setErro("Selecione o equipamento e descreva o sintoma antes de continuar.");
      return;
    }

    setCarregando(true);
    setDiagnostico("");
    setErro("");

    try {
      const resposta = await fetch("http://localhost:3001/diagnostico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipamento, sintoma }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro desconhecido no servidor.");
      }

      setDiagnostico(dados.diagnostico);
    } catch (e) {
      setErro(
        e.message.includes("fetch")
          ? "Servidor inacessível. Acione a Manutenção Manualmente."
          : e.message
      );
    } finally {
      setCarregando(false);
    }
  }

  function handleReset() {
    setEquipamento("");
    setSintoma("");
    setDiagnostico("");
    setErro("");
    setCarregando(false);
  }

  return (
    <div className="painel">
      {/* Cabeçalho */}
      <header className="cabecalho">
        <div className="cabecalho-icone">⚙</div>
        <div>
          <h1 className="cabecalho-titulo">ASSISTENTE TÉCNICO INDUSTRIAL</h1>
          <p className="cabecalho-subtitulo">Sistema de Triagem e Diagnóstico de Falhas · Powered by Gemini AI</p>
        </div>
        <div className="status-badge">
          <span className="status-dot" />
          SISTEMA ATIVO
        </div>
      </header>

      {/* Formulário */}
      <section className="secao-formulario">
        <div className="campo-grupo">
          <label className="campo-label" htmlFor="equipamento">
            EQUIPAMENTO COM FALHA
          </label>
          <select
            id="equipamento"
            className="campo-select"
            value={equipamento}
            onChange={(e) => setEquipamento(e.target.value)}
            disabled={carregando}
          >
            <option value="">— Selecione o equipamento —</option>
            {EQUIPAMENTOS.map((eq) => (
              <option key={eq} value={eq}>{eq}</option>
            ))}
          </select>
        </div>

        <div className="campo-grupo">
          <label className="campo-label" htmlFor="sintoma">
            DESCRIÇÃO DO SINTOMA
          </label>
          <textarea
            id="sintoma"
            className="campo-textarea"
            value={sintoma}
            onChange={(e) => setSintoma(e.target.value)}
            disabled={carregando}
            placeholder="Descreva o que está acontecendo com o equipamento: sons, cheiros, alertas no painel, comportamento anômalo..."
            rows={4}
          />
        </div>

        <div className="botoes-grupo">
          <button
            className={`botao-primario ${carregando ? "botao-carregando" : ""}`}
            onClick={handleEnviar}
            disabled={carregando}
          >
            {carregando ? (
              <>
                <span className="spinner" />
                GERANDO PROTOCOLO DE TRIAGEM...
              </>
            ) : (
              "▶  GERAR PROTOCOLO DE TRIAGEM"
            )}
          </button>

          <button
            className="botao-reset"
            onClick={handleReset}
            disabled={carregando}
            title="Limpar e iniciar nova consulta"
          >
            ↺ NOVA CONSULTA
          </button>
        </div>
      </section>

      {/* Erro */}
      {erro && (
        <div className="alerta-erro" role="alert">
          <span className="alerta-icone">⚠</span>
          <div>
            <strong>FALHA NO SISTEMA</strong>
            <p>{erro}</p>
          </div>
        </div>
      )}

      {/* Resultado */}
      {diagnostico && !erro && (
        <section className="secao-resultado">
          <div className="resultado-cabecalho">
            <span className="resultado-icone">✔</span>
            PROTOCOLO GERADO COM SUCESSO
          </div>
          <div
            className="resultado-conteudo"
            dangerouslySetInnerHTML={{ __html: formatarMarkdown(diagnostico) }}
          />
          <p className="resultado-aviso">
            ⚠ Este protocolo é um guia de triagem inicial. Não substitui a avaliação da equipe de engenharia.
          </p>
        </section>
      )}

      <footer className="rodape">
        SENAI · P&D Industrial · Sistema de Manutenção Preditiva v1.0
      </footer>
    </div>
  );
}