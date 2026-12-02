<p align="center">
  <img src="icon.png" width="96" height="96" alt="">
</p>

<h1 align="center">Arvudoro</h1>

<p align="center">
  O timer pomodoro em que cada pausa faz você se mexer.<br>
  <a href="https://github.com/samoaste/arvudoro/releases/latest">Baixar</a> ·
  <a href="README.md">English</a> ·
  <a href="CONTRIBUTING.md">Contribuir</a>
</p>

Cada pausa é um treino curto de kettlebell: nove exercícios mostrados juntos
num grid animado, feitos em sequência como uma série. Descanse e repita, em
três séries. Gratuito e de código aberto.

<p align="center">
  <img src="docs/demo.gif" alt="Demonstrações animadas de swing, clean e desenvolvimento, agachamento goblet e pullover com kettlebell" width="720">
</p>

<p align="center">
  <img src="docs/screenshots/break-pt.png" width="240" alt="Treino da pausa em grid">
  <img src="docs/screenshots/rest-pt.png" width="240" alt="Descanso entre séries">
</p>

## Recursos

- **Timer**: foco, pausa curta, pausa longa e rodadas. Ícone na bandeja com o
  progresso, notificações, sons, janela sempre no topo e início automático.
- **Pausas com kettlebell**: cada pausa é um circuito de nove exercícios
  (remada, clean, swing, agachamento, rosca, tríceps, pullover ou supino no
  chão, halo ou abdominal, flexão ou desenvolvimento), todos com animação e
  dicas de execução. Toque num exercício para vê-lo grande.
- **Séries, não cronômetros**: faça o grid inteiro, toque em *Série feita*,
  descanse e comece a próxima (três por padrão). O treino continua aberto se
  o tempo da pausa acabar antes.
- **Variedade**: 23 exercícios em nove grupos; cada grupo muda de uma pausa
  para a outra.
- **Estatísticas**: pomodoros, minutos de foco, repetições e dias seguidos.
- **Português do Brasil e inglês**, temas escuro e claro, fonte do sistema.
- **Privado**: sem conta e sem telemetria. Tudo fica no seu computador
  ([privacidade](PRIVACY.md)).

Atalhos: <kbd>Espaço</kbd> inicia/pausa · <kbd>S</kbd> pula · <kbd>R</kbd>
reinicia a etapa · <kbd>Enter</kbd> marca a série / começa a próxima · <kbd>Esc</kbd> fecha o treino · <kbd>Ctrl</kbd>+<kbd>1</kbd>/<kbd>2</kbd>/<kbd>,</kbd>
timer, estatísticas, ajustes.

## Download

Baixe a versão mais recente para Linux, macOS ou Windows em
[Releases](https://github.com/samoaste/arvudoro/releases/latest). O app se
atualiza sozinho.

| Sistema | Arquivo | Observações |
|---|---|---|
| Linux | `arvudoro-<versão>-linux-x86_64.tar.gz` (ou `arm64`) | O jeito mais fácil sem root é a instalação em uma linha abaixo. Precisa do `webkit2gtk-4.1` (já vem no Ubuntu 22.04+ e Fedora 38+). |
| macOS 14+ | `arvudoro-<versão>.zip` / `.dmg` | Ainda sem notarização: na primeira vez, clique com o botão direito → Abrir. |
| Windows 10/11 | `arvudoro-<versão>-win.zip` | Extraia e rode `arvudoro.exe`. Versão beta. |

Para instalar em qualquer Linux só para o seu usuário (em `~/.local`, sem root; rode de novo para atualizar):

```sh
curl -fsSL https://raw.githubusercontent.com/samoaste/arvudoro/main/packaging/linux/install.sh | sh
```

Para desinstalar, use o mesmo comando seguido de `-s -- --uninstall`.

## Desenvolvimento

O Arvudoro é um app [tinyjs](https://tinyjs.app): backend em txiki.js e uma
webview nativa, com cerca de 10 MB.

```sh
curl -fsSL https://tinyjs.app/install | sh   # uma vez
tinyjs dev       # roda com hot reload
npm test         # testes do treino e do catálogo (Node 22+)
tinyjs build     # empacota para o sistema atual
```

Adicionar um exercício é adicionar dados, não desenhar. Veja o
[CONTRIBUTING.md](CONTRIBUTING.md).

## Apoie

O Arvudoro é gratuito. Se ele te ajuda a se mexer, você pode
[me pagar um café](https://buymeacoffee.com/samoaste).

## Aviso de saúde

Os exercícios são movimentos gerais de condicionamento, não orientação médica.
Respeite seus limites e pare se sentir dor.

## Licença

[MIT](LICENSE). Sons e animações foram criados para este projeto.
