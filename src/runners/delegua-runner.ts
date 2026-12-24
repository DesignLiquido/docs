import {
  AvaliadorSintatico,
  FormatadorDelegua,
  Interpretador,
  Lexador,
  TradutorMermaidJs,
} from '@designliquido/delegua';
import {
  LexadorEguaClassico,
  LexadorPitugues,
  LexadorPortugolIpt,
  LexadorPrisma,
  LexadorTenda,
} from '@designliquido/delegua/lexador/dialetos';
import {
  AvaliadorSintaticoEguaClassico,
  AvaliadorSintaticoPitugues,
  AvaliadorSintaticoPortugolIpt,
  AvaliadorSintaticoPrisma,
  AvaliadorSintaticoTenda,
} from '@designliquido/delegua/avaliador-sintatico/dialetos';
import { InterpretadorEguaClassico } from '@designliquido/delegua/interpretador/dialetos/egua-classico';
import { InterpretadorPitugues } from '@designliquido/delegua/interpretador/dialetos/pitugues';
import { InterpretadorPortugolIpt } from '@designliquido/delegua/interpretador/dialetos/portugol-ipt';
import { InterpretadorPrisma } from '@designliquido/delegua/interpretador/dialetos/prisma';
import { InterpretadorTenda } from '@designliquido/delegua/interpretador/dialetos/tenda';
import { DeleguaModulo, FuncaoPadrao } from '@designliquido/delegua/interpretador/estruturas';
import { InformacaoElementoSintatico } from '@designliquido/delegua/informacao-elemento-sintatico';
import type { Importar, ImportarComoConstruto, Literal, SimboloInterface } from '@designliquido/delegua';
import { ErroEmTempoDeExecucao } from '@designliquido/delegua/excecoes';

import * as brasil from '@designliquido/delegua-brasil';
import * as criptografia from '@designliquido/delegua-criptografia';
import * as estatistica from '@designliquido/delegua-estatistica';
import * as fisica from '@designliquido/delegua-fisica';
import * as json from '@designliquido/delegua-json';
import * as matematica from '@designliquido/delegua-matematica';
import * as tempo from '@designliquido/delegua-tempo';
import { ObjetoData } from '@designliquido/delegua-tempo/objeto-data';

import type { ErroExecucao, LinguagemPlayground, ResultadoExecucao } from './types';

class InterpretadorNavegador extends Interpretador {
  protected async logicaComumImportar(caminho: Literal, linha: number): Promise<DeleguaModulo> {
    const nome = String(caminho.valor);
    const bibliotecasSuportadas = [
      'brasil',
      'criptografia',
      'estatistica',
      'fisica',
      'json',
      'matematica',
      'tempo',
    ];

    if (bibliotecasSuportadas.includes(nome)) {
      const variavelDoModulo = this.pilhaEscoposExecucao.obterVariavelPorNome(nome);
      return Promise.resolve(variavelDoModulo.valor as DeleguaModulo);
    }

    throw new ErroEmTempoDeExecucao(
      { hashArquivo: -1, linha } as SimboloInterface,
      `Biblioteca "${nome}" não está disponível no navegador. Bibliotecas disponíveis: ${bibliotecasSuportadas.join(', ')}, testes.`,
      linha,
    );
  }

  override async visitarDeclaracaoImportar(declaracao: Importar): Promise<DeleguaModulo> {
    const caminhoResolvido = declaracao.caminho as Literal;
    if (String(caminhoResolvido.valor) === 'testes') {
      return super.visitarDeclaracaoImportar(declaracao);
    }

    const modulo = await this.logicaComumImportar(
      caminhoResolvido,
      declaracao.linha,
    );

    if (declaracao.simboloTudo !== null) {
      this.pilhaEscoposExecucao.definirVariavel(declaracao.simboloTudo.lexema, modulo);
    } else if (declaracao.elementosImportacao) {
      for (const elemento of declaracao.elementosImportacao) {
        const componente = modulo.componentes[elemento.lexema];
        if (componente !== undefined) {
          this.pilhaEscoposExecucao.definirVariavel(elemento.lexema, componente);
        }
      }
    }

    return modulo;
  }

