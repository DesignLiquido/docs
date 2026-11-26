---
title: "Exceções"
description: "Documentação de Exceções na linguagem Delégua."
---

Em programação, é natural haver partes da execução que causam eventos problemáticos. Estes são chamados de *exceções* e pedem uma resolução pelo desenvolvedor. 

Um exemplo comum de exceção é uma operação entre tipos diferentes. Por exemplo:

```js
escreva(1 > "2")
```

Neste caso, o Interpretador Delégua levanta uma exceção do tipo `ErroEmTempoDeExecucao`, e a mensagem "Operadores precisam ser números". Isso porque não é possível usar o operador maior para um literal inteiro e um literal texto. 

Exceções são bastante comuns em qualquer código de qualquer linguagem. Em Delégua, existe uma construção especial, chamada `tente ... pegue ... finalmente`, ou apenas `tente`, que executa esperando uma exceção dentro do escopo:

```js
tente {  
  1 > "2" // Aqui ocorre uma exceção

  escreva("sucesso")
} pegue {
  escreva("Ocorreu uma exceção.")
} finalmente {
  escreva("Ocorrendo exceção ou não, eu sempre executo")
}
```

Se você precisa saber qual foi o erro, pode usar `pegue` contendo um parâmetro como argumento:

```js
tente {  
  1 > "2" // Aqui ocorre uma exceção

  escreva("sucesso")
} pegue (erro) {
  escreva(erro) // Este comando irá executar, escrevendo o erro na saída padrão.
}
```

Esse parâmetro em `pegue` não é suportado em Égua Clássico.

## `falhar`

Se por algum motivo o código precisa provocar uma exceção, temos o comando `falhar`, que cria uma exceção no ponto onde é executado, interrompendo a execução:

```js
falhar "Um erro econteceu aqui."
```

Ou seja:

```js
tente {  
  falhar "Um erro econteceu aqui."

  escreva("sucesso") // Não escreve, como nos exemplos anteriores.
} pegue (erro) {
  escreva(erro) // Escreve "Um erro econteceu aqui."
}
```

Há também a forma `falhar()`, como função nativa:

```js
tente {
    falhar("erro proposital")
} pegue {
    escreva("capturado")
}
```

Ambas as formas, quando recebem um texto, envelopam esse texto num objeto de exceção, implementado pela classe `Excecao`. Portanto, o argumento de `pegue`, quando informado, é da classe `Excecao` por padrão. Um exemplo anterior pode ser escrito da seguinte forma:

```js
tente {  
  falhar "Um erro econteceu aqui."

  escreva("sucesso") // Não escreve, como nos exemplos anteriores.
} pegue (erro: Excecao) {
  escreva(erro.mensagem) // Escreve "Um erro econteceu aqui."
}
```

A classe `Excecao` possui apenas uma propriedade, `mensagem`. Na prática `escreva(erro)` e `escreva(erro.mensagem)` irão escrever a mesma coisa (`"Um erro econteceu aqui."`).

### Estendendo `Excecao`

Espera-se que `Excecao` seja estendida quando necessário. Por exemplo:

```js
classe ErroA herda Excecao {
    construtor(mensagem) { super("Erro A: " + mensagem) }
}

classe ErroB herda Excecao {
    construtor(mensagem) { super("Erro B: " + mensagem) }
}
```

Isso permite o uso de mais de um bloco `pegue` juntamente com um bloco `tente`:

```js
tente {
    falhar ErroA("sou A")
} pegue (ex: ErroB) {
    escreva("B")
} pegue (ex: ErroA) {
    escreva(ex.mensagem)
} pegue { // Caso geral: qualquer outra `Excecao`
    escreva("genérico")
}
```
