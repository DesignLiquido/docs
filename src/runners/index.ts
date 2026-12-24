import type { LinguagemPlayground, ResultadoExecucao } from './types';

if (typeof globalThis !== 'undefined') {
  const g = globalThis as Record<string, unknown>;
  if (typeof g.global === 'undefined') {
    g.global = globalThis;
  }
  if (typeof g.process === 'undefined') {
    g.process = {
      env: {},
      platform: 'browser',
      version: '',
      versions: {},
      nextTick: (fn: (...args: unknown[]) => void, ...args: unknown[]) =>
        Promise.resolve().then(() => fn(...args)),
    };
  }
}

export type {
  ErroExecucao,
  LinguagemPlayground,
  RespostaLiquidoSimulada,
  ResultadoExecucao,
  TabelaLinconesResultado,
} from './types';

export interface OpcoesExecucao {
  codigoAuxiliar?: string;
  metodoHttp?: string;
  caminhoHttp?: string;
}

export async function executarCodigo(
  linguagem: LinguagemPlayground,
  codigo: string,
  opcoes: OpcoesExecucao = {},
): Promise<ResultadoExecucao> {
  switch (linguagem) {
    case 'lmht': {
      const { executarLmht } = await import('./lmht-foles-runner');
      return executarLmht(codigo);
    }
    case 'foles': {
      const { executarFoles } = await import('./lmht-foles-runner');
      return executarFoles(codigo, opcoes.codigoAuxiliar);
    }
    case 'lincones': {
      const { executarLincones } = await import('./lincones-runner');
      return executarLincones(codigo);
    }
    case 'delprops': {
      const { executarDelprops } = await import('./liquido-delprops-runner');
      return executarDelprops(codigo);
    }
    case 'liquido': {
      const { executarLiquidoSimulado } = await import('./liquido-delprops-runner');
      return executarLiquidoSimulado(
        codigo,
        opcoes.metodoHttp ?? 'GET',
        opcoes.caminhoHttp ?? '/ola',
      );
    }
    case 'delegua':
    case 'pitugues':
    case 'tenda':
    case 'egua-classico':
    case 'prisma':
    case 'portugol-ipt':
    default: {
      const { executarDelegua } = await import('./delegua-runner');
      return executarDelegua(codigo, linguagem);
    }
  }
}

export async function formatarCodigo(
  linguagem: LinguagemPlayground,
  codigo: string,
  tamanhoIndentacao = 2,
): Promise<string> {
  if (linguagem === 'delegua' || linguagem === 'liquido') {
    const { formatarDelegua } = await import('./delegua-runner');
    return formatarDelegua(codigo, tamanhoIndentacao);
  }
  return codigo;
}

export async function gerarFluxograma(
  linguagem: LinguagemPlayground,
  codigo: string,
) {
  if (linguagem === 'delegua' || linguagem === 'liquido') {
    const { gerarFluxogramaDelegua } = await import('./delegua-runner');
    return gerarFluxogramaDelegua(codigo);
  }
  return {
    erros: [{ mensagem: 'Fluxograma disponível apenas para código Delégua.' }],
  };
}