  override async visitarExpressaoImportar(expressao: ImportarComoConstruto): Promise<DeleguaModulo> {
    const caminhoResolvido = expressao.caminho as Literal;
    if (String(caminhoResolvido.valor) === 'testes') {
      return super.visitarExpressaoImportar(expressao);
    }
    return this.logicaComumImportar(caminhoResolvido, expressao.linha);
  }
}

function montarModulo(
  moduloDelegua: DeleguaModulo,
  ...modulosNode: Record<string, unknown>[]
): DeleguaModulo {
  for (const moduloNode of modulosNode) {
    for (const chave of Object.keys(moduloNode)) {
      const valor = moduloNode[chave];
      if (typeof valor === 'function') {
        moduloDelegua.componentes[chave] = new FuncaoPadrao(valor.length, valor);
      } else {
        moduloDelegua.componentes[chave] = valor;
      }
    }
  }
  return moduloDelegua;
}

function registrarBibliotecasPadrao(
  interpretador: Interpretador,
  avaliadorSintatico: AvaliadorSintatico,
) {
  const bibliotecas: Record<string, Record<string, unknown>[]> = {
    brasil: [brasil as Record<string, unknown>],
    criptografia: [criptografia as Record<string, unknown>],
    estatistica: [estatistica as Record<string, unknown>],
    fisica: [fisica as Record<string, unknown>],
    json: [json as Record<string, unknown>],
    matematica: [matematica as Record<string, unknown>],
    tempo: [tempo as Record<string, unknown>, { ObjetoData }],
  };

  for (const [nomeModulo, modulosNode] of Object.entries(bibliotecas)) {
    const modulo = montarModulo(new DeleguaModulo(nomeModulo), ...modulosNode);
    interpretador.pilhaEscoposExecucao.definirVariavel(nomeModulo, modulo);

    const avaliadorAny = avaliadorSintatico as unknown as {
      tiposDefinidosEmCodigo?: Record<string, string>;
      primitivasConhecidas?: Record<string, Record<string, InformacaoElementoSintatico>>;
    };

    if (avaliadorAny.tiposDefinidosEmCodigo) {
      avaliadorAny.tiposDefinidosEmCodigo[nomeModulo] = 'módulo';
    }
    if (avaliadorAny.primitivasConhecidas) {
      avaliadorAny.primitivasConhecidas[nomeModulo] = {};
      for (const nomeComponente of Object.keys(modulo.componentes)) {
        avaliadorAny.primitivasConhecidas[nomeModulo][nomeComponente] =
          new InformacaoElementoSintatico(nomeComponente, 'qualquer', true, []);
      }
    }
  }
}

function formatarErro(err: unknown, tipo: ErroExecucao['tipo']): ErroExecucao {
  if (err && typeof err === 'object') {
    const e = err as Record<string, unknown>;
    const linha =
      typeof e.linha === 'number'
        ? e.linha
        : e.simbolo && typeof (e.simbolo as Record<string, unknown>).linha === 'number'
          ? ((e.simbolo as Record<string, unknown>).linha as number)
          : undefined;
    const mensagem =
      typeof e.mensagem === 'string'
        ? e.mensagem
        : typeof e.message === 'string'
          ? e.message
          : String(err);
    return { linha, mensagem, tipo };
  }
  return { mensagem: String(err), tipo };
}

