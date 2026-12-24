import React, { useCallback, useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';

import type { LinguagemPlayground, ResultadoExecucao } from '../runners/types';
import { obterLinguagemMonaco, registrarLinguagensMonaco } from './monaco-delegua';

export interface PlaygroundProps {
  codigoInicial: string;
  linguagem?: LinguagemPlayground;
  titulo?: string;
  altura?: number;
  codigoAuxiliar?: string;
  executarAoCarregar?: boolean;
  mostrarSeletorDialeto?: boolean;
  metodoHttp?: string;
  caminhoHttp?: string;
}

const ROTULOS_LINGUAGEM: Record<LinguagemPlayground, string> = {
  delegua: 'Delégua',
  pitugues: 'Pituguês',
  tenda: 'Tenda',
  'egua-classico': 'Égua Clássico',
  prisma: 'Prisma',
  'portugol-ipt': 'Portugol IPT',
  lmht: 'LMHT',
  foles: 'FolEs',
  lincones: 'LinConEs',
  delprops: 'DelProps',
  liquido: 'Líquido (Delégua)',
};

function useTemaStarlightEscuro(): boolean {
  const [escuro, setEscuro] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.documentElement.dataset.theme !== 'light';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const atualizar = () => {
      setEscuro(document.documentElement.dataset.theme !== 'light');
    };
    atualizar();
    const observer = new MutationObserver(atualizar);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  return escuro;
}

export const Playground: React.FC<PlaygroundProps> = ({
  codigoInicial,
  linguagem = 'delegua',
  titulo,
  altura = 220,
  codigoAuxiliar,
  executarAoCarregar = false,
  mostrarSeletorDialeto = false,
  metodoHttp = 'GET',
  caminhoHttp = '/ola',
}) => {
  const codigoLimpo = codigoInicial.trim();
  const [linguagemAtual, setLinguagemAtual] = useState<LinguagemPlayground>(linguagem);
  const [codigo, setCodigo] = useState<string>(codigoLimpo);
  const [executando, setExecutando] = useState<boolean>(false);
  const [resultado, setResultado] = useState<ResultadoExecucao | null>(null);
  const [abaAtiva, setAbaAtiva] = useState<'principal' | 'codigo'>('principal');
  const [copiado, setCopiado] = useState<boolean>(false);
  const [fluxograma, setFluxograma] = useState<{
    mermaid?: string;
    svg?: string;
    erro?: string;
  } | null>(null);
  const [abaFluxograma, setAbaFluxograma] = useState<'diagrama' | 'codigo'>('diagrama');
  const [gerandoFluxograma, setGerandoFluxograma] = useState<boolean>(false);
  const temaEscuro = useTemaStarlightEscuro();
  const codigoRef = useRef(codigo);
  codigoRef.current = codigo;

  const executar = useCallback(
    async (codigoParaExecutar?: string) => {
      setExecutando(true);
      try {
        const { executarCodigo } = await import('../runners');
        const res = await executarCodigo(
          linguagemAtual,
          codigoParaExecutar ?? codigoRef.current,
          {
            codigoAuxiliar,
            metodoHttp,
            caminhoHttp,
          },
        );
        setResultado(res);
      } catch (err) {
        setResultado({
          sucesso: false,
          saidas: [],
          erros: [
            {
              mensagem: err instanceof Error ? err.message : String(err),
              tipo: 'execucao',
            },
          ],
          duracaoMs: 0,
        });
      } finally {
        setExecutando(false);
      }
    },
    [linguagemAtual, codigoAuxiliar, metodoHttp, caminhoHttp],
  );

  useEffect(() => {
    if (executarAoCarregar) {
      void executar(codigoLimpo);
    }
  }, [executarAoCarregar, codigoLimpo, executar]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    registrarLinguagensMonaco(monaco);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      void executar();
    });
    editor.addCommand(monaco.KeyMod.Alt | monaco.KeyMod.Shift | monaco.KeyCode.KeyF, () => {
      void editor.getAction('editor.action.formatDocument')?.run();
    });
  };

  const formatar = async () => {
    try {
      const { formatarCodigo } = await import('../runners');
      const formatado = await formatarCodigo(linguagemAtual, codigo, 2);
      setCodigo(formatado);
    } catch {
      // Ignora erros de formatação se houver erro de sintaxe
    }
  };

  const abrirFluxograma = async () => {
    setGerandoFluxograma(true);
    try {
      const { gerarFluxograma } = await import('../runners');
      const res = await gerarFluxograma(linguagemAtual, codigoRef.current);
      if (res.erros.length > 0 || !res.mermaid) {
        setFluxograma({
          erro: res.erros.map((e) => e.mensagem).join('\n') || 'Não foi possível gerar o fluxograma.',
        });
        return;
      }

      const mermaidMod = await import('mermaid');
      const mermaid = mermaidMod.default;
      mermaid.initialize({
        startOnLoad: false,
        theme: temaEscuro ? 'dark' : 'default',
      });
      const id = `dl-mermaid-${Math.random().toString(36).slice(2, 10)}`;
      const { svg } = await mermaid.render(id, res.mermaid);
      setFluxograma({ mermaid: res.mermaid, svg });
      setAbaFluxograma('diagrama');
    } catch (err) {
      setFluxograma({
        erro: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setGerandoFluxograma(false);
    }
  };

  const restaurar = () => {
    setCodigo(codigoLimpo);
    setResultado(null);
    setFluxograma(null);
  };

  const copiar = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    }
  };

  return (
    <div className="dl-playground not-content" data-linguagem={linguagemAtual}>
      <div className="dl-playground-header">
        <div className="dl-playground-title-group">
          <span className="dl-playground-badge">{ROTULOS_LINGUAGEM[linguagemAtual]}</span>
          {titulo && <span className="dl-playground-title">{titulo}</span>}
        </div>
        <div className="dl-playground-actions">
          {mostrarSeletorDialeto && (
            <select
              className="dl-playground-select"
              value={linguagemAtual}
              onChange={(e) => setLinguagemAtual(e.target.value as LinguagemPlayground)}
              aria-label="Selecionar dialeto"
            >
              <option value="delegua">Delégua</option>
              <option value="pitugues">Pituguês</option>
              <option value="tenda">Tenda</option>
              <option value="egua-classico">Égua Clássico</option>
              <option value="prisma">Prisma</option>
              <option value="portugol-ipt">Portugol IPT</option>
            </select>
          )}
          {(linguagemAtual === 'delegua' || linguagemAtual === 'liquido') && (
            <>
              <button
                type="button"
                className="dl-btn dl-btn-secondary"
                onClick={() => void formatar()}
                title="Formatar código (Alt+Shift+F)"
              >
                Formatar
              </button>
              <button
                type="button"
                className="dl-btn dl-btn-secondary"
                onClick={() => void abrirFluxograma()}
                disabled={gerandoFluxograma}
                title="Gerar fluxograma Mermaid"
              >
                {gerandoFluxograma ? 'Gerando...' : 'Fluxograma'}
              </button>
            </>
          )}
          <button
            type="button"
            className="dl-btn dl-btn-secondary"
            onClick={copiar}
            title="Copiar código"
          >
            {copiado ? 'Copiado!' : 'Copiar'}
          </button>
          <button
            type="button"
            className="dl-btn dl-btn-secondary"
            onClick={restaurar}
            title="Restaurar exemplo original"
          >
            Restaurar
          </button>
          <button
            type="button"
            className="dl-btn dl-btn-primary"
            onClick={() => void executar()}
            disabled={executando}
            title="Executar código (Ctrl+Enter)"
          >
            {executando ? 'Executando...' : '▶ Executar'}
          </button>
        </div>
      </div>

      <div className="dl-playground-editor">
        <Editor
          height={`${altura}px`}
          language={obterLinguagemMonaco(linguagemAtual)}
          theme={temaEscuro ? 'vs-dark' : 'vs'}
          value={codigo}
          onChange={(valor) => setCodigo(valor ?? '')}
          onMount={handleEditorMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            detectIndentation: false,
            wordWrap: 'on',
            padding: { top: 10, bottom: 10 },
          }}
        />
      </div>

      {resultado && (
        <div className="dl-playground-output">
          <div className="dl-playground-output-bar">
            <span className={resultado.sucesso ? 'dl-status-ok' : 'dl-status-err'}>
              {resultado.sucesso ? '✓ Executado' : '✕ Erro'} ({resultado.duracaoMs} ms)
            </span>

            {(resultado.htmlGerado || resultado.sqlGerado) && (
              <div className="dl-tabs">
                <button
                  type="button"
                  className={`dl-tab ${abaAtiva === 'principal' ? 'dl-tab-active' : ''}`}
                  onClick={() => setAbaAtiva('principal')}
                >
                  {resultado.tabelaResultado ? 'Tabela' : 'Visualização'}
                </button>
                <button
                  type="button"
                  className={`dl-tab ${abaAtiva === 'codigo' ? 'dl-tab-active' : ''}`}
                  onClick={() => setAbaAtiva('codigo')}
                >
                  {resultado.cssGerado
                    ? 'CSS Gerado'
                    : resultado.htmlGerado
                      ? 'HTML Gerado'
                      : 'SQL ANSI'}
                </button>
              </div>
            )}
          </div>

          {resultado.erros.length > 0 && (
            <div className="dl-errors">
              {resultado.erros.map((erro, idx) => (
                <div key={idx} className="dl-error-item">
                  {erro.linha !== undefined && <strong>Linha {erro.linha}: </strong>}
                  <span>{erro.mensagem}</span>
                </div>
              ))}
            </div>
          )}

          {resultado.sucesso && resultado.respostaHttp && (
            <div className="dl-http-preview">
              <div className="dl-http-meta">
                <span>Status: <strong>{resultado.respostaHttp.status}</strong></span>
                <span>Tipo: <code>{resultado.respostaHttp.tipoConteudo}</code></span>
              </div>
              <pre className="dl-console">{resultado.respostaHttp.corpo || '(corpo vazio)'}</pre>
            </div>
          )}

          {resultado.sucesso && resultado.htmlGerado && abaAtiva === 'principal' && (
            <iframe
              className="dl-preview-frame"
              title="Visualização ao vivo"
              sandbox="allow-scripts"
              srcDoc={resultado.htmlGerado}
            />
          )}

          {resultado.sucesso && resultado.htmlGerado && abaAtiva === 'codigo' && (
            <pre className="dl-console">
              {resultado.cssGerado || resultado.htmlGerado}
            </pre>
          )}

          {resultado.sucesso && resultado.tabelaResultado && abaAtiva === 'principal' && (
            <div className="dl-table-wrap">
              {resultado.tabelaResultado.linhas.length === 0 ? (
                <div className="dl-console-empty">Consulta executada sem linhas retornadas.</div>
              ) : (
                <table className="dl-table">
                  <thead>
                    <tr>
                      {resultado.tabelaResultado.colunas.map((col) => (
                        <th key={col}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {resultado.tabelaResultado.linhas.map((linha, i) => (
                      <tr key={i}>
                        {resultado.tabelaResultado!.colunas.map((col) => (
                          <td key={col}>{String(linha[col] ?? '')}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {resultado.sucesso && resultado.sqlGerado && abaAtiva === 'codigo' && (
            <pre className="dl-console">{resultado.sqlGerado}</pre>
          )}

          {resultado.sucesso &&
            !resultado.htmlGerado &&
            !resultado.tabelaResultado &&
            !resultado.respostaHttp && (
              <pre className="dl-console">
                {resultado.saidas.length > 0
                  ? resultado.saidas.join('\n')
                  : '(execução concluída sem saída no console)'}
              </pre>
            )}
        </div>
      )}

      {fluxograma && (
        <div className="dl-playground-output">
          <div className="dl-playground-output-bar">
            <span className={fluxograma.erro ? 'dl-status-err' : 'dl-status-ok'}>
              {fluxograma.erro ? '✕ Erro no fluxograma' : '◈ Fluxograma (Mermaid)'}
            </span>
            <div className="dl-tabs">
              {!fluxograma.erro && (
                <>
                  <button
                    type="button"
                    className={`dl-tab ${abaFluxograma === 'diagrama' ? 'dl-tab-active' : ''}`}
                    onClick={() => setAbaFluxograma('diagrama')}
                  >
                    Diagrama
                  </button>
                  <button
                    type="button"
                    className={`dl-tab ${abaFluxograma === 'codigo' ? 'dl-tab-active' : ''}`}
                    onClick={() => setAbaFluxograma('codigo')}
                  >
                    Código Mermaid
                  </button>
                </>
              )}
              <button
                type="button"
                className="dl-tab"
                onClick={() => setFluxograma(null)}
              >
                Fechar
              </button>
            </div>
          </div>

          {fluxograma.erro && (
            <div className="dl-errors">{fluxograma.erro}</div>
          )}

          {!fluxograma.erro && abaFluxograma === 'diagrama' && fluxograma.svg && (
            <div
              className="dl-mermaid-wrap"
              dangerouslySetInnerHTML={{ __html: fluxograma.svg }}
            />
          )}

          {!fluxograma.erro && abaFluxograma === 'codigo' && fluxograma.mermaid && (
            <pre className="dl-console">{fluxograma.mermaid}</pre>
          )}
        </div>
      )}
    </div>
  );
};

export default Playground;
