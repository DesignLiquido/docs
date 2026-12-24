import { AvaliadorSintatico, Interpretador, Lexador } from '@designliquido/delegua';
import type { Importar, ImportarComoConstruto, Literal, SimboloInterface } from '@designliquido/delegua';
import { ErroEmTempoDeExecucao } from '@designliquido/delegua/excecoes';
import { DeleguaModulo, FuncaoPadrao } from '@designliquido/delegua/interpretador/estruturas';

export const DJ_LARGURA_TELA = 32;
export const DJ_ALTURA_TELA = 28;
export const DJ_TAMANHO_CELULA = 8;

export const BOTOES = {
  CIMA: 1,
  BAIXO: 2,
  ESQUERDA: 4,
  DIREITA: 8,
  A: 16,
  B: 32,
  INICIAR: 64,
} as const;

export const DJ_PALETA: readonly string[] = [
  '#000000', // 0 preto
  '#ffffff', // 1 branco
  '#888888', // 2 cinza
  '#444444', // 3 cinza escuro
  '#e04040', // 4 vermelho
  '#f09030', // 5 laranja
  '#f0e040', // 6 amarelo
  '#60c848', // 7 verde
  '#287838', // 8 verde escuro
  '#48c8dc', // 9 ciano
  '#3860e0', // 10 azul
  '#202868', // 11 azul escuro
  '#a858d8', // 12 roxo
  '#e878b8', // 13 rosa
  '#906038', // 14 marrom
  '#e8d0a8', // 15 bege
];

export interface ControleJogo {
  parar: () => void;
  definirBotao: (mascara: number, pressionado: boolean) => void;
}

class InterpretadorJogos extends Interpretador {
  private moduloJogos: DeleguaModulo;

  constructor(moduloJogos: DeleguaModulo, funcaoSaida: (texto: unknown) => void) {
    super('', false, funcaoSaida, funcaoSaida);
    this.moduloJogos = moduloJogos;
  }

  protected async logicaComumImportar(caminho: Literal, linha: number): Promise<DeleguaModulo> {
    if (String(caminho.valor) === 'jogos') {
      return Promise.resolve(this.moduloJogos);
    }
    throw new ErroEmTempoDeExecucao(
      { hashArquivo: -1, linha } as SimboloInterface,
      `Biblioteca "${String(caminho.valor)}" não disponível no simulador de jogos.`,
      linha,
    );
  }

  override async visitarDeclaracaoImportar(declaracao: Importar): Promise<DeleguaModulo> {
    const caminhoResolvido = declaracao.caminho as Literal;
    const modulo = await this.logicaComumImportar(caminhoResolvido, declaracao.linha);
    if (declaracao.simboloTudo !== null) {
      this.pilhaEscoposExecucao.definirVariavel(declaracao.simboloTudo.lexema, modulo);
    }
    return modulo;
  }

  override async visitarExpressaoImportar(expressao: ImportarComoConstruto): Promise<DeleguaModulo> {
    const caminhoResolvido = expressao.caminho as Literal;
    return this.logicaComumImportar(caminhoResolvido, expressao.linha);
  }
}