export async function executarDelegua(
  codigo: string,
  dialeto: LinguagemPlayground = 'delegua',
): Promise<ResultadoExecucao> {
  const inicio = performance.now();
  const saidas: string[] = [];

  const funcaoDeSaida = (texto: unknown) => {
    saidas.push(String(texto));
  };

  try {
    let lexador: { mapear: (linhas: string[], hashArquivo: number) => any };
    let avaliadorSintatico: { analisar: (retornoLexador: any, hashArquivo: number) => Promise<any> | any };
    let interpretador: any;

    switch (dialeto) {
      case 'pitugues':
        lexador = new LexadorPitugues();
        avaliadorSintatico = new AvaliadorSintaticoPitugues();
        interpretador = new InterpretadorPitugues('', false, funcaoDeSaida, funcaoDeSaida);
        break;
      case 'tenda':
        lexador = new LexadorTenda();
        avaliadorSintatico = new AvaliadorSintaticoTenda();
        interpretador = new InterpretadorTenda('', false, funcaoDeSaida, funcaoDeSaida);
        break;
      case 'egua-classico':
        lexador = new LexadorEguaClassico();
        avaliadorSintatico = new AvaliadorSintaticoEguaClassico();
        interpretador = new InterpretadorEguaClassico('', false, funcaoDeSaida, funcaoDeSaida);
        break;
      case 'prisma':
        lexador = new LexadorPrisma();
        avaliadorSintatico = new AvaliadorSintaticoPrisma();
        interpretador = new InterpretadorPrisma('', false, funcaoDeSaida, funcaoDeSaida);
        break;
      case 'portugol-ipt':
        lexador = new LexadorPortugolIpt();
        avaliadorSintatico = new AvaliadorSintaticoPortugolIpt();
        interpretador = new InterpretadorPortugolIpt('', false, funcaoDeSaida, funcaoDeSaida);
        break;
      case 'delegua':
      default: {
        lexador = new Lexador();
        const avaliadorDelegua = new AvaliadorSintatico();
        const interpretadorDelegua = new InterpretadorNavegador(
          '',
          false,
          funcaoDeSaida,
          funcaoDeSaida,
        );
        registrarBibliotecasPadrao(interpretadorDelegua, avaliadorDelegua);
        avaliadorSintatico = avaliadorDelegua;
        interpretador = interpretadorDelegua;
        break;
      }
    }

    if (interpretador) {
      interpretador.interfaceEntradaSaida = {
        question: (mensagem: string, callback: (resposta: string) => void) => {
          const resposta =
            typeof window !== 'undefined' ? (window.prompt(mensagem) ?? '') : '';
          callback(resposta);
        },
      };
    }

    const linhas = codigo.split('\n');
    const resultadoLexador = lexador.mapear(linhas, -1);
    if (resultadoLexador.erros?.length) {
      return {
        sucesso: false,
        saidas,
        erros: resultadoLexador.erros.map((e: unknown) => formatarErro(e, 'lexico')),
        duracaoMs: Math.round(performance.now() - inicio),
      };
    }

    const resultadoSintatico = await avaliadorSintatico.analisar(resultadoLexador, -1);
    if (resultadoSintatico.erros?.length) {
      return {
        sucesso: false,
        saidas,
        erros: resultadoSintatico.erros.map((e: unknown) => formatarErro(e, 'sintatico')),
        duracaoMs: Math.round(performance.now() - inicio),
      };
    }

    const resultadoInterpretador = await interpretador.interpretar(
      resultadoSintatico.declaracoes,
      false,
    );

    if (resultadoInterpretador.erros?.length) {
      return {
        sucesso: false,
        saidas,
        erros: resultadoInterpretador.erros.map((e: unknown) => formatarErro(e, 'execucao')),
        duracaoMs: Math.round(performance.now() - inicio),
      };
    }

    const resultadosTestes = (interpretador as {
      registroTestes?: {
        resultados?: Array<{
          nomeSuite: string;
          nomeTeste: string;
          status: 'passou' | 'falhou' | 'pulado';
          mensagemErro?: string;
          tempoMs: number;
        }>;
      };
    })?.registroTestes?.resultados;

    if (resultadosTestes && resultadosTestes.length > 0) {
      let passaram = 0;
      let falharam = 0;
      let pulados = 0;

      for (const r of resultadosTestes) {
        const prefixoSuite = r.nomeSuite ? `[${r.nomeSuite}] ` : '';
        if (r.status === 'passou') {
          passaram++;
          saidas.push(`✓ ${prefixoSuite}${r.nomeTeste} (${r.tempoMs} ms)`);
        } else if (r.status === 'falhou') {
          falharam++;
          saidas.push(`✕ ${prefixoSuite}${r.nomeTeste}: ${r.mensagemErro ?? 'falhou'}`);
        } else {
          pulados++;
          saidas.push(`○ ${prefixoSuite}${r.nomeTeste} (pulado)`);
        }
      }

      saidas.push(`\nResumo: ${passaram} passou, ${falharam} falhou, ${pulados} pulado`);
    }

    return {
      sucesso: true,
      saidas,
      erros: [],
      duracaoMs: Math.round(performance.now() - inicio),
    };
  } catch (err) {
    return {
      sucesso: false,
      saidas,
      erros: [formatarErro(err, 'execucao')],
      duracaoMs: Math.round(performance.now() - inicio),
    };
  }
}

