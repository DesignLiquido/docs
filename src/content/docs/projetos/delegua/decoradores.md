---
title: "Decoradores"
description: "Documentação de Decoradores na linguagem Delégua."
---

A partir da versão 0.29.0, Delégua possui suporte a decoradores.

Decoradores são estruturas da linguagem que adicionam uma informação relevante a ser usada pela própria linguagem ou por algum _framework_ como [Liquido](https://github.com/DesignLiquido/liquido). Por exemplo:

```js
classe Quadrado {
    @minimo(valor=0)
    lado: número
}
```

Aqui definimos um decorador chamado `minimo`, que recebe um parâmetro, `valor`, com o valor 0. Em _frameworks_ como Liquido, se usamos esta classe para representar os dados de um formulário, e nele temos um campo valor cujo valor precisa ser zero ou positivo, podemos implementar uma validação de formulário que verifica por esse decorador `minimo` existe para a propriedade, qual o valor definido, e se o usuário define no formulário um número negativo, o _framework_ é capaz de validá-lo sem lógica adicional. 

Decoradores seguem o mesmo princípio de anotações para [.NET](https://learn.microsoft.com/pt-br/dotnet/csharp/advanced-topics/reflection-and-attributes/) e [Java](https://pt.wikipedia.org/wiki/Annotation_(java)).

Decoradores podem ser usados em:

- Funções;
- Classes;
- Propriedades de classes;
- Métodos de classes.

## Funções de decoradores

Decoradores por si só não executam código. Se isso é desejado, é possível anexar a um decorador uma função de decorador, chamada de _envelope de decorador_. Por exemplo:

```js
função de decorador cronometrar(f) {
    retorna funcao() {
        escreva("antes")
        f()
        escreva("depois")
    }
}

@cronometrar
função minhaFuncao() {
    escreva("executando")
}

minhaFuncao() // Resultados: 
              // antes
              // executando
              // depois
```

Uma função de decorador pede uma referência a uma função como primeiro parâmetro.
