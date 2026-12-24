import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  site: 'https://designliquido.github.io',
  base: '/docs',
  integrations: [
    react(),
    starlight({
      title: 'Design Líquido',
      description: 'Tutoriais interativos para as linguagens, dialetos e frameworks da Design Líquido.',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Português',
          lang: 'pt-BR',
        },
      },
      customCss: ['./src/styles/playground.css'],
      sidebar: [
        { slug: 'index', label: 'Visão geral' },
        { slug: 'comece-aqui', label: 'Comece aqui' },
        {
          label: 'Delégua',
          items: [
            { slug: 'delegua/introducao', label: '1. Olá Mundo e Saída' },
            { slug: 'delegua/variaveis-e-operadores', label: '2. Variáveis e Operadores' },
            { slug: 'delegua/entrada-e-condicionais', label: '3. Entrada e Condicionais' },
            { slug: 'delegua/lacos-de-repeticao', label: '4. Laços de Repetição' },
            { slug: 'delegua/funcoes-e-escopos', label: '5. Funções e Escopos' },
            { slug: 'delegua/estruturas-de-dados', label: '6. Vetores, Dicionários e Tuplas' },
            { slug: 'delegua/orientacao-a-objetos', label: '7. Orientação a Objetos' },
            { slug: 'delegua/excecoes-e-testes', label: '8. Exceções, Recursos e Asserções' },
            { slug: 'delegua/bibliotecas-padrao', label: '9. Bibliotecas e Importações' },
          ],
        },
        {
          label: 'Dialetos',
          items: [
            { slug: 'dialetos/pitugues', label: 'Pituguês' },
            { slug: 'dialetos/tenda-e-egua', label: 'Tenda e Égua Clássico' },
            { slug: 'dialetos/outros-dialetos', label: 'VisuAlg, Portugol, Potigol e Mapler' },
          ],
        },
        {
          label: 'Web e Dados',
          items: [
            { slug: 'web-e-dados/lmht', label: 'LMHT (Marcação)' },
            { slug: 'web-e-dados/foles', label: 'FolEs (Estilos)' },
            { slug: 'web-e-dados/lincones', label: 'LinConEs (Consultas)' },
          ],
        },
        {
          label: 'Frameworks e Ecossistema',
          items: [
            { slug: 'frameworks/liquido', label: 'Líquido (Framework Web)' },
            { slug: 'frameworks/delprops', label: 'DelProps (Configuração)' },
            { slug: 'frameworks/compiladores', label: 'Compilação para binário' },
            { slug: 'frameworks/jogos', label: 'Jogos e Consoles (delegua-c-jogos)' },
            { slug: 'frameworks/ecossistema', label: 'Ecossistema e Ferramentas' },
          ],
        },
        { slug: 'contribuir', label: 'Como contribuir' },
      ],
    }),
  ],
  vite: {
    resolve: {
      preserveSymlinks: true,
      alias: {
        util: fileURLToPath(new URL('./src/shims/util.ts', import.meta.url)),
        assert: fileURLToPath(new URL('./src/shims/assert.ts', import.meta.url)),
        crypto: fileURLToPath(new URL('./src/shims/crypto.ts', import.meta.url)),
      },
    },
    define: {
      global: 'globalThis',
      'process.env': '{}',
      'process.platform': '"browser"',
    },
    optimizeDeps: {
      include: [
        '@designliquido/delegua',
        '@designliquido/delegua/lexador/dialetos',
        '@designliquido/delegua/avaliador-sintatico/dialetos',
        '@designliquido/delegua/interpretador/dialetos/egua-classico',
        '@designliquido/delegua/interpretador/dialetos/pitugues',
        '@designliquido/delegua/interpretador/dialetos/portugol-ipt',
        '@designliquido/delegua/interpretador/dialetos/prisma',
        '@designliquido/delegua/interpretador/dialetos/tenda',
        '@designliquido/delegua/interpretador/estruturas',
        '@designliquido/delegua/informacao-elemento-sintatico',
        '@designliquido/delegua/excecoes',
        '@designliquido/delegua-brasil',
        '@designliquido/delegua-criptografia',
        '@designliquido/delegua-estatistica',
        '@designliquido/delegua-fisica',
        '@designliquido/delegua-json',
        '@designliquido/delegua-matematica',
        '@designliquido/delegua-tempo',
        '@designliquido/foles',
        '@designliquido/foles/avaliador-sintatico',
        '@designliquido/foles/lexador',
        '@designliquido/foles/resolvedores',
        '@designliquido/foles/tradutores/tradutor',
        '@designliquido/lincones-js',
        '@designliquido/lmht-js/fontes/lexador/lexador-lmht',
        '@designliquido/lmht-js/fontes/avaliador-sintatico/avaliador-sintatico-lmht',
        '@designliquido/lmht-js/fontes/tradutores/tradutor-html',
        '@designliquido/delprops/dist/analisador',
        '@designliquido/delprops/dist/validador',
        '@designliquido/delprops/dist/liquido',
      ],
    },
  },
});
