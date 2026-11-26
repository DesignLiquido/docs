---
title: "Tipos e Inferência de variáveis"
description: "Documentação de Tipos e Inferência de variáveis na linguagem Delégua."
---

Inferência de tipos foi implementada pela primeira vez em Delégua na versão 0.6.1. Inferir o tipo de uma variável é um esforço de dedução do [tipo da estrutura de dados](/docs/projetos/delegua/estruturas-de-dados-elementares/) da variável por meio do valor sendo atribuído a ela. Ocorre em declarações como:

```js
var a = 1 // Infere o tipo como 'número'
var b = 'texto' // Infere o tipo como 'texto'
```

[No modo LAIR](https://github.com/DesignLiquido/delegua#usando-como-lair-leia-avalie-imprima-repita-em-console), podemos verificar a variável e o resultado da inferência:

```sh
delegua> var a = 1

delegua> a
{"valor":1,"tipo":"número"}
```

Uma vez inferido, o tipo da variável não muda até o final da execução.

## `tipo de`

Para obter o tipo de uma variável, podemos usar a expressão `tipo de`.

```js
var a = 1
escreva(tipo de a) // "número"
```
