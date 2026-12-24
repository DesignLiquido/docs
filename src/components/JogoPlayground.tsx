import React, { useCallback, useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';

import type { ControleJogo } from '../runners/jogos-runner';
import { registrarLinguagensMonaco } from './monaco-delegua';

export interface JogoPlaygroundProps {
  codigoInicial: string;
  titulo?: string;
  alturaEditor?: number;
}

const BOTOES = {
  CIMA: 1,
  BAIXO: 2,
  ESQUERDA: 4,
  DIREITA: 8,
  A: 16,
  B: 32,
  INICIAR: 64,
} as const;

function teclaParaBotao(key: string): number | null {
  switch (key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      return BOTOES.CIMA;
    case 'ArrowDown':
    case 's':
    case 'S':
      return BOTOES.BAIXO;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      return BOTOES.ESQUERDA;
    case 'ArrowRight':
    case 'd':
    case 'D':
      return BOTOES.DIREITA;
    case 'z':
    case 'Z':
    case 'j':
    case 'J':
    case ' ':
      return BOTOES.A;
    case 'x':
    case 'X':
    case 'k':
    case 'K':
      return BOTOES.B;
    case 'Enter':
      return BOTOES.INICIAR;
    default:
      return null;
  }
}

export const JogoPlayground: React.FC<JogoPlaygroundProps> = ({
  codigoInicial,
  titulo = 'Simulador delegua-c-jogos',
  alturaEditor = 340,
}) => {
  const codigoLimpo = codigoInicial.trim();
  const [codigo, setCodigo] = useState(codigoLimpo);
  const [rodando, setRodando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controleRef = useRef<ControleJogo | null>(null);
  const codigoRef = useRef(codigo);
  codigoRef.current = codigo;

  const parar = useCallback(() => {
    controleRef.current?.parar();
    controleRef.current = null;
    setRodando(false);
  }, []);

  const iniciar = useCallback(async () => {
    if (!canvasRef.current) return;
    parar();
    setErro(null);
    setRodando(true);
    try {
      const { iniciarJogoCanvas } = await import('../runners/jogos-runner');
      const controle = await iniciarJogoCanvas(
        codigoRef.current,
        canvasRef.current,
        (msg) => setErro(msg),
        () => setRodando(false),
      );
      controleRef.current = controle;
      canvasRef.current.focus();
    } catch (err) {
      setErro(err instanceof Error ? err.message : String(err));
      setRodando(false);
    }
  }, [parar]);

  useEffect(() => {
    return () => {
      controleRef.current?.parar();
    };
  }, []);

  const handleEditorMount: OnMount = (_editor, monaco) => {
    registrarLinguagensMonaco(monaco);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const botao = teclaParaBotao(e.key);
    if (botao !== null) {
      e.preventDefault();
      controleRef.current?.definirBotao(botao, true);
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const botao = teclaParaBotao(e.key);
    if (botao !== null) {
      e.preventDefault();
      controleRef.current?.definirBotao(botao, false);
    }
  };

  const segurarBotao = (mascara: number, ativo: boolean) => {
    controleRef.current?.definirBotao(mascara, ativo);
  };

  const [temaEscuro, setTemaEscuro] = useState(true);
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const atualizar = () => setTemaEscuro(document.documentElement.dataset.theme !== 'light');
    atualizar();
    const obs = new MutationObserver(atualizar);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="dl-playground not-content">
      <div className="dl-playground-header">
        <div className="dl-playground-title-group">
          <span className="dl-playground-badge">delegua-c-jogos</span>
          <span className="dl-playground-title">{titulo}</span>
        </div>
        <div className="dl-playground-actions">
          <button
            type="button"
            className="dl-btn dl-btn-secondary"
            onClick={() => {
              parar();
              setCodigo(codigoLimpo);
              setErro(null);
            }}
          >
            Restaurar
          </button>
          {rodando ? (
            <button type="button" className="dl-btn dl-btn-secondary" onClick={parar}>
              ■ Parar
            </button>
          ) : (
            <button type="button" className="dl-btn dl-btn-primary" onClick={() => void iniciar()}>
              ▶ Jogar no Navegador
            </button>
          )}
        </div>
      </div>

      <div className="dl-jogo-layout">
        <div className="dl-jogo-canvas-col">
          <canvas
            ref={canvasRef}
            width={256}
            height={224}
            tabIndex={0}
            className="dl-jogo-canvas"
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
          />
          <p className="dl-jogo-dica">
            Clique na tela do jogo e use <strong>Setas / WASD</strong>, <strong>Enter</strong> (INICIAR), <strong>Z / Espaço</strong> (A), <strong>X</strong> (B).
          </p>
          <div className="dl-gamepad">
            <div className="dl-dpad">
              <button
                type="button"
                className="dl-pad-btn dl-pad-up"
                onMouseDown={() => segurarBotao(BOTOES.CIMA, true)}
                onMouseUp={() => segurarBotao(BOTOES.CIMA, false)}
                onMouseLeave={() => segurarBotao(BOTOES.CIMA, false)}
                onTouchStart={() => segurarBotao(BOTOES.CIMA, true)}
                onTouchEnd={() => segurarBotao(BOTOES.CIMA, false)}
              >
                ▲
              </button>
              <button
                type="button"
                className="dl-pad-btn dl-pad-left"
                onMouseDown={() => segurarBotao(BOTOES.ESQUERDA, true)}
                onMouseUp={() => segurarBotao(BOTOES.ESQUERDA, false)}
                onMouseLeave={() => segurarBotao(BOTOES.ESQUERDA, false)}
                onTouchStart={() => segurarBotao(BOTOES.ESQUERDA, true)}
                onTouchEnd={() => segurarBotao(BOTOES.ESQUERDA, false)}
              >
                ◀
              </button>
              <button
                type="button"
                className="dl-pad-btn dl-pad-right"
                onMouseDown={() => segurarBotao(BOTOES.DIREITA, true)}
                onMouseUp={() => segurarBotao(BOTOES.DIREITA, false)}
                onMouseLeave={() => segurarBotao(BOTOES.DIREITA, false)}
                onTouchStart={() => segurarBotao(BOTOES.DIREITA, true)}
                onTouchEnd={() => segurarBotao(BOTOES.DIREITA, false)}
              >
                ▶
              </button>
              <button
                type="button"
                className="dl-pad-btn dl-pad-down"
                onMouseDown={() => segurarBotao(BOTOES.BAIXO, true)}
                onMouseUp={() => segurarBotao(BOTOES.BAIXO, false)}
                onMouseLeave={() => segurarBotao(BOTOES.BAIXO, false)}
                onTouchStart={() => segurarBotao(BOTOES.BAIXO, true)}
                onTouchEnd={() => segurarBotao(BOTOES.BAIXO, false)}
              >
                ▼
              </button>
            </div>
            <div className="dl-pad-actions">
              <button
                type="button"
                className="dl-btn dl-btn-secondary"
                onMouseDown={() => segurarBotao(BOTOES.INICIAR, true)}
                onMouseUp={() => segurarBotao(BOTOES.INICIAR, false)}
                onMouseLeave={() => segurarBotao(BOTOES.INICIAR, false)}
                onTouchStart={() => segurarBotao(BOTOES.INICIAR, true)}
                onTouchEnd={() => segurarBotao(BOTOES.INICIAR, false)}
              >
                INICIAR
              </button>
              <button
                type="button"
                className="dl-btn dl-btn-secondary"
                onMouseDown={() => segurarBotao(BOTOES.B, true)}
                onMouseUp={() => segurarBotao(BOTOES.B, false)}
                onMouseLeave={() => segurarBotao(BOTOES.B, false)}
                onTouchStart={() => segurarBotao(BOTOES.B, true)}
                onTouchEnd={() => segurarBotao(BOTOES.B, false)}
              >
                B
              </button>
              <button
                type="button"
                className="dl-btn dl-btn-primary"
                onMouseDown={() => segurarBotao(BOTOES.A, true)}
                onMouseUp={() => segurarBotao(BOTOES.A, false)}
                onMouseLeave={() => segurarBotao(BOTOES.A, false)}
                onTouchStart={() => segurarBotao(BOTOES.A, true)}
                onTouchEnd={() => segurarBotao(BOTOES.A, false)}
              >
                A
              </button>
            </div>
          </div>
          {erro && <div className="dl-errors">{erro}</div>}
        </div>

        <div className="dl-jogo-editor-col">
          <Editor
            height={`${alturaEditor}px`}
            language="delegua"
            theme={temaEscuro ? 'vs-dark' : 'vs'}
            value={codigo}
            onChange={(v) => setCodigo(v ?? '')}
            onMount={handleEditorMount}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
              insertSpaces: true,
              detectIndentation: false,
              padding: { top: 8, bottom: 8 },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default JogoPlayground;
