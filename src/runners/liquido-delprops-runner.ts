import { analisar } from '@designliquido/delprops/dist/analisador';
import { validar } from '@designliquido/delprops/dist/validador';
import {
  aplicacao,
  arquetipo,
  autenticacao,
  dados,
  estilos,
  linguagem,
  roteador,
} from '@designliquido/delprops/dist/liquido';

import { executarDelegua } from './delegua-runner';
import type { ErroExecucao, ResultadoExecucao } from './types';

function montarEsquemasLiquido() {
  const mapa = new Map<string, any[]>();
  mapa.set('liquido.arquetipo', arquetipo);
  mapa.set('liquido.linguagem', linguagem);
  mapa.set('liquido.aplicacao', aplicacao);
  mapa.set('liquido.roteador', roteador);
  mapa.set('liquido.dados', dados);
  mapa.set('liquido.autenticacao', autenticacao);
  mapa.set('liquido.estilos', estilos);
  return mapa;
}

export function executarDelprops(codigo: string): ResultadoExecucao {
  const inicio = performance.now();
  try {
    const compreensao = analisar(codigo);
    const erros: ErroExecucao[] = (compreensao.erros || []).map((e) => ({
      linha: e.linha,
      mensagem: e.mensagem,
      tipo: 'sintatico',
    }));

    if (erros.length > 0) {
      return {
        sucesso: false,
        saidas: [],
        erros,
        duracaoMs: Math.round(performance.now() - inicio),
      };
    }

    const esquemas = montarEsquemasLiquido();
    const validacao = validar(compreensao.propriedades, esquemas);

    for (const err of validacao.erros || []) {
      erros.push({
        linha: err.linha,
        mensagem: `${err.chave}: ${err.mensagem}`,
        tipo: 'semantico',
      });
    }

    const saidas: string[] = [];
    for (const prop of compreensao.propriedades) {
      saidas.push(`${prop.chave} = ${prop.valor}`);
    }
    for (const aviso of validacao.avisos || []) {
      saidas.push(`[Aviso linha ${aviso.linha}] ${aviso.chave}: ${aviso.mensagem}`);
    }

    return {
      sucesso: erros.length === 0,
      saidas,
      dadosEstruturados: compreensao.propriedades,
      erros,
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

export async function executarLiquidoSimulado(
  codigoHandler: string,
  metodoHttp = 'GET',
  caminho = '/ola',
): Promise<ResultadoExecucao> {
  const inicio = performance.now();
  const preambulo = `
var __liquido_status = 200
var __liquido_tipo = "texto/simples"
var __liquido_corpo = ""

var requisicao = {
  "metodo": "${metodoHttp}",
  "caminho": "${caminho}",
  "parametros": {"nome": "Mundo"},
  "consulta": {"pagina": "1"},
  "corpo": {}
}

classe __LiquidoResposta {
  status(codigo) {
    __liquido_status = codigo
    retorna isto
  }

  enviar(conteudo) {
    __liquido_tipo = "texto/html"
    __liquido_corpo = texto(conteudo)
    retorna isto
  }

  json(objeto) {
    __liquido_tipo = "aplicacao/json"
    __liquido_corpo = texto(objeto)
    retorna isto
  }
}

var resposta = __LiquidoResposta()
`;

  const posambulo = `
escreva("__LIQUIDO_RESPOSTA__:" + texto(__liquido_status) + "|" + __liquido_tipo + "|" + __liquido_corpo)
`;

  const resultado = await executarDelegua(`${preambulo}\n${codigoHandler}\n${posambulo}`, 'delegua');
  const saidasFiltradas: string[] = [];
  let status = 200;
  let tipoConteudo = 'texto/simples';
  let corpo = '';

  for (const linha of resultado.saidas) {
    if (linha.startsWith('__LIQUIDO_RESPOSTA__:')) {
      const payload = linha.replace('__LIQUIDO_RESPOSTA__:', '');
      const [st, tp, ...rest] = payload.split('|');
      status = Number(st) || 200;
      tipoConteudo = tp || 'texto/simples';
      corpo = rest.join('|');
    } else {
      saidasFiltradas.push(linha);
    }
  }

  return {
    ...resultado,
    saidas: saidasFiltradas,
    respostaHttp: { status, tipoConteudo, corpo },
    duracaoMs: Math.round(performance.now() - inicio),
  };
}
