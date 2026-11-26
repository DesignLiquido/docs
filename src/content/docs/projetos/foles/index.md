---
title: "FolEs"
description: "Documentação e guias do projeto FolEs."
---

FolEs é uma linguagem de estilização de [documentos LMHT](https://github.com/DesignLiquido/LMHT) 100% em português, combinando qualidades das linguagens em que se inspira, CSS e SASS.

Um exemplo de código é apresentado abaixo:

```foles
lmht {
    tamanho-fonte: 16px;
}
```

O estilo se aplica num documento LMHT como este:

```lmht
<lmht>
    <cabeça>
    </cabeça>
    <corpo>
        <p>Exemplo de documento LMHT</p>
    </corpo>
</lmht>
```

Neste caso, selecionamos a estrutura `<lmht>` e aplicamos nela um modificador, `tamanho-fonte`, com o valor de 16 pixels (`16px`). Todo e qualquer texto dentro da estrutura `<lmht>` será modificado.

FolEs, assim como CSS e SASS, prioriza seletores mais precisos sobre seletores mais genéricos. Se modificarmos o primeiro exemplo para:

```foles
lmht {
    tamanho-fonte: 16px;
}

.teste {
    tamanho-fonte: 12px;
}
```

E nosso documento LMHT para:

```lmht
<lmht>
    <cabeça>
    </cabeça>
    <corpo>
        <p>Exemplo de documento LMHT</p>
        <p class="teste">Segundo parágrafo</p>
    </corpo>
</lmht>
```

O primeiro parágrafo terá 16 pixels de tamanho, e o segundo parágrafo terá 12 pixels de tamanho, por ter um seletor mais preciso (neste caso, um seletor por classe).
