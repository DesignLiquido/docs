---
title: "Dialetos por linha de comando"
description: "Documentação de Dialetos por linha de comando na linguagem Delégua."
---

Delégua possui um dialeto próprio e implementa outros dialetos de linguagens também baseadas em português, como Égua, Pituguês, VisuAlg, Portugol Studio, Mapler, Potigol e Tenda.

# Dialetos por linha de comando

[Ao executar a solução completa por linha de comando](https://www.npmjs.com/package/delegua) sem parâmetros, o dialeto-padrão é iniciado:

```bash
delegua
```

```bash
delegua ./meu-arquivo.egua
```

Podemos especificar um dialeto na inicialização. Por exemplo:

```bash
delegua --dialeto egua
```

Especifica o dialeto original de Égua (também chamado de Égua Clássico). Podemos também especificar o uso de dialetos ao executar um arquivo.

```bash
delegua --dialeto egua ./meu-arquivo.egua
```

Para Pituguês:

```bash
delegua --dialeto pitugues
```

A extensão do arquivo também define automaticamente o dialeto:

```bash
delegua ./meu-arquivo.pitugues
```

# Dialetos no [Visual Studio Code](https://github.com/DesignLiquido/vscode)

Para utilizar qualquer um dos dialetos implementados em cima de Delégua, basta salvar um arquivo com a extensão do dialeto correspondente. A extensão saberá qual dialeto executar.

# A arquitetura de dialetos de Delégua

Delégua foi estruturada para ter seus componentes trabalhando de maneira independente. Isso possibilita aos desenvolvedores não apenas desenvolver seus próprios dialetos, como também reutilizar estruturas que não requerem uma implementação própria para o dialeto. Por exemplo, o dialeto Pituguês utiliza o mesmo interpretador do dialeto-padrão de Delégua. 

## Pituguês

Originalmente um dialeto de Égua chamado EguaP, [mas aparentemente abandonado pelo projeto original](https://github.com/eguatech/docs/commit/c1b6c17bc9b5d2df955e9586fc608ee0ae2f6dd7) e reimplementado em Delégua, Pituguês é um dialeto que tenta juntar qualidades das linguagens Delégua e [Python](https://www.python.org). 

Python, assim como Delégua, é uma linguagem de tipagem dinâmica (_[Duck Typing](https://en.wikipedia.org/wiki/Duck_typing)_), orientada a objetos e de propósito geral. Uma das características é o que chamamos de indentação significativa: a indentação não só deixa o código mais elegante e estruturado, como também é algo que a linguagem força por design para funcionar corretamente. O resultado é uma melhor legibilidade e organização do código. 

[Pituguês é fartamente documentada em outro repositório](https://github.com/DesignLiquido/pitugues-docs/wiki).

As diferenças fundamentais entre Delégua e Pituguês são:

* Abertura de escopo: em Delégua, são utilizadas chaves para abertura e fechamento de escopo. Em Pituguês, a abertura de escopo é feita pelo sinal de dois-pontos e não há um símbolo de fechamento de escopo: ele é finalizado quando a indentação muda. Por exemplo:

```python
var a = 1
se a > 0:
    escreva('variável `a` é maior que zero. Incrementando...')
    a = 10
escreva(a)
```

Em Delégua, o mesmo código pode ser escrito da seguinte forma:

```js
var a = 1
se (a > 0) {
    escreva('variável `a` é maior que zero. Incrementando...')
    a = 10
}
escreva(a)
```

* Componentes de classe: Pituguês pede a palavras reservada `função` (ou `funcao`) para declarar funções. Em Delégua basta que o nome do componente que será função tenha os símbolos de abertura e fechamento de parênteses após o nome. Por exemplo, a classe abaixo em Pituguês:

```python
classe Resposta:
    funcao enviar(codigo):
        isto.codigo = codigo
        retorna(isto)

    função status(statusHttp):
        isto.statusHttp = statusHttp
        retorna(isto)
```

É equivalente à classe em Delégua abaixo:

```js
classe Resposta {
    enviar(codigo) {
        isto.codigo = codigo
        retorna(isto)
    }

    status(statusHttp) {
        isto.statusHttp = statusHttp
        retorna(isto)
    }
}
```

## Calango

Calango foi desenvolvida como Trabalho de Conclusão de Curso (TCC) de dois estudantes graduandos em Ciência da Computação (2012) na Universidade Católica de Brasília (UCB). Atualmente, o Calango é mantido por alunos e docentes da Universidade de Brasília (UnB). Sua sintaxe tem inspiração no Java. 

Delégua implementa o dialeto de Calango integralmente.

## VisuAlg

Portugol VisuAlg, ou simplesmente VisuAlg, é uma especificação criada pelo professor [Antonio Carlos Nicolodi](https://visualg3.com.br/o-professor-antonio/) de um dialeto de português estruturado, e implementada por Nicolodi e o professor Cláudio Morgado de Souza. A estrutura é parecida com a [linguagem Pascal](https://pt.wikipedia.org/wiki/Pascal_(linguagem_de_programa%C3%A7%C3%A3o)). 

Delégua implementa integralmente o dialeto VisuAlg. A ideia é ter o mesmo suporte de depuração que o editor de VisuAlg tem, mas para qualquer sistema operacional e capacidade de execução em ambiente remoto. Um ambiente de execução em que isso pode ser visto funcionando é o [Visual Studio Code](https://code.visualstudio.com/download). A extensão da Design Líquido, que traz este suporte, pode ser obtida [aqui](https://marketplace.visualstudio.com/items?itemName=designliquido.designliquido-vscode&ssr=false#overview) ou [aqui](https://open-vsx.org/extension/designliquido/designliquido-vscode). 

## Portugol IPT

Portugol IPT, ou simplesmente Portugol, é uma especificação de Portugol criada pelo professor António Manso e implementada por Manso, Eduardo Gomes e Paulo Santos num editor chamado Portugol IDE. Aparentemente recebeu manutenção até 2006. Portugol IDE não apenas interpreta código como também permite aos desenvolvedores criarem fluxogramas executáveis.

Delégua implementa parcialmente o dialeto Portugol IPT, e tal esforço ainda está em andamento.  

## Portugol Studio

Portugol Studio, ou Portugol Webstudio, é uma especificação de Portugol criada pelo [LITE - Laboratório de Inovação Tecnológica na Educação](http://lite.acad.univali.br/pt/) da UNIVALI - Universidade do Vale do Itajaí. Possui dois editores: um _desktop_ (instalável) [e outro Web](https://dgadelha.github.io/Portugol-Webstudio/). A gramática da linguagem é a mesma para ambos os editores, mas as biliotecas não. 

Delégua implementa Portugol Studio integralmente, embora algumas capacidades estejam em [`delegua-node`](https://github.com/DesignLiquido/delegua-node).  

## Mapler

Mapler é um dialeto de Portugol implementado por alunos da [Universidade Federal do Maranhão](https://portugol.sourceforge.io/sobre.html), no Brasil. Possui editor desktop próprio e capacidades de tradução para outras linguagens de mercado, como Pascal, C, C++, Python e Java. 

Delégua implementa Mapler integralmente. 

## Potigol

Potigol é uma linguagem de programação funcional criada pelo professor [Leonardo Lucena](https://www.linkedin.com/in/leonardo-lucena), do [Instituto Federal do Rio Grande do Norte](https://portal.ifrn.edu.br/). Possui [um editor de código próprio](https://github.com/potigol/EditorPotigol), mas a linguagem pode ser executada sem o uso de um editor, por linha de comando. A estrutura da linguagem é parecida com a linguagem Scala.

Delégua implementa Potigol integralmente, embora algumas capacidades estejam em [`delegua-node`](https://github.com/DesignLiquido/delegua-node). 

## Prisma

Prisma é a tradução em português da linguagem Lua, na sua versão 5.2, por Adalberto Amorim Felipe. Seu código fonte está disponível em https://github.com/adalbermirom/linguagemprisma. 

Delégua implementa Prisma integralmente.

## Tenda

Tenda é uma linguagem de programação em português criada pelo [Gabriel Bruno](https://gabrielbruno.com.br/), cujo núcleo é baseado em Rust. Possui sintaxe inspirada no Portugol, mas adiciona alguns recursos e operadores que se aproximam da linguagem natural. Possui [um editor de código próprio](https://tenda.dev/playground) e [uma extensão para Visual Studio Code](https://github.com/pduarte-dev/suporte-linguagem-tenda). 

Delégua implementa neste núcleo funcionalidades e bibliotecas globais que não requerem acesso a arquivos ou funções do sistema operacional. As demais funcionalidades estão implementadas em [`delegua-node`](https://github.com/DesignLiquido/delegua-node). 

## Égua (ou Égua Clássico)

Esse dialeto segue a implementação da linguagem original da qual foi derivada, Égua, quanto ao comportamento de interpretação e, parcialmente, de lexação e análise sintática. Sua documentação [pode ser lida aqui](https://egua.dev/docs/) e [sua implementação, aqui](https://github.com/eguatech/egua). 

Definimos a seguir, grosso modo, as principais diferenças entre este dialeto e Delégua:

* Égua não possui o comando `leia()`, implementado em Delégua, Pituguês e dialetos de Portugol;
* Em Égua, ponto e vírgula é obrigatório ao final de cada expressão. Em Delégua, o ponto e vírgula é opcional;
* Em Égua, a partir da sua versão 1.3.1, expressões e declarações devem ser obrigatoriamente acentuadas. Por exemplo, Égua não aceita `funcao` ou `senao`. Precisa ser, respectivamente, `função` e `senão`. Delégua suporta as duas formas;
* Operadores `+=` (adição + atribuição), `-=` (subtração + atribuição), `*=` (multiplicação + atribuição) e `/=` (divisão + atribuição) não são suportados em Égua. Delégua e Pituguês suportam esses operadores;
* Égua não suporta comentários multilinha, ou seja, começados por `/*` e finalizados por `*/`. São suportados apenas comentários de uma linha só. Delégua suporta comentários tanto de uma linha, começados por `//`, quanto multilinhas. Pituguês suporta variantes Pythônicas: `#` para comentários de uma linha, e ``'''` (três aspas simples) para iniciar e finalizar comentários multilinha;
* Em Égua, a interrupção de um laço de repetição é feita pela palavra reservada `pausa`, que, no entendimento dos desenvolvedores de Delégua, não passa a ideia correta do que o comando faz. "Pausa" em português possui como [definição em dicionários da língua portuguesa](https://dicionario.priberam.org/pausa): "1. Breve interrupção; 2. Descanso, intervalo; 3. Tardança, lentidão, vagar." Delégua aceitava `pausa` por questões de retrocompatibilidade até a versão 0.70.0, mas a palavra reservada oficial em Delégua é `sustar`, que [possui como definição](https://dicionario.priberam.org/pausa): "verbo transitivo, intransitivo e pronominal: Fazer parar ou parar";
* Em Égua, `escreva()` aceita apenas um argumento. Em Delégua e Pituguês, `escreva()` aceita N argumentos;
* Égua não aceita [interpolação de variáveis em `escreva()`](/docs/projetos/delegua/estruturas-de-dados-elementares/#interpola%C3%A7%C3%A3o-de-texto);
* Égua não aceita [parâmetros na seção `pegue` de uma declaração `tente`](/docs/projetos/delegua/excecoes/);
* Égua não possui tipos e [inferência de variáveis](/docs/projetos/delegua/tipos-e-inferencia-de-variaveis/), portanto, não implementa quaisquer métodos de primitivas. Por exemplo, `"meu texto".maiusculo()` e `"MEU TEXTO".minusculo()` funcionam em Delégua e Pituguês mas não em Égua;
* Delégua e Pituguês depreciaram as palavras reservadas `senãose` e `senaose` a partir da versão 0.9.12, porque elas não são palavras em português. A forma de uso nos dois dialetos é `senão se` e `senao se`, respectivamente;
* Em herança de classes, `super` pode ser apenas usada com métodos e propriedades. Delégua suporta também `super()`, ou seja, a chamada do construtor da classe ancestral. Ademais, Égua suporta apenas herança simples. Delégua suporta [herança múltipla](/docs/projetos/delegua/orientacao-a-objetos/#heran%C3%A7a-m%C3%BAltipla) e [composição de classes](/docs/projetos/delegua/orientacao-a-objetos/#composi%C3%A7%C3%A3o).

Arquiteturalmente falando, as diferenças entre Égua Clássico e outros dialetos são:

* Égua importa outros arquivos-fonte através do interpretador de Égua, que instancia um novo núcleo de Égua para cada arquivo importado. Erros, quando ocorrem, são todos em tempo de execução;
* Em Delégua e Pituguês, a importação é feita em tempo de avaliação sintática: erros são notados antes mesmo de o código executar.
* Em Égua, existe uma fase adicional de avaliação do código chamada _resolução_, feita por um resolvedor (_resolver_). Sua função é dar dicas de escopos ao interpretador sobre onde determinadas variáveis podem ser encontradas;
* Em Delégua, Pituguês e dialetos de Portugol, não existe um resolvedor (removido do núcleo de Delégua na versão 0.6.0). O time de desenvolvimento de Delégua optou por implementar uma pilha de execução de escopos, que busca variáveis usando um algoritmo que executa em `O(n)` no pior caso. Como a pesquisa de variável, mesmo com uma implementação de um resolvedor, é `O(n)` também no pior caso, entendemos que o resolvedor pode ser completamente descartado sem grandes prejuízos de desempenho na execução de código Delégua ou de dialetos derivados. Em testes realizados com algoritmos usando [o Passo de Collatz](https://pt.wikipedia.org/wiki/Conjectura_de_Collatz), uma das operações mais custosas computacionalmente para cálculos numéricos, a introdução de um Resolvedor trouxe menos de 3% de ganho de performance total à execução de algoritmos em Delégua.
