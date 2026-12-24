import { AvaliadorSintatico } from '@designliquido/foles/avaliador-sintatico';
import { Lexador } from '@designliquido/foles/lexador';
import { Resolvedor } from '@designliquido/foles/resolvedores';
import { Tradutor } from '@designliquido/foles/tradutores/tradutor';
import { AvaliadorSintaticoLmht } from '@designliquido/lmht-js/fontes/avaliador-sintatico/avaliador-sintatico-lmht';
import { LexadorLmht } from '@designliquido/lmht-js/fontes/lexador/lexador-lmht';
import { TradutorHtml } from '@designliquido/lmht-js/fontes/tradutores/tradutor-html';

import type { ErroExecucao, ResultadoExecucao } from './types';

const importadorVazio = {
  lexador: new Lexador(),
  importar: () => {
    throw new Error('Importação de arquivos externos não está disponível no navegador.');
  },
};

const LMHT_PADRAO_FOLES = `<lmht>
  <cabeça>
    <título>Exemplo FolEs</título>
  </cabeça>
  <corpo>
    <h1>Título Principal</h1>
    <p>Este parágrafo está estilizado com FolEs.</p>
    <p class="destaque">Parágrafo com a classe "destaque".</p>
    <botão id="acao">Clique aqui</botão>
  </corpo>
</lmht>`;

export function executarLmht(codigoLmht: string): ResultadoExecucao {
  const inicio = performance.now();
  try {
    const lexador = new LexadorLmht();
    const avaliador = new AvaliadorSintaticoLmht();
    const tradutor = new TradutorHtml();

    const { tokens } = lexador.mapear(codigoLmht);
    const { arvore, erros } = avaliador.analisar(tokens);

    if (erros?.length) {
      return {
        sucesso: false,
        saidas: [],
        erros: erros.map((e: any) => ({
          linha: e.linha,
          mensagem: e.mensagem ?? String(e),
          tipo: 'sintatico',
        })),
        duracaoMs: Math.round(performance.now() - inicio),
      };
    }

    const htmlGerado = tradutor.traduzir(arvore);
    return {
      sucesso: true,
      saidas: [htmlGerado],
      htmlGerado,
      erros: [],
      duracaoMs: Math.round(performance.now() - inicio),
    };
  } catch (err) {
    return {
      sucesso: false,
      saidas: [],
      erros: [{ mensagem: err instanceof Error ? err.message : String(err), tipo: 'execucao' }],
      duracaoMs: Math.round(performance.now() - inicio),
    };
  }
}

export function executarFoles(
  codigoFoles: string,
  codigoLmhtAuxiliar?: string,
): ResultadoExecucao {
  const inicio = performance.now();
  try {
    const lexador = new Lexador();
    const avaliador = new AvaliadorSintatico(importadorVazio as any);
    const tradutor = new Tradutor();
    const resolvedor = new Resolvedor();

    const resultadoLexador = lexador.mapear(codigoFoles.split('\n'));
    const declaracoes = avaliador.analisar(resultadoLexador.simbolos);

    if (avaliador.erros?.length) {
      const erros: ErroExecucao[] = avaliador.erros.map((e: any) => ({
        linha: e.simbolo?.linha ?? e.linha,
        mensagem: e.mensagem ?? String(e),
        tipo: 'sintatico',
      }));
      return {
        sucesso: false,
        saidas: [],
        erros,
        duracaoMs: Math.round(performance.now() - inicio),
      };
    }

    const blocos = tradutor.traduzir(declaracoes);
    const cssGerado = resolvedor.resolver(blocos);

    const lmhtFonte = codigoLmhtAuxiliar?.trim() || LMHT_PADRAO_FOLES;
    const resultadoHtml = executarLmht(lmhtFonte);
    const corpoHtml = resultadoHtml.htmlGerado || lmhtFonte;

    const htmlGerado = corpoHtml.includes('</head>')
      ? corpoHtml.replace('</head>', `<style>\n${cssGerado}\n</style>\n</head>`)
      : `<!DOCTYPE html><html><head><meta charset="utf-8"><style>\n${cssGerado}\n</style></head><body>\n${corpoHtml}\n</body></html>`;

    return {
      sucesso: true,
      saidas: [cssGerado],
      cssGerado,
      htmlGerado,
      erros: [],
      duracaoMs: Math.round(performance.now() - inicio),
    };
  } catch (err) {
    return {
      sucesso: false,
      saidas: [],
      erros: [{ mensagem: err instanceof Error ? err.message : String(err), tipo: 'execucao' }],
      duracaoMs: Math.round(performance.now() - inicio),
    };
  }
}
