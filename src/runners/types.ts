export type LinguagemPlayground =
  | 'delegua'
  | 'pitugues'
  | 'tenda'
  | 'egua-classico'
  | 'prisma'
  | 'portugol-ipt'
  | 'lmht'
  | 'foles'
  | 'lincones'
  | 'delprops'
  | 'liquido';

export interface ErroExecucao {
  linha?: number;
  mensagem: string;
  tipo?: 'lexico' | 'sintatico' | 'semantico' | 'execucao';
}

export interface TabelaLinconesResultado {
  colunas: string[];
  linhas: Record<string, unknown>[];
}

export interface RespostaLiquidoSimulada {
  status: number;
  tipoConteudo: string;
  corpo: string;
}

export interface ResultadoExecucao {
  sucesso: boolean;
  saidas: string[];
  valorRetorno?: string;
  erros: ErroExecucao[];
  duracaoMs: number;
  /** HTML gerado (para LMHT ou FolEs + LMHT) */
  htmlGerado?: string;
  /** CSS gerado (para FolEs) */
  cssGerado?: string;
  /** SQL ANSI gerado (para LinConEs) */
  sqlGerado?: string;
  /** Linhas de tabela resultantes (para LinConEs) */
  tabelaResultado?: TabelaLinconesResultado;
  /** Dados estruturados (para DelProps) */
  dadosEstruturados?: unknown;
  /** Resposta HTTP simulada (para Líquido) */
  respostaHttp?: RespostaLiquidoSimulada;
}
