import {
  AvaliadorSintatico,
  Lexador,
  TradutorSqlAnsi,
} from '@designliquido/lincones-js';

import type { ErroExecucao, ResultadoExecucao, TabelaLinconesResultado } from './types';

type BancoEmMemoria = Record<string, Record<string, unknown>[]>;

function criarBancoInicial(): BancoEmMemoria {
  return {
    usuarios: [
      { id: 1, nome: 'Ana Silva', email: 'ana@exemplo.com', idade: 28, ativo: true },
      { id: 2, nome: 'Bruno Costa', email: 'bruno@exemplo.com', idade: 34, ativo: true },
      { id: 3, nome: 'Carla Dias', email: 'carla@exemplo.com', idade: 22, ativo: false },
    ],
    produtos: [
      { id: 1, nome: 'Caderno', preco: 25.5, estoque: 40 },
      { id: 2, nome: 'Caneta', preco: 4.9, estoque: 120 },
      { id: 3, nome: 'Mochila', preco: 149.0, estoque: 15 },
    ],
  };
}

function parseValorLiteral(bruto: string): unknown {
  const limpo = bruto.trim();
  if (
    (limpo.startsWith("'") && limpo.endsWith("'")) ||
    (limpo.startsWith('"') && limpo.endsWith('"'))
  ) {
    return limpo.slice(1, -1);
  }
  if (limpo.toUpperCase() === 'VERDADEIRO' || limpo.toUpperCase() === 'TRUE') return true;
  if (limpo.toUpperCase() === 'FALSO' || limpo.toUpperCase() === 'FALSE') return false;
  if (limpo.toUpperCase() === 'NULO' || limpo.toUpperCase() === 'NULL') return null;
  const num = Number(limpo);
  if (!Number.isNaN(num) && limpo !== '') return num;
  return limpo;
}

function avaliarCondicaoWhere(linha: Record<string, unknown>, clausulaWhere: string): boolean {
  const match = clausulaWhere.match(/^\s*([a-zA-Z_À-ÿ0-9]+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)\s*$/);
  if (!match) return true;
  const [, coluna, operador, valorBruto] = match;
  const atual = linha[coluna];
  const esperado = parseValorLiteral(valorBruto);

  switch (operador) {
    case '=':
      return atual == esperado;
    case '!=':
    case '<>':
      return atual != esperado;
    case '>':
      return Number(atual) > Number(esperado);
    case '<':
      return Number(atual) < Number(esperado);
    case '>=':
      return Number(atual) >= Number(esperado);
    case '<=':
      return Number(atual) <= Number(esperado);
    default:
      return true;
  }
}