export async function formatarDelegua(
  codigo: string,
  tamanhoIndentacao = 2,
): Promise<string> {
  const lexador = new Lexador();
  const avaliador = new AvaliadorSintatico();
  const resultadoLexador = lexador.mapear(codigo.split('\n'), -1);

  if (resultadoLexador.erros?.length) {
    return codigo;
  }

  const resultadoSintatico = await avaliador.analisar(resultadoLexador, -1);
  if (resultadoSintatico.erros?.length) {
    return codigo;
  }

  const formatador = new FormatadorDelegua('\n', tamanhoIndentacao);
  return formatador.formatar(resultadoSintatico.declaracoes);
}

function sanitizarNoMermaid(no: string): string {
  const trimmed = no.trim();
  const matchParen = trimmed.match(/^([A-Za-z0-9_]+)\(([\s\S]*)\)$/);
  if (matchParen) {
    const [, id, conteudo] = matchParen;
    if (!(conteudo.startsWith('"') && conteudo.endsWith('"')) && /[()[\]{}"]/.test(conteudo)) {
      const escapado = conteudo.replace(/"/g, '#quot;');
      return `${id}("${escapado}")`;
    }
    return trimmed;
  }

  const matchChave = trimmed.match(/^([A-Za-z0-9_]+)\{([\s\S]*)\}$/);
  if (matchChave) {
    const [, id, conteudo] = matchChave;
    if (!(conteudo.startsWith('"') && conteudo.endsWith('"')) && /[()[\]{}"]/.test(conteudo)) {
      const escapado = conteudo.replace(/"/g, '#quot;');
      return `${id}{"${escapado}"}`;
    }
    return trimmed;
  }

  return trimmed;
}

function sanitizarMermaid(mermaid: string): string {
  return mermaid
    .split('\n')
    .map((linha) => {
      const matchAresta = linha.match(/^(\s*)(.+?)(-->(?:\|[^|]*\|)?)(.+?)(;?)\s*$/);
      if (!matchAresta) return linha;
      const [, indent, origem, seta, destino, pontoVirgula] = matchAresta;
      return `${indent}${sanitizarNoMermaid(origem)}${seta}${sanitizarNoMermaid(destino)}${pontoVirgula}`;
    })
    .join('\n');
}

export async function gerarFluxogramaDelegua(
  codigo: string,
): Promise<{ mermaid?: string; erros: ErroExecucao[] }> {
  try {
    const lexador = new Lexador();
    const avaliador = new AvaliadorSintatico();
    const resultadoLexador = lexador.mapear(codigo.split('\n'), -1);

    if (resultadoLexador.erros?.length) {
      return {
        erros: resultadoLexador.erros.map((e: unknown) => formatarErro(e, 'lexico')),
      };
    }

    const resultadoSintatico = await avaliador.analisar(resultadoLexador, -1);
    if (resultadoSintatico.erros?.length) {
      return {
        erros: resultadoSintatico.erros.map((e: unknown) => formatarErro(e, 'sintatico')),
      };
    }

    const tradutor = new TradutorMermaidJs();
    const mermaidBruto = await tradutor.traduzir(resultadoSintatico.declaracoes);
    return { mermaid: sanitizarMermaid(mermaidBruto), erros: [] };
  } catch (err) {
    return {
      erros: [formatarErro(err, 'execucao')],
    };
  }
}
