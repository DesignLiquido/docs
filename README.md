# Documentação da Design Líquido

Site de documentação dos projetos de código aberto da Design Líquido, criado com Astro Starlight.

## Desenvolvimento local

```sh
npm install
npm run dev
```

Crie ou edite páginas em `src/content/docs/`. Para visualizar a versão de produção localmente, execute:

```sh
npm run build
npm run preview
```

## Conteúdo da Wiki de Delégua

As páginas da Wiki estão em `src/content/docs/projetos/delegua/`. Para importá-las novamente de um clone local da Wiki, execute:

```sh
python scripts/import_delegua_wiki.py D:\Delegua\delegua.wiki
```

## GitHub Pages

O site está configurado para `https://designliquido.github.io/docs/`. O fluxo do GitHub Actions compila e publica os commits enviados para a branch `principal`. Nas configurações do repositório, defina **Pages → Build and deployment → Source** como **GitHub Actions**.
