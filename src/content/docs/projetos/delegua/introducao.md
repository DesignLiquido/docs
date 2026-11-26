---
title: "Introdução"
description: "Documentação de Introdução na linguagem Delégua."
---

Delégua é uma variação da [linguagem Égua](https://egua.dev) patrocinada pela Design Líquido – empresa brasileira sediada em Curitiba, Paraná, Brasil. Seu principal objetivo começou sendo uma abordagem mais comercial em cima da linguagem Égua, com algumas capacidades adicionais, como trabalhar com o ecossistema Node.js e a composição das bibliotecas, que não fazem parte do núcleo da linguagem. Atualmente este repositório contém apenas o núcleo da linguagem, que é universal com qualquer modelo de JavaScript, seja no navegador de internet, seja em servidores. No entanto, a parte compatível com Node.js [é feita em outra biblioteca](https://github.com/DesignLiquido/delegua-node), que utiliza a implementação deste repositório como base.

Mesmo com a abordagem mais comercial, a licença da linguagem é MIT, o que significa que a linguagem sempre foi e sempre será gratuita para qualquer uso. A ideia é apenas torná-la mais robusta, para o caso de aplicações grandes, escaláveis, com valor além do educacional. 

Delégua começou tendo como base o código-fonte de Égua até a versão 1.2.0, quando nasceu, no começo de 2022, mas é radicalmente diferente na implementação. Toda a lógica da linguagem é traduzida ao máximo para o português, para também servir aos fins didáticos de como construir uma linguagem interpretada. Égua, até então, é implementada em cima de JavaScript. Delégua usa TypeScript e é mais modularizada. 

# Componentes internos

Delégua tem os seguintes componentes internos:

* Um lexador, ou analisador léxico, que obtém todos os lexemas (ou [radicais](https://pt.wikipedia.org/wiki/Radical_(lingu%C3%ADstica))) do código e os transforma em _tokens_ (ou símbolos), que são unidades de categorização de função linguística, como literais, variáveis, funções, classes etc.
* Um _parser_, ou avaliador sintático, que confere todos os símbolos definidos pelo lexador e transforma-os em estruturas de alto nível, que serão usadas para a execução lógica do código.
* Um interpretador, que efetivamente executa a lógica do código, visitando as estruturas de alto nível criadas pelo analisador sintático. 
* Um analisador semântico, que analisa a cadência do código após a avaliação sintática para sugerir ao usuário correções que podem ser feitas antes da execução do código;
* Uma série de tradutores e compiladores de linguagens para Delégua e de Delégua para linguagens e binários.

Alguns dialetos, como Égua Clássico e [Mapler](https://github.com/DesignLiquido/mapler), possuem um componente a mais que vive dentro do interpretador:

* Resolvedor, que organiza e resolver determinados elementos, como literais, variáveis, funções, classes etc., no escopo de execução. 
  - Por exemplo, as variáveis de uma classe podem ser acessadas por seus métodos, mas as variáveis declaradas dentro de métodos não podem ser acessadas por outros métodos da mesma classe. Em outras palavras, o escopo dos métodos é mais restritivo que o escopo da classe à qual pertencem.
  - Todas as referências usadas pelo código, como acesso a objetos, métodos e variáveis, são intermediadas (ou resolvidas) pelo resolvedor. No caso de Mapler, mais especificamente, algumas referências são mencionadas antes da sua declaração.
  - Delégua e Pituguês abandonaram o resolvedor na versão 0.6.0 [conforme explicado aqui](https://github.com/DesignLiquido/delegua/pull/90), mas nada impede que seja reintroduzido mais futuramente.

[Mais detalhes podem ser encontrados aqui](/docs/projetos/delegua/dialetos/#%C3%89gua-cl%C3%A1ssico).

## Mecanismo de interpretação

A interpretação e execução de código Delégua e demais dialetos, se feita por este núcleo, é executada usando JavaScript, uma conhecida linguagem de programação usada pela indústria. Pela universalidade de sua implementação, temos a capacidade de executar código Delégua em qualquer navegador de internet ou em qualquer ambiente Node.js, em qualquer sistema operacional. 

O código fonte de Delégua é escrito em [TypeScript](https://www.typescriptlang.org/), um supergrupo de JavaScript, que é [transpilado](https://pt.stackoverflow.com/questions/189894/o-que-%C3%A9-transpila%C3%A7%C3%A3o) para JavaScript no momento em que uma nova versão de Delégua é lançada (empacotamento). Há também a interpretação direta em TypeScript quando desenvolvemos ou depuramos o motor da linguagem, usando [ts-node](https://typestrong.org/ts-node/) ou qualquer outra tecnologia que execute TypeScript diretamente.

# Aderência à Língua Portuguesa

Delégua adere à [norma culta da Língua Portuguesa](https://www.normaculta.com.br) quanto a lexemas acentuados, mas também permite lexemas não acentuados por uma questão de acessibilidade. Certos equipamentos eletrônicos não permitem acentuação por uma série de motivos, e Delégua considera palavras reservadas com ou sem acentos equivalentes. Exemplos:

- `padrão` e `padrao`;
- `senão` e `senao`.

# Primeiros passos

A forma mais fácil de aprender programação usando Delégua é pelo jogo StarDust, disponível em https://www.stardust-app.com.br. 

A forma mais fácil de usar Delégua é pela aplicação [Delégua Web](https://designliquido.github.io/delegua-web), ou pelas versões online do Visual Studio Code, disponíveis em https://vscode.dev e https://github.dev. Não é preciso instalar nada em Delégua Web. No entanto, Delégua Web só executa um arquivo de cada vez, e o suporte a bibliotecas é reduzido. 

A forma mais robusta de utilização é dentro do [Visual Studio Code](https://code.visualstudio.com) seja instalado no seu computador, seja nas versões Web. [Delégua vive dentro da extensão da Design Líquido](https://marketplace.visualstudio.com/items?itemName=designliquido.designliquido-vscode). Basta instalar o Visual Studio Code e a extensão para ter suporte total a Delégua. Ao abrir qualquer arquivo `.delegua`, se a extensão ainda não está instalada, o próprio Visual Studio Code aponta a extensão recomendada.

Uma terceira forma de utilização envolve a instalação do Node.js [e o pacote de Delégua para Node.js](https://www.npmjs.com/package/delegua). Programas podem ser executados por linha de comando. [Mais informações podem ser encontradas aqui](https://github.com/DesignLiquido/delegua-completo/blob/principal/README.md#usando-como-lair-leia-avalie-imprima-repita-em-console). 

## "Olá Mundo" em Delégua

Um programa "Olá Mundo" é escrito da seguinte forma em Delégua:

```js
escreva("Olá Mundo")
```

Isso escreve na saída padrão do ambiente o texto "Olá Mundo". Em Delégua Web, a saída-padrão é o painel ao lado direito:

![image](https://user-images.githubusercontent.com/53848829/236051837-15ec9386-206e-4936-9377-356ef04af082.png)

No Visual Studio Code, a saída-padrão é uma aba do painel inferior chamada "Entrada e Saída".

![image](https://github.com/user-attachments/assets/28787e16-6322-4a99-b11e-b5d12ab9248d)

Em um terminal ou _prompt_, a saída-padrão é o próprio terminal. Para executar código desta forma, você precisará da [solução completa Delégua](https://github.com/DesignLiquido/delegua-completo). 

![image](https://user-images.githubusercontent.com/53848829/236052618-61daa73e-09c3-409f-bc42-8b02871f5e9d.png)

## Próximos Passos

A seguir, temos uma sugestão de quais tópicos seguir para um aprendizado sequencial da linguagem:
