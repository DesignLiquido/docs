import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://designliquido.github.io',
  base: '/docs',
  integrations: [
    starlight({
      title: 'Design Líquido',
      description: 'Documentação dos projetos de software livre da Design Líquido.',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Português',
          lang: 'pt-BR',
        },
      },
      sidebar: [
        { slug: 'index', label: 'Visão geral' },
        { slug: 'comece-aqui', label: 'Comece aqui' },
        {
          label: 'Projetos',
          items: [
            {
              label: 'Delégua',
              items: [
                { slug: 'projetos/delegua', label: 'Visão geral' },
                { slug: 'projetos/delegua/introducao', label: 'Introdução' },
                { slug: 'projetos/delegua/estruturas-de-dados-elementares', label: 'Estruturas de dados elementares' },
                { slug: 'projetos/delegua/entrada-e-saida', label: 'Entrada e saída' },
                { slug: 'projetos/delegua/operadores', label: 'Operadores' },
                { slug: 'projetos/delegua/condicionais', label: 'Condicionais' },
                { slug: 'projetos/delegua/lacos-de-repeticao', label: 'Laços de repetição' },
                { slug: 'projetos/delegua/funcoes', label: 'Funções' },
                { slug: 'projetos/delegua/funcoes-nativas', label: 'Funções nativas' },
                { slug: 'projetos/delegua/escopos', label: 'Escopos' },
                { slug: 'projetos/delegua/excecoes', label: 'Exceções' },
                { slug: 'projetos/delegua/tipos-e-inferencia-de-variaveis', label: 'Tipos e inferência de variáveis' },
                { slug: 'projetos/delegua/assercoes-e-testes-unitarios', label: 'Asserções e testes unitários' },
                { slug: 'projetos/delegua/orientacao-a-objetos', label: 'Orientação a objetos' },
                { slug: 'projetos/delegua/interface-de-funcionalidade-estrangeira', label: 'Interface de Funcionalidade Estrangeira (FFI)' },
                { slug: 'projetos/delegua/decoradores', label: 'Decoradores' },
                { slug: 'projetos/delegua/traducao-para-outras-linguagens', label: 'Tradução para outras linguagens' },
                { slug: 'projetos/delegua/compilacao-para-codigo-de-maquina', label: 'Compilação para código de máquina' },
                { slug: 'projetos/delegua/dialetos', label: 'Dialetos suportados em Delégua' },
                { slug: 'projetos/delegua/implementando-delegua-na-sua-aplicacao', label: 'Implementando Delégua na sua aplicação' },
                { slug: 'projetos/delegua/arquitetura-de-delegua', label: 'Arquitetura de Delégua' },
                { slug: 'projetos/delegua/extensoes-e-bibliotecas', label: 'Extensões e bibliotecas' },
                { slug: 'projetos/delegua/suporte-a-depuracao', label: 'Suporte à depuração' },
              ],
            },
            { slug: 'projetos/lmht', label: 'LMHT' },
            {
              label: 'FolEs',
              items: [
                { slug: 'projetos/foles', label: 'Visão geral' },
                { slug: 'projetos/foles/modificadores', label: 'Modificadores' },
              ],
            },
            { slug: 'projetos/lincones', label: 'LinConEs' },
          ],
        },
        { slug: 'contribuir', label: 'Como contribuir' },
      ],
    }),
  ],
});
