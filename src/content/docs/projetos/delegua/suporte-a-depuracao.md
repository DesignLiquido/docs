---
title: "Suporte à depuração"
description: "Documentação de Suporte à depuração na linguagem Delégua."
---

Delégua possui, a partir da versão 0.4.0, suporte à depuração (_debug_). A primeira implementação foi feita usando _Sockets_, quando este núcleo da linguagem era fortemente implementado em cima de Node.js. A partir da versão 0.14.0, este suporte remoto foi movido para o pacote [`delegua-node`](https://github.com/DesignLiquido/delegua-node). 

Para implementar o suporte à depuração local, ou seja, importando o pacote numa aplicação, basta apenas ter a implementação a nível de interpretador e alguns elementos acessórios, como pontos de parada. Por isso temos um interpretador base e um interpretador com depuração, sendo que esse herda aquele. [Mais detalhes podem ser vistos aqui](https://github.com/DesignLiquido/delegua/tree/principal/fontes/interpretador).

A implementação do suporte à depuração local ocorre [na nossa extensão para o Visual Studio Code](https://github.com/DesignLiquido/vscode).
