---
title: "Variáveis"
description: "Documentação de Variáveis na linguagem Delégua."
---

Também chamadas de primitivas. São as estruturas mais básicas de Delégua.

# Variáveis

Variáveis são as primeiras estruturas de dados que todo programador aprende. São caracterizadas por ter um nome e armazenar um valor em memória.

São declaradas com `variavel`, `variável` ou simplesmente `var`.

```js
variavel variavel1 = "1"; // Aqui declaro uma variável chamada `variavel1`, um texto, cujo valor é "1".
```

Variáveis podem ter seus valores alterados a qualquer momento do código.

```js
var a = "1";
a = "2";
escreva(a); // escreve 2 na saída
```

# Constantes

Constantes também armazenam um valor em memória, mas este valor não pode ser modificado até a finalização da execução.

São declaradas com `constante`, `fixo` ou simplesmente `const`.

```js
const a = "1";
a = "2"; // Erro
```

# Atribuição múltipla

Delégua suporta atribuição múltipla de variáveis, ou seja, várias variáveis podem ser declaradas na mesma linha:

```js
var a, b, c = "1", 2, "Olá Mundo";
escreva(a, b, c); // escreve na saída -> 1 2 Olá Mundo
```

O mesmo suporte existe para constantes.

```js
const g, h, i = 10, "Olá Mundo", 15;
escreva(g, h, i); // escreve na saída -> 10 Olá Mundo 15
```

A quantidade de identificadores a esquerda tem que ser igual a quantidade de valores à direita, caso contrário é gerado erro na declaração das variáveis.

# Literais

Literais são todas e quaisquer construções que representam valores fixos no código. Por exemplo, números e textos são literais. Há outros exemplos, como vetores e dicionários, mencionados em suas respectivas seções.

# Tipos de dados

Delégua trabalha com os seguintes tipos de dados:

- [Texto](/docs/projetos/delegua/estruturas-de-dados-elementares/#texto);
- [Número](/docs/projetos/delegua/estruturas-de-dados-elementares/#número);
- [Nulo](/docs/projetos/delegua/estruturas-de-dados-elementares/#nulo);
- [Lógico, Binário ou Booleano](/docs/projetos/delegua/estruturas-de-dados-elementares/#l%C3%B3gico);
- [Vetor](/docs/projetos/delegua/estruturas-de-dados-elementares/#vetor);
- [Tupla](/docs/projetos/delegua/estruturas-de-dados-elementares/#tupla)
- [Dicionário](/docs/projetos/delegua/estruturas-de-dados-elementares/#dicionário).

Normalmente Delégua infere o tipo de uma variável ou constante, mas o tipo pode ser também explicitamente informado se assim for necessário:

```js
var t: texto = "Variável com tipo"
```

O suporte a tipos explícitos foi implementado na versão 0.22.0.

Uma vez que o tipo de uma variável é definido, a variável não poderá receber valores de outros tipos. Por exemplo, a construção abaixo terá erro:

```js
var nome: texto = "Fernando"
nome = 10 // Erro
```

Para evitar o problema, o tipo especial `qualquer` pode ser usado:

```js
var nome: qualquer = "Fernando"
nome = 10 // Ok
```

No entanto, o uso de `qualquer` pode ser restrito se o código for compilado, e dependendo do compilador Delégua usado. Verifique com o fornecedor do compilador como é o suporte a `qualquer`. Pode ser que o código tenha que ser convertido antes de ser compilado. 

Para converter variáveis ou constantes em outros tipos de dados, [veja aqui as funções disponíveis](/docs/projetos/delegua/funcoes-nativas/#convers%C3%B5es-de-tipos). 

## Texto

Variáveis do tipo texto são expressas com `" "` ou `' '`.

```js
var texto = "abc";
var texto2 = 'abc';
var texto3: texto = 'abc';
```

Por definição, variáveis e literais do tipo texto são [vetores]((/docs/projetos/delegua/estruturas-de-dados-elementares/#vetores)), ou seja, podem ter seus elementos acessados por um índice, que pode ser positivo ou negativo. Se positivo, a busca pelo valor é feita da esquerda para a direita (do primeiro elemento até o último). Se negativo, a busca é feita da direita para a esquerda (do último elemento até o primeiro):

```js
escreva("abc"[0]); // a
escreva(texto[-1]); // c
```

Caso a posição não exista, a linguagem devolverá um erro de execução.

### Interpolação de texto

Delégua suporta interpolação de texto, ou seja, quando um texto possui em seu conteúdo algo como `${minha_variavel}`, e se `minha_variável` foi definida anteriormente, o novo texto terá o valor de `minha_variavel`.

Exemplo:

```js
var minha_variavel = "Strogonoff"
escreva("Eu gosto de ${minha_variavel}") // Escreverá "Eu gosto de Strogonoff"
```

### Métodos de texto

Todos os métodos de texto podem ser acessados colocando um ponto ao final da variável, constante ou literal de texto. 

#### `aparar()`

Remove espaços em branco do início e do final de um texto.

```js
var t = "   meu texto com espaços no início e no fim       "
escreva("|" + t.aparar() + "|") // "|meu texto com espaços no início e no fim|"
```

#### `apararFim()`

Remove espaços em branco apenas do final de um texto.

```js
var t = "   meu texto com espaços no início e no fim       "
escreva("|" + t.apararFim() + "|") // "|   meu texto com espaços no início e no fim|"
```

#### `apararInicio()`

Remove espaços em branco apenas do início de um texto.

```js
var t = "   meu texto com espaços no início e no fim       "
escreva("|" + t.apararInicio() + "|") // "|meu texto com espaços no início e no fim       |"
```

#### `concatenar()`

Junta dois textos, retornando como resultado um terceiro texto com o resultado da junção dos dois textos.

```js
var t1 = "um" 
var t2 = "dois três"
escreva(t1.concatenar(t2)) // "umdois três"
```

#### `dividir()`

Transforma um texto em um vetor de outros textos, separando cada parte do texto pelo delimitador passado como parâmetro.

```js
var t = "um dois três"
t.dividir(' ') // ['um','dois','três']
```

#### `encontrar()`

Retorna o índice inicial de um subtexto passado como primeiro parâmetro. Retorna -1 caso não encontre.

```js
var t = "um dois três"
escreva(t.encontrar("dois")) // 3
escreva(t.encontrar("quatro")) // -1
```

Este método também aceita um segundo parâmetro, para indicar a posição inicial de pesquisa no texto.

```js
var t = "um dois três"
escreva(t.encontrar("dois", 4)) // -1
```

#### `fatiar()`

Extrai trechos (fatias) do texto, devolvendo a parte fatiada. O texto cuja fatia foi extraída não é modificado.

```js
var t = "Um dois três quatro"
t.fatiar() // "um dois três quatro", ou seja, não faz coisa alguma.
t.fatiar(2, 7) // "dois"
t.fatiar(8, 12) // "três"
t.fatiar(8) // "três quatro", ou seja, seleciona tudo da posição 8 até o final do texto.
```

#### `inclui()`

Verifica se o texto contém outro texto, passado como parâmetro.

```js
var t = "um dois três"
escreva(t.inclui("dois")) // verdadeiro
escreva(t.inclui("quatro")) // falso
```

#### `maiusculo()`

Devolve um texto com todos os caracteres do texto de origem em maiúsculo.

```js
var t = "tudo em minúsculo"
escreva(t.maiusculo()) // Imprimirá "TUDO EM MINÚSCULO"
```

#### `minusculo()`

Devolve um texto com todos os caracteres do texto de origem em minúsculo.

```js
var t = "TUDO EM MAIÚSCULO"
escreva(t.minusculo()) // Imprimirá "tudo em maiúsculo"
```

#### `substituir()`

Substitui uma porção de um texto, se a porção do texto procurada existir. O primeiro parâmetro é a porção a ser procurada, e o segundo parâmetro é a nova porção.

```js
var t = "Eu gosto de caju"
escreva(t.substituir("caju", "graviola")) // Resultado será "Eu gosto de graviola"
```

#### `subtexto()`

Sinônimo de `fatiar()`: Extrai um subtexto do texto, devolvendo esse subtexto. O texto cujo subtexto foi extraído não é modificado.

```js
var t = "Eu gosto de caju e de graviola"
t.subtexto(3, 16) // Resultado será "gosto de caju"
```

#### `tamanho()`

Devolve o número de caracteres de um texto.

```js
var t = "Um dois três quatro"
escreva(t.tamanho()) // 19
```

#### `tudoMaiusculo()`

Devolve verdadeiro se todos os caracteres alfabéticos do texto estão em maiúsculo, e falso em caso contrário.

```js
var t1 = "TUDO EM MAIÚSCULO"
var t2 = "Tudo em Maiúsculo"
escreva(t1.tudoMaiusculo()) // verdadeiro
escreva(t2.tudoMaiusculo()) // falso
```

#### `tudoMinusculo()`

Devolve verdadeiro se todos os caracteres alfabéticos do texto estão em minúsculo, e falso em caso contrário.

```js
var t1 = "tudo em minúsculo"
var t2 = "Tudo em Minúsculo"
escreva(t1.tudoMinusculo()) // verdadeiro
escreva(t2.tudoMinusculo()) // falso
```

## Número, Inteiro, Longo, Real e Decimal

Números são inteiros ou de ponto flutuante (com parte decimal). Por padrão, todos os números são armazenados como ponto flutuante.

```js
var numeroInteiro = 3;

var numeroFlutuante = 8.5;
```

Normalmente, números carregam o tipo `número`, mas podem carregar também ou o tipo `inteiro`, quando convertidos explicitamente para inteiro, ou `real`. O tipo `inteiro` é um subtipo de `número`, e `decimal` é um sinônimo de `real`, normalmente usado em compiladores de Delégua.

O maior número inteiro em Delégua é 9007199254740991 (2⁵³ - 1), e o menor é -9007199254740991 (ou -(2⁵³ - 1)). Já para números reais, que possuem parte decimal (também chamados de números de ponto flutuante), o maior valor é 1.7976931348623157e+308, e o menor valor é 5e-324. 

Há também o tipo `longo` usado para números inteiros bem grandes. Longos normalmente não podem ser convertidos de volta para `número`, porque números ocupam 64 bytes de tamanho, e longos são de tamanho de bytes variável. 

### Métodos de número

Todos os métodos de número podem ser acessados colocando um ponto ao final da variável, constante ou literal de número. 

#### `absoluto()`

Retorna a versão absoluta de um número, ou seja, seu valor sem sinal.

```js
var n = -5
escreva(n.absoluto()) // 5
```

#### `arredondarParaBaixo()`

Arredonda um número para baixo, ou seja, descarta sua parte decimal. 

```js
var valor = 5.7
escreva(valor.arredondarParaBaixo()) // 5
```

#### `arredondarParaCima()`

Arredonda um número para cima, ou seja, descarta sua parte decimal a adiciona 1 à parte inteira.

```js
var valor = 2.5
escreva(valor.arredondarParaCima()) // 3
```

#### `formatar()`

Formata um número com separadores de decimal e separadores de milhar. O número de casas decimais pode ser especificado.

```js
var n = 1234.5689
escreva(n.formatar()) // 1.234,56
escreva(n.formatar({ minimoCasasDecimais: 2, maximoCasasDecimais: 3 })) // 1.234,568
```

## Lógico

Tipo de variável que pode conter apenas dois valores: `verdadeiro` ou `falso`.

```js
var variavel1 = verdadeiro;
var variavel0 = falso;
```

## Vetor

Vetores, ou listas, são variáveis com capacidade de armazenar 0 ou mais valores. São úteis em ocasiões em que é necessário executar uma lógica com múltiplos valores.

Vetores são declarados com `[]` e seus elementos são separados por `,`.

```js
var vetor = [1, "2"]
var vetorVazio = []

escreva([1, "2"][0]) // retorna 1
escreva(vetor[2]) // retorna erro por índice solicitado ser maior que o tamanho do vetor
```

Vetores podem ter valores de diferentes tipos:

```js
var vetor = [1, "2"]
vetor[1] = 3
escreva(vetor) // retorna [1, 3]
```

Se necessário, podem ser inicializados com tipos. O tipo é o nome da estrutura de dados elementar, seguido por `[]`:

```js
var vetor1: qualquer[] = [1, "2"]
var vetor2: número[] = [5, 4, 3, 2, 1]
```

Vetores aumentam de tamanho dinamicamente, se necessário:

```js
var vetor = [1, "2"]
vetor[2] = 3
escreva(vetor) // retorna [1, 2, 3]
```

Caso uma nova posição no vetor seja maior que o tamanho, todas as posições entre o último elemento anterior e o novo último elemento são preenchidas com `nulo`:

```js
var vetor = [1, "2"]
vetor[3] = 3
escreva(vetor) // retorna [1, 2, nulo, 3]
```

O índice usado para acessar um elemento de um vetor é um número inteiro. Se for zero ou positivo, a posição a ser acessada conta a partir do primeiro elemento do vetor. Caso seja negativo, a posição a ser acessada conta a partir do último elemento do vetor.

Textos são também vetores de caracteres. Portanto, podem ser acessados usando índices:

```js
var texto = "abc"
var texto2 = 'abc'

escreva("abc"[0]) // a
escreva(texto[-1]) // c
```

### Métodos de vetor

#### `adicionar()`

Adiciona um elemento ao final do vetor.

```js
var v = []
v.adicionar(7)
v.adicionar(5)
v.adicionar(3)
escreva(v) // [7, 5, 3]
```

#### `concatenar()`

Concatena dois vetores, ou seja, junta os elementos de dois vetores, gerando um terceiro vetor com os elementos dos dois vetores.

```js
var v = [7, 5, 3]
escreva(v.concatenar([1, 2, 4])) // [7, 5, 3, 1, 2, 4]
```

#### `empilhar()`

Assim como `adicionar()`, adiciona um elemento ao final do vetor. Se o vetor fosse visto na vertical, como uma pilha de elementos, estaríamos empilhando o elemento no topo da pilha.

```js
var v = []
v.empilhar(7)
v.empilhar(5)
v.empilhar(3)
escreva(v) // [7, 5, 3]
```

#### `encaixar()`

Método usado para encaixar um vetor em uma determinada posição de outro vetor. Também pode ser usado para excluir elementos de um vetor. É equivalente ao método `splice()` para _arrays_ em JavaScript.

Se usamos `encaixar` com apenas um parâmetro, este parâmetro é usado para indicar a nova posição inicial do vetor, devolvendo os ítens removidos antes dessa posição inicial:

```js
var frutas = ["maçã", "banana", "morango", "laranja", "uva"]
var alimentos = frutas.encaixar(1)
escreva(alimentos) // ['maçã']
escreva(frutas) // ["banana", "morango", "laranja", "uva"]
```

Se usamos `encaixar` com dois parâmetros, o primeiro parâmetro indica a posição inicial em que a operação de exclusão deve ocorrer, e o segundo parâmetro indica quantos ítens são excluídos:

```js
var frutas = ["maçã", "banana", "morango", "laranja", "uva"]
var alimentos = frutas.encaixar(0, 3)
escreva(alimentos) // ['maçã', 'banana', 'morango', 'uva']
```

Se usamos `encaixar` com três ou mais parâmetros, o primeiro parâmetro indica a posição inicial em que a operação deve ocorrer, o segundo parâmetro indica quantos ítens são excluídos a partir da posição inicial, e os demais parâmetros indicam quais elementos devem ser inseridos no lugar da posição inicial.

```js
var frutas = ["maçã", "banana", "morango", "laranja", "uva"]
var alimentos = frutas.encaixar(3, 1, "abacate", "caqui")
escreva(frutas) // ["laranja"]
escreva(alimentos) // ['maçã', 'banana', 'morango', 'abacate', 'caqui', 'uva']
```

#### `fatiar()`

Extrai trechos (fatias) do vetor, devolvendo a parte fatiada. O vetor cuja fatia foi extraída não é modificado.

```js
var v = [1, 2, 3, 4, 5]
escreva(v.fatiar()) // "[1, 2, 3, 4, 5]", ou seja, não faz coisa alguma.
escreva(v.fatiar(2, 4)) // "[3, 4]"
escreva(v.fatiar(2)) // "[3, 4, 5]", ou seja, extrai trecho da 3ª posição até o final do vetor.
```

#### `filtrarPor()`

Devolve todos os elementos de um vetor cujo resultado da execução de uma função, passada por parâmetro, seja verdadeiro.

```js
var listaDeIdades = [91, 32, 15, 44, 12, 18, 101];

funcao checarIdade(idade) {
  retorna(idade >= 18);
}

escreva(filtrarPor(listaDeIdades, checarIdade)) // [91, 32, 44, 18, 101]
```

#### `inclui()`

Verifica se o elemento passado por parâmetro existe no vetor.

```js
var v = [1, 2, 3]
escreva(v.inclui(2)) // verdadeiro
escreva(v.inclui(4)) // falso
```

#### `inverter()`

Devolve um vetor cujo resultado contém os elementos invertidos do vetor original.

```js
var v = [1, 2, 3]
escreva(v.inverter()) // [3, 2, 1]
```

#### `juntar()`

Junta os elementos de um vetor em um texto. O argumento do método é o separador de elementos.

```js
var v = [1, 2, 3]
escreva(v.juntar(':')) // "1:2:3", um texto.
```

Se não for fornecido um argumento, vírgula é considerado como o separador padrão.

```js
var v = [1, 2, 3]
escreva(v.juntar()) // "1,2,3"
```

#### `mapear()`

Para cada elemento do vetor, executa uma função passada por parâmetro. O resultado da execução dessa função é adicionado ao retorno.

```js
var v = [1, 2, 3, 4, 5]
var funcaoPotenciasDeDois = funcao (n) { retorna n ** 2 }
escreva(v.mapear(funcaoPotenciasDeDois)) // [1, 4, 9, 16, 25]
```

#### `ordenar()`

A ordenação padrão é ascendente, ou seja, para o caso de números, a ordem fica do menor para o maior.

```js
var v = [4, 2, 12, 5]
escreva(v.ordenar()) // [2, 4, 5, 12]
```

Para o caso de textos, a ordenação é feita em ordem lexicográfica (alfabética, caractere a caractere).

```js
var v = ["aaa", "a", "aba", "abb", "abc"]
escreva(v.ordenar()) // ["a", "aaa", "aba", "abb", "abc"]
```

`ordenar()` também aceita um argumento que descreve como a ordenação deve ser feita, através de uma função que retorna inteiros. O algoritmo é a ordenação bolha. Se o inteiro for maior que zero, os elementos devem ser trocados de lugar:

```js
var numeros = [4, 2, 12, 8]
numeros.ordenar(funcao(a, b) {
    retorna b - a
})
escreva(numeros) // [12, 8, 4, 2]
```

`ordenar()` modifica o vetor original.

#### `remover(elemento)`

Remove o elemento de um vetor, se existir.

```js
var vetor = [1, 2, 3]
vetor.remover(2)
escreva(vetor) // [1, 3]
```

#### `removerPrimeiro()`

Remove o primeiro elemento de um vetor, se existir.

```js
var vetor = [1, 2, 3]
var primeiroElemento = vetor.removerPrimeiro()
escreva(primeiroElemento) // 1
escreva(vetor) // [2, 3]
```

#### `removerUltimo()`

Remove o último elemento de um vetor, se existir.

```js
var vetor = [1, 2, 3]
var ultimoElemento = vetor.removerUltimo()
escreva(ultimoElemento) // 3
escreva(vetor) // [1, 2]
```

#### `somar()`

Soma os elementos de um vetor. Os elementos precisam ser números.

```js
var vetor = [1, 2, 3, 4, 5]
escreva(vetor.somar()) // 15
```

#### `tamanho()`

Devolve o número de elementos de um vetor.

```js
var vetor = [0, 1, 2, 3, 4]
escreva(vetor.tamanho()) // 5
```

### Compreensão de listas

Delégua possui capacidade para compreensão de listas (ou compreensão de vetores). Dado um vetor, é possível gerar outro, usando dentro de colchetes uma notação especial usando `para cada`:

```js
var lista = [1, 2, 3, 4, 5]
var minhaListaCompreensao = [x para cada x em lista se x % 2 == 0] // Compreensão de listas para números pares
escreva(minhaListaCompreensao) // [2. 4]
```

Neste exemplo, começamos com uma expressão que dirá o valor final de cada elemento do novo vetor ou lista. Para fins de simplicidade, utilizamos apenas `x`, ou seja, adicionamos no novo vetor uma cópia simples de cada elemento do vetor original. A expressão é seguida de `para cada`, e o que é esperado depois de `para cada` é o nome do identificador que pode ser usado na expressão inicial, ou seja, `x`. Nosso vetor `lista` tem 5 elementos, que, ao ser iterado, definirá uma variável `x` que terá os valores, 1, 2, 3, 4 e 5. 

Após o nome da variável de iteração, usamos a palavra reservada `em`, e logo após, é esperado o identificador de um vetor. No nosso exemplo, `lista`. 

Opcionalmente, podemos filtrar valores do vetor resultante, usando `se` e uma expressão que deve retornar verdadeiro para o elemento ser adicionado ao vetor resultante.

Como a compreensão de listas pode começar por uma expressão, nada nos impede de fazer algo assim:

```js
var lista = [1, 2, 3, 4, 5]
var minhaListaCompreensao = [x * 4 para cada x em lista se x % 2 == 0]
escreva(minhaListaCompreensao) // [8, 16]
```

### Fatiamento por intervalo (`[início:fim:passo]`)

Além do método `fatiar()`, Delégua também suporta fatiamento diretamente com colchetes, usando `:` para separar início, fim e passo (opcional), no estilo de outras linguagens como Python.

```js
var v = [1, 2, 3, 4, 5]
escreva(v[1:4])   // "[2, 3, 4]"
escreva(v[:3])    // "[1, 2, 3]", início omitido equivale a 0
escreva(v[2:])    // "[3, 4, 5]", fim omitido vai até o final do vetor
escreva(v[:])     // "[1, 2, 3, 4, 5]", cópia do vetor inteiro
```

O fim do intervalo é sempre exclusivo, ou seja, `v[1:4]` pega os elementos das posições 1, 2 e 3, sem incluir o da posição 4.

Assim como no acesso normal por índice, posições negativas contam a partir do final do vetor:

```js
var v = [1, 2, 3, 4, 5]
escreva(v[-3:])   // "[3, 4, 5]", equivale a v[v.tamanho() - 3:]
escreva(v[:-2])   // "[1, 2, 3]", equivale a v[:v.tamanho() - 2]
```

É possível informar um terceiro valor, o passo, para pular elementos ou percorrer o vetor de trás para frente:

```js
var v = [1, 2, 3, 4, 5]
escreva(v[::2])   // "[1, 3, 5]", pula de 2 em 2
escreva(v[::-1])  // "[5, 4, 3, 2, 1]", vetor invertido
```

Se início ou fim ficarem fora do alcance do vetor, o fatiamento não lança erro: ele simplesmente retorna o que existir dentro do alcance válido (o mesmo comportamento de `fatiar()`).

```js
var v = [1, 2, 3]
escreva(v[0:10])  // "[1, 2, 3]", fim além do tamanho é ajustado ao final do vetor
```

Fatiamento por intervalo também funciona com textos e tuplas, com a mesma sintaxe e regras:

```js
var nome = "arquivo.delegua"
escreva(nome[-8:])  // ".delegua"
```

## Dicionário

Dicionários são estruturas que contêm uma chave de identificação única e um valor associado a ela: não existem dois elementos distintos em um dicionário com a mesma chave, mas duas chaves diferentes podem ter um mesmo valor. Chaves podem ser acessadas ou por literais de texto entre colchetes (`dicionario['chave']`) ou por ponto seguido pelo nome da chave (`dicionario.chave`).

```js
var dicionario = {}; // declarando dicionário vazio
dicionario = {'a':'b'}; // atribuindo um dicionário à variável
escreva(dicionario['a']); // 'b'
escreva(dicionario.a); // também escreve 'b'

var dicionario = {};
dicionario['a'] = 'b'; // retorna novo dicionário {'a':'b'}

var dicionario = {'a': 1};
dicionario['a'] = 2; // retorna novo dicionário {'a': 2}
escreva(dicionario['a']); // 2
escreva(dicionario.a); // também escreve 2
```

A partir da versão 0.39.1, apenas os seguintes tipos elementares são aceitos como chaves de dicionários:

- Número
- Texto
- Lógico
- Tupla

### Métodos de dicionário

#### `chaves()`

```js
var dici = {'a': 1, 'b': 2}
escreva(dici.chaves()) // ['a', 'b']
```

#### `contém()` ou `contem()`

```js
var dici = {'a': 1, 'b': 2}
escreva(dici.contém('a')) // verdadeiro
escreva(dici.contem('a')) // verdadeiro
escreva(dici.contém('f')) // falso
escreva(dici.contem('f')) // falso
```

#### `remover()`

```js
var dici = {'a': 1, 'b': 2}
dici.remover('a')
escreva(dici) // {'b': 2}
```

#### `valores()`

```js
var dici = { 'a': 1, 'b': 2}
escreva(dici.valores()) // [1, 2]
```

## Tupla

A partir da versão [0.32.0](https://github.com/DesignLiquido/delegua/releases/tag/0.32.0), Delégua passou a contar com o tipo de dado tupla. Tuplas são estruturas de dados semelhantes a listas, mas com uma diferença fundamental: elas são imutáveis. Isso significa que, uma vez que uma tupla é criada, seus elementos não podem ser alterados, adicionados ou removidos.

```js
var t = [(1, 2)]
escreva(t[0]) // 1
t[0] = 3 // Deve dar erro.
```

## Nulo

Estrutura de dados vazia.

```js
var variavel;
escreva(variavel); // retorna `nulo`, pois `variavel` não possui valor

var variavelNula = nulo; // também pode ser atribuído explicitamente o valor `nulo`
```

## Comparação de igualdade

Para que dois objetos sejam comparados como verdade, devem ser do mesmo tipo e do mesmo valor. Caso os objetos sejam de diferentes tipos, ainda que o valor seja semelhante, a comparação de igualdade resultará no valor `falso`.

Considere os seguintes exemplos:

```js
1 == 1; // `verdadeiro`
"1" == "1"; // `verdadeiro`
nulo == nulo; // `verdadeiro`

"1" == "2"; // `falso`
1 == 2; // `falso`
1 == "1"; // `falso`
```