export async function iniciarJogoCanvas(
  codigo: string,
  canvas: HTMLCanvasElement,
  onErro: (mensagem: string) => void,
  onFim: () => void,
): Promise<ControleJogo> {
  const ctx = canvas.getContext('2d');
  const cores: number[] = new Array(DJ_LARGURA_TELA * DJ_ALTURA_TELA).fill(0);
  const textos: string[] = new Array(DJ_LARGURA_TELA * DJ_ALTURA_TELA).fill('');

  let botoesAtuais = 0;
  let botoesAnteriores = 0;
  let quadro = 0;
  let parado = false;

  const renderizar = () => {
    if (!ctx) return;
    ctx.fillStyle = DJ_PALETA[0];
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = 'bold 8px monospace';
    ctx.textBaseline = 'top';

    for (let y = 0; y < DJ_ALTURA_TELA; y++) {
      for (let x = 0; x < DJ_LARGURA_TELA; x++) {
        const idx = y * DJ_LARGURA_TELA + x;
        const corIdx = cores[idx] & 15;
        if (corIdx !== 0) {
          ctx.fillStyle = DJ_PALETA[corIdx];
          ctx.fillRect(x * DJ_TAMANHO_CELULA, y * DJ_TAMANHO_CELULA, DJ_TAMANHO_CELULA, DJ_TAMANHO_CELULA);
        }
        const ch = textos[idx];
        if (ch) {
          ctx.fillStyle = DJ_PALETA[1];
          ctx.fillText(ch, x * DJ_TAMANHO_CELULA + 1, y * DJ_TAMANHO_CELULA);
        }
      }
    }
  };

  const moduloJogos = new DeleguaModulo('jogos');
  moduloJogos.componentes['LARGURA_TELA'] = DJ_LARGURA_TELA;
  moduloJogos.componentes['ALTURA_TELA'] = DJ_ALTURA_TELA;
  moduloJogos.componentes['BOTAO_CIMA'] = BOTOES.CIMA;
  moduloJogos.componentes['BOTAO_BAIXO'] = BOTOES.BAIXO;
  moduloJogos.componentes['BOTAO_ESQUERDA'] = BOTOES.ESQUERDA;
  moduloJogos.componentes['BOTAO_DIREITA'] = BOTOES.DIREITA;
  moduloJogos.componentes['BOTAO_A'] = BOTOES.A;
  moduloJogos.componentes['BOTAO_B'] = BOTOES.B;
  moduloJogos.componentes['BOTAO_INICIAR'] = BOTOES.INICIAR;

  moduloJogos.componentes['limparTela'] = new FuncaoPadrao(0, () => {
    cores.fill(0);
    textos.fill('');
  });

  moduloJogos.componentes['desenharCelula'] = new FuncaoPadrao(
    3,
    (_v: unknown, xRaw: number, yRaw: number, corRaw: number) => {
      const x = Math.trunc(Number(xRaw));
      const y = Math.trunc(Number(yRaw));
      if (x >= 0 && x < DJ_LARGURA_TELA && y >= 0 && y < DJ_ALTURA_TELA) {
        cores[y * DJ_LARGURA_TELA + x] = Math.trunc(Number(corRaw)) & 15;
      }
    },
  );

  const escreverTextoNaGrade = (xRaw: number, yRaw: number, texto: string) => {
    let x = Math.trunc(Number(xRaw));
    const y = Math.trunc(Number(yRaw));
    if (y < 0 || y >= DJ_ALTURA_TELA) return;
    for (const ch of texto) {
      if (x >= 0 && x < DJ_LARGURA_TELA) {
        textos[y * DJ_LARGURA_TELA + x] = ch;
      }
      x++;
    }
  };

  moduloJogos.componentes['desenharTexto'] = new FuncaoPadrao(
    3,
    (_v: unknown, xRaw: number, yRaw: number, textoRaw: unknown) => {
      escreverTextoNaGrade(xRaw, yRaw, String(textoRaw ?? ''));
    },
  );

  moduloJogos.componentes['desenharNumero'] = new FuncaoPadrao(
    3,
    (_v: unknown, xRaw: number, yRaw: number, numRaw: number) => {
      escreverTextoNaGrade(xRaw, yRaw, String(Math.trunc(Number(numRaw))));
    },
  );

  moduloJogos.componentes['criarVetor'] = new FuncaoPadrao(
    2,
    (_v: unknown, tamanhoRaw: number, valorInicial: unknown) => {
      const n = Math.max(0, Math.trunc(Number(tamanhoRaw)));
      return new Array(n).fill(valorInicial ?? 0);
    },
  );

  moduloJogos.componentes['botao'] = new FuncaoPadrao(1, (_v: unknown, maskRaw: number) => {
    return (botoesAtuais & Math.trunc(Number(maskRaw))) !== 0;
  });

  moduloJogos.componentes['botaoPressionado'] = new FuncaoPadrao(1, (_v: unknown, maskRaw: number) => {
    const mask = Math.trunc(Number(maskRaw));
    return (botoesAtuais & mask) !== 0 && (botoesAnteriores & mask) === 0;
  });

  moduloJogos.componentes['quadroAtual'] = new FuncaoPadrao(0, () => quadro & 0xffff);

  moduloJogos.componentes['esperarQuadro'] = new FuncaoPadrao(0, async () => {
    renderizar();
    botoesAnteriores = botoesAtuais;
    quadro++;
    await new Promise<void>((resolve) => {
      if (typeof requestAnimationFrame !== 'undefined') {
        requestAnimationFrame(() => resolve());
      } else {
        setTimeout(resolve, 16);
      }
    });
    if (parado) {
      throw new Error('__JOGO_PARADO__');
    }
  });

  const controle: ControleJogo = {
    parar: () => {
      parado = true;
    },
    definirBotao: (mascara: number, pressionado: boolean) => {
      if (pressionado) {
        botoesAtuais |= mascara;
      } else {
        botoesAtuais &= ~mascara;
      }
    },
  };

  const lexador = new Lexador();
  const avaliador = new AvaliadorSintatico();
  const interpretador = new InterpretadorJogos(moduloJogos, () => {});
  interpretador.funcaoVerificarIteracao = async () => {
    if (parado) {
      throw new Error('__JOGO_PARADO__');
    }
  };

  const rLex = lexador.mapear(codigo.split('\n'), -1);
  if (rLex.erros?.length) {
    onErro(rLex.erros[0].mensagem ?? 'Erro léxico');
    onFim();
    return controle;
  }

  const rAv = await avaliador.analisar(rLex, -1);
  if (rAv.erros?.length) {
    onErro(rAv.erros[0].mensagem ?? 'Erro sintático');
    onFim();
    return controle;
  }

  void interpretador
    .interpretar(rAv.declaracoes, false)
    .then((res) => {
      if (!parado && res.erros?.length) {
        const msg = res.erros[0]?.erroInterno?.message || res.erros[0]?.mensagem || String(res.erros[0]);
        if (!msg.includes('__JOGO_PARADO__')) {
          onErro(msg);
        }
      }
    })
    .catch((err) => {
      const msg = err instanceof Error ? err.message : String(err);
      if (!parado && !msg.includes('__JOGO_PARADO__')) {
        onErro(msg);
      }
    })
    .finally(() => {
      onFim();
    });

  return controle;
}
