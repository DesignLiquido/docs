import type { Monaco } from '@monaco-editor/react';
import type { LinguagemPlayground } from '../runners/types';

let linguagensRegistradas = false;

export function registrarLinguagensMonaco(monaco: Monaco) {
  if (linguagensRegistradas) return;
  linguagensRegistradas = true;

  // Delégua e dialetos
  monaco.languages.register({ id: 'delegua' });
  monaco.languages.setMonarchTokensProvider('delegua', {
    defaultToken: '',
    tokenPostfix: '.delegua',
    keywords: [
      'cada', 'caso', 'classe', 'const', 'constante', 'continua', 'de',
      'decimal', 'dicionario', 'dicionário', 'em', 'enquanto', 'escolha',
      'falhar', 'fazer', 'finalmente', 'fixo', 'funcao', 'função', 'herda',
      'importar', 'isto', 'leia', 'logico', 'lógico', 'longo', 'numero',
      'número', 'padrão', 'padrao', 'para', 'pegue', 'qualquer', 'retorna',
      'se', 'senao', 'senão', 'sustar', 'tente', 'texto', 'tipo', 'tupla',
      'variavel', 'variável', 'var', 'vetor', 'escreva', 'escreval',
      'verdadeiro', 'falso', 'nulo', 'e', 'ou', 'nao', 'não',
      // Pituguês / Tenda / Égua / Portugol
      'imprima', 'def', 'seja', 'retorne', 'senao se', 'senão se',
      'enquanto', 'fim', 'inicio', 'início', 'algoritmo', 'fimalgoritmo',
      'var', 'inteiro', 'real', 'caractere', 'booleano',
    ],
    operators: [
      '=', '>', '<', '!', '~', '?', ':', '==', '<=', '>=', '!=',
      '&&', '||', '++', '--', '+', '-', '*', '/', '&', '|', '^', '%',
      '**', '+=', '-=', '*=', '/=',
    ],
    symbols: /[=><!~?:&|+\-*\/\^%]+/,
    tokenizer: {
      root: [
        [/[a-zA-Z_À-ÿ][\wÀ-ÿ$]*/, {
          cases: {
            '@keywords': 'keyword',
            '@default': 'identifier',
          },
        }],
        { include: '@whitespace' },
        [/[{}()\[\]]/, '@brackets'],
        [/[;,.]/, 'delimiter'],
        [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
        [/\d+/, 'number'],
        [/"([^"\\]|\\.)*$/, 'string.invalid'],
        [/'([^'\\]|\\.)*$/, 'string.invalid'],
        [/"/, 'string', '@string_double'],
        [/'/, 'string', '@string_single'],
      ],
      whitespace: [
        [/[ \t\r\n]+/, 'white'],
        [/\/\*/, 'comment', '@comment'],
        [/\/\/.*$/, 'comment'],
        [/#.*$/, 'comment'],
      ],
      comment: [
        [/[^\/*]+/, 'comment'],
        [/\*\//, 'comment', '@pop'],
        [/[\/*]/, 'comment'],
      ],
      string_double: [
        [/[^\\"]+/, 'string'],
        [/\\./, 'string.escape'],
        [/"/, 'string', '@pop'],
      ],
      string_single: [
        [/[^\\']+/, 'string'],
        [/\\./, 'string.escape'],
        [/'/, 'string', '@pop'],
      ],
    },
  });

  // Provedor de formatação para Delégua (Alt+Shift+F / Format Document)
  monaco.languages.registerDocumentFormattingEditProvider('delegua', {
    provideDocumentFormattingEdits: async (model, options) => {
      try {
        const { formatarCodigo } = await import('../runners');
        const textoAtual = model.getValue();
        const formatado = await formatarCodigo('delegua', textoAtual, options.tabSize || 2);
        if (!formatado || formatado === textoAtual) {
          return [];
        }
        return [
          {
            range: model.getFullModelRange(),
            text: formatado,
          },
        ];
      } catch {
        return [];
      }
    },
  });

  // FolEs (CSS em português)
  monaco.languages.register({ id: 'foles' });
  monaco.languages.setMonarchTokensProvider('foles', {
    tokenizer: {
      root: [
        [/\/\/.*$/, 'comment'],
        [/\/\*[\s\S]*?\*\//, 'comment'],
        [/[.#][a-zA-Z_À-ÿ][\wÀ-ÿ-]*/, 'type.identifier'],
        [/[a-zA-Z_À-ÿ][\wÀ-ÿ-]*(?=\s*:)/, 'attribute.name'],
        [/:\s*[^;{}]+/, 'attribute.value'],
        [/[{}()]/, '@brackets'],
        [/[a-zA-Z_À-ÿ][\wÀ-ÿ-]*/, 'tag'],
      ],
    },
  });

  // LinConEs (SQL em português)
  monaco.languages.register({ id: 'lincones' });
  monaco.languages.setMonarchTokensProvider('lincones', {
    ignoreCase: true,
    keywords: [
      'SELECIONAR', 'DE', 'ONDE', 'INSERIR', 'EM', 'VALORES',
      'ATUALIZAR', 'DEFINIR', 'REMOVER', 'CRIAR', 'TABELA',
      'ORDENAR', 'POR', 'ASC', 'DESC', 'LIMITE', 'E', 'OU', 'NAO', 'NÃO',
      'INTEIRO', 'TEXTO', 'LOGICO', 'LÓGICO', 'DECIMAL', 'CHAVE', 'PRIMARIA', 'PRIMÁRIA',
      'VERDADEIRO', 'FALSO', 'NULO',
    ],
    tokenizer: {
      root: [
        [/--.*$/, 'comment'],
        [/'[^']*'/, 'string'],
        [/"[^"]*"/, 'string'],
        [/\d+(\.\d+)?/, 'number'],
        [/[a-zA-Z_À-ÿ][\wÀ-ÿ]*/, {
          cases: {
            '@keywords': 'keyword',
            '@default': 'identifier',
          },
        }],
      ],
    },
  });

  // DelProps
  monaco.languages.register({ id: 'delprops' });
  monaco.languages.setMonarchTokensProvider('delprops', {
    tokenizer: {
      root: [
        [/\/\/.*$/, 'comment'],
        [/^[^=\n]+(?==)/, 'attribute.name'],
        [/=/, 'delimiter'],
        [/'[^']*'/, 'string'],
        [/\b(verdadeiro|falso)\b/, 'keyword'],
        [/\d+(\.\d+)?/, 'number'],
      ],
    },
  });
}

export function obterLinguagemMonaco(linguagem: LinguagemPlayground): string {
  switch (linguagem) {
    case 'lmht':
      return 'xml';
    case 'foles':
      return 'foles';
    case 'lincones':
      return 'lincones';
    case 'delprops':
      return 'delprops';
    case 'delegua':
    case 'pitugues':
    case 'tenda':
    case 'egua-classico':
    case 'prisma':
    case 'portugol-ipt':
    case 'liquido':
    default:
      return 'delegua';
  }
}
