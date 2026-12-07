# Candela Obscura — fichas e mesa virtual

Fichas de personagem, ficha do círculo e uma mesa virtual (VTT) com sala em tempo real, cena, tokens, desenho, trilha sonora e **névoa de guerra (fog)**. Uso pessoal.

## Como rodar

O projeto usa módulos ES, que o navegador **não carrega abrindo o `index.html` com duplo clique** (`file://`). Sirva a pasta por HTTP:

```bash
npm start                       # ou: python3 -m http.server 8000
```

Hospedagem estática (GitHub Pages, Firebase Hosting etc.) funciona como antes: basta publicar a pasta inteira.

## Estrutura

```
index.html            esqueleto da página (sem JS nem CSS inline)
css/                  estilos, na mesma ordem de cascata do original
  base · layout · home · sheet · components · sheet-extras · vtt · fog · ficha-drawer
js/
  main.js             ponto de entrada: registra páginas e liga os eventos
  config/             firebase.js (credenciais do projeto) e constants.js
  core/               dom, toast, modal, roteador por hash e ícones SVG (icons.js)
  data/               regras, habilidades, fichas prontas e textos de ajuda
  sheet/              estado, telas, dados, eventos, retrato e importar/exportar
  vtt/                sala (Firebase e P2P), cena, música, biblioteca, ações,
                      sheet-drawer (painel "Minha ficha" do jogador)
    board/            quadro da cena: traços, tokens, barra e interação
      fog/            névoa: geometry (pura), state, render, sync, controller, toolbar
tests/                testes automatizados (node --test)
```

Cada módulo tem um comentário no topo dizendo o que faz. Quem precisa de um módulo o importa explicitamente; nada depende de variáveis globais, exceto `firebase` e `Peer`, que vêm dos `<script>` de CDN.

## Ficha dentro da cena (jogador)

- **Ao entrar na sala**, o jogador escolhe com qual ficha entra (a atual vem marcada). Essa ficha é a que o mestre vê.
- Conectado, o botão **Minha ficha** abre a ficha completa num painel, sem sair da cena:
  - **desktop:** painel à direita; o mapa e as rolagens se ajustam e continuam visíveis;
  - **celular:** gaveta que sobe de baixo; a página ganha folga para rolar até o mapa.
- No topo do painel: trocar de personagem, **+ Nova** ficha e a **última rolagem** da mesa. As rolagens completas continuam na coluna **Rolagens**.
- Mexer na ficha repinta só o painel; o mapa, o zoom e os tokens não são redesenhados.
- **Esc** ou ✕ fecha o painel. Ele só existe na página Cena e para quem é jogador na sala.

## Névoa de guerra (fog)

Na página **Cena**, como mestre com a sala no Firebase, aparece a barra **Névoa** abaixo das ferramentas do quadro.

- **Névoa: ligada/desligada** liga ou desliga para todos. Cada cena tem a sua, e ela começa desligada.
- Ligada, os jogadores veem a cena **toda preta**, exceto:
  - o entorno dos **tokens de jogadores**, até a distância de **Visão** (borda suave);
  - as **áreas reveladas** que você desenhar.
- Você vê a névoa **translúcida**, com o contorno dourado das áreas e o alcance de cada token.
- **Revelar**: `□` quadrado, `▭` retângulo, `○` círculo (clique no centro e arraste). O tamanho é o do arraste.
- `⌫` apaga a área em que você clicar · `↶` desfaz a última · **Cobrir tudo** apaga todas as áreas.
- **Visão**: de 0,5 a 20 casas, padrão **4**. Uma casa é a largura de um token, então ajuste o tamanho dos tokens (controle da barra de ferramentas) para igualar uma casa do mapa.
- **Prévia** mostra a cena como os jogadores a veem.
- NPCs e marcadores fora da visão ficam **escondidos** para os jogadores. Tokens de jogadores nunca somem.

Os dados ficam em `salas/{código}/boards/{cena}/fog` (`on`, `r` e `shapes`), dentro do mesmo ramo `salas` que a sala já usa.

### Limitações

- A névoa é visual: a imagem inteira ainda chega ao navegador dos jogadores (quem abrir as ferramentas de desenvolvedor pode ver). Para mesa de amigos costuma bastar.
- Como os desenhos e tokens, só existe no modo Firebase, não no P2P de reserva.
- A visão é compartilhada entre todos os tokens de jogadores e não considera paredes.
- Uma área já criada não é movida nem redimensionada: apague e desenhe de novo.
- Só o mestre altera a névoa **na interface**. Para impedir também no banco, restrinja a escrita em `salas/*/boards/*/fog` nas regras do Realtime Database.

## Testes

```bash
npm test
```

Cobre a geometria da névoa (quadrado perfeito, bordas, círculo, visibilidade, validação de dados da rede).

## Formatação

Os módulos novos da névoa seguem `.prettierrc`. O restante veio do arquivo original, escrito em linhas muito longas, e foi apenas dividido em módulos, sem mudança de comportamento. Para padronizar tudo de uma vez: `npm run format` (usa o Prettier, que baixa na primeira execução).

## Firebase

`js/config/firebase.js` guarda a configuração do projeto. Esses valores identificam o projeto no navegador e não são segredo; a proteção dos dados vem das **regras do banco** no console do Firebase. Deixando `databaseURL` vazio, o app volta ao P2P (PeerJS).