function executarSqlEmMemoria(
  sqls: string[],
  banco: BancoEmMemoria,
): { saidas: string[]; tabela?: TabelaLinconesResultado } {
  const saidas: string[] = [];
  let ultimaTabela: TabelaLinconesResultado | undefined;

  for (const sqlBruto of sqls) {
    const sql = sqlBruto.trim().replace(/;$/, '').trim();
    if (!sql) continue;

    // CREATE TABLE
    const matchCreate = sql.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_0-9]+)/i);
    if (matchCreate) {
      const tabela = matchCreate[1].toLowerCase();
      if (!banco[tabela]) {
        banco[tabela] = [];
      }
      saidas.push(`Tabela "${tabela}" criada em memória.`);
      continue;
    }

    // INSERT INTO tabela (col1, col2) VALUES (val1, val2)
    const matchInsert = sql.match(
      /^INSERT\s+INTO\s+([a-zA-Z_0-9]+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)/i,
    );
    if (matchInsert) {
      const tabela = matchInsert[1].toLowerCase();
      const colunas = matchInsert[2].split(',').map((c) => c.trim());
      const valores = matchInsert[3].split(',').map((v) => parseValorLiteral(v));
      if (!banco[tabela]) banco[tabela] = [];
      const registro: Record<string, unknown> = {};
      colunas.forEach((col, idx) => {
        registro[col] = valores[idx];
      });
      if (registro.id === undefined) {
        registro.id = banco[tabela].length + 1;
      }
      banco[tabela].push(registro);
      saidas.push(`1 registro inserido em "${tabela}".`);
      ultimaTabela = {
        colunas: Object.keys(banco[tabela][0] ?? registro),
        linhas: banco[tabela],
      };
      continue;
    }

    // SELECT ... FROM tabela [WHERE ...]
    const matchSelect = sql.match(
      /^SELECT\s+(.+?)\s+FROM\s+([a-zA-Z_0-9]+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+([a-zA-Z_0-9]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i,
    );
    if (matchSelect) {
      const [, projecao, nomeTabela, where, orderBy, orderDir, limit] = matchSelect;
      const tabela = nomeTabela.toLowerCase();
      let linhas = [...(banco[tabela] ?? [])];

      if (where) {
        linhas = linhas.filter((l) => avaliarCondicaoWhere(l, where));
      }
      if (orderBy) {
        const desc = orderDir?.toUpperCase() === 'DESC';
        linhas.sort((a, b) => {
          const va = a[orderBy];
          const vb = b[orderBy];
          if (va === vb) return 0;
          if (va === undefined || va === null) return 1;
          if (vb === undefined || vb === null) return -1;
          return (va > vb ? 1 : -1) * (desc ? -1 : 1);
        });
      }
      if (limit) {
        linhas = linhas.slice(0, Number(limit));
      }

      const todasColunas = linhas.length > 0 ? Object.keys(linhas[0]) : [];
      const colunas =
        projecao.trim() === '*'
          ? todasColunas
          : projecao.split(',').map((c) => c.trim());

      const linhasProjetadas = linhas.map((l) => {
        const obj: Record<string, unknown> = {};
        for (const c of colunas) {
          obj[c] = l[c];
        }
        return obj;
      });

      ultimaTabela = { colunas, linhas: linhasProjetadas };
      saidas.push(`${linhasProjetadas.length} registro(s) encontrado(s) em "${tabela}".`);
      continue;
    }

    // UPDATE tabela SET col = val [WHERE ...]
    const matchUpdate = sql.match(
      /^UPDATE\s+([a-zA-Z_0-9]+)\s+SET\s+([a-zA-Z_0-9]+)\s*=\s*(.+?)(?:\s+WHERE\s+(.+))?$/i,
    );
    if (matchUpdate) {
      const [, nomeTabela, coluna, valorBruto, where] = matchUpdate;
      const tabela = nomeTabela.toLowerCase();
      const novoValor = parseValorLiteral(valorBruto);
      let afetados = 0;
      for (const linha of banco[tabela] ?? []) {
        if (!where || avaliarCondicaoWhere(linha, where)) {
          linha[coluna] = novoValor;
          afetados++;
        }
      }
      saidas.push(`${afetados} registro(s) atualizado(s) em "${tabela}".`);
      if (banco[tabela]?.length) {
        ultimaTabela = {
          colunas: Object.keys(banco[tabela][0]),
          linhas: banco[tabela],
        };
      }
      continue;
    }

    // DELETE FROM tabela [WHERE ...]
    const matchDelete = sql.match(/^DELETE\s+FROM\s+([a-zA-Z_0-9]+)(?:\s+WHERE\s+(.+))?$/i);
    if (matchDelete) {
      const [, nomeTabela, where] = matchDelete;
      const tabela = nomeTabela.toLowerCase();
      const antes = (banco[tabela] ?? []).length;
      banco[tabela] = where
        ? (banco[tabela] ?? []).filter((l) => !avaliarCondicaoWhere(l, where))
        : [];
      const removidos = antes - banco[tabela].length;
      saidas.push(`${removidos} registro(s) removido(s) de "${tabela}".`);
      if (banco[tabela]?.length) {
        ultimaTabela = {
          colunas: Object.keys(banco[tabela][0]),
          linhas: banco[tabela],
        };
      }
    }
  }

  return { saidas, tabela: ultimaTabela };
}

export function executarLincones(codigo: string): ResultadoExecucao {
  const inicio = performance.now();
  try {
    const lexador = new Lexador();
    const avaliador = new AvaliadorSintatico();
    const tradutor = new TradutorSqlAnsi();

    const retornoLexador = lexador.mapear(codigo.split('\n'));
    if (retornoLexador.erros?.length) {
      const erros: ErroExecucao[] = retornoLexador.erros.map((e: any) => ({
        linha: e.linha,
        mensagem: e.mensagem ?? String(e),
        tipo: 'lexico',
      }));
      return {
        sucesso: false,
        saidas: [],
        erros,
        duracaoMs: Math.round(performance.now() - inicio),
      };
    }

    const retornoAvaliador = avaliador.analisar(retornoLexador);
    if (retornoAvaliador.erros?.length) {
      const erros: ErroExecucao[] = retornoAvaliador.erros.map((e: any) => ({
        linha: e.linha,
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

    const sqlGerado = tradutor.traduzir(retornoAvaliador.comandos);
    const banco = criarBancoInicial();
    const instrucoes = sqlGerado
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);
    const { saidas, tabela } = executarSqlEmMemoria(instrucoes, banco);

    return {
      sucesso: true,
      saidas,
      sqlGerado,
      tabelaResultado: tabela,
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
