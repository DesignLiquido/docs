---
title: "Asserções e testes unitários"
description: "Documentação de Asserções e testes unitários na linguagem Delégua."
---

Delégua se inspira no ecossistema de testes de outras três linguagens: Python, Rust, e D, bem como _frameworks_ de testes como Pytest e Jest. Uma parte deste ecossistema é implementada neste núcleo, outra parte é implementada em [`delegua-node`](https://github.com/DesignLiquido/delegua-node), e mais outra na [extensão da Design Líquido para VSCode e editores derivados](https://github.com/DesignLiquido/vscode).

A parte implementada aqui é feita pela palavra reservada `asserção` ou `assercao`, que pode ser tanto uma declaração quanto uma função nativa. Uma asserção verdadeira executa normalmente, sem mensagens. Uma asserção falsa emite uma exceção, reportada na saída padrão caso não haja um bloco `tente ... pegue` para tratar essa exceção. [Por exemplo](https://designliquido.github.io/delegua-web/?codigo=Ly8gQ29tbyBkZWNsYXJh5+NvDQphc3NlcufjbyB2ZXJkYWRlaXJvDQphc3NlcmNhbyBmYWxzbyAvLyBBIGFzc2Vy5+NvIGZhbGhvdS4NCg0KLy8gQ29tbyBmdW7n428gbmF0aXZhDQphc3Nlcufjbyh2ZXJkYWRlaXJvKQ0KYXNzZXJjYW8oZmFsc28pIC8vIEEgYXNzZXLn428gZmFsaG91Lg==): 

```js
// Como declaração
asserção verdadeiro
assercao falso // Erro na linha 3: A asserção falhou.

// Como função nativa
asserção(verdadeiro)
assercao(falso) // Erro na linha 7: A asserção falhou.
```

Usando um bloco `tente ... pegue`, [podemos usar da seguinte forma](https://designliquido.github.io/delegua-web/?codigo=dGVudGUgew0KICAgIGFzc2VyY2FvIDIgPT0gMg0KfSBwZWd1ZSB7DQogICAgZXNjcmV2YSgiRXN0YSBtZW5zYWdlbSBu428gZGV2ZSBzZXIgZXNjcml0YSBuYSBzYe1kYS4iKTsNCn0NCg0KdGVudGUgew0KICAgIGFzc2Vy5+NvIDIgPT0gMQ0KfSBwZWd1ZSB7DQogICAgZXNjcmV2YSgiMiBu428gcGFyZWNlIHNlciBpZ3VhbCBhIDEuIik7DQp9):

```js
tente {
    assercao 2 == 2
} pegue {
    escreva("Esta mensagem não deve ser escrita na saída.");
}

tente {
    asserção 2 == 1
} pegue {
    escreva("2 não parece ser igual a 1."); // Apenas esta linha será escrita.
}
```

A função nativa suporta dois parâmetros, sendo o segundo parâmetro [uma mensagem personalizada de erro](https://designliquido.github.io/delegua-web/?codigo=YXNzZXLn428oMiA9PSAxLCAiMiBu428gcGFyZWNlIHNlciBpZ3VhbCBhIDEuIik=):

```js
asserção(2 == 1, "2 não parece ser igual a 1.") // Erro na linha 1: 2 não parece ser igual a 1.
```

## Aplicações de `asserção`

Scripts simples não requerem uma suíte inteira de testes unitários. Neste sentido, `asserção` é um mecanismo bastante simples de testes, nativo da linguagem. Além disso, `asserção` pode ser perfeitamente usada com a suíte de testes unitários de Delégua, implementada em `delegua-node`.
