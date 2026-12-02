# pong-online

Pong para dois jogadores no navegador, com servidor autoritativo via WebSocket. Projeto de estudo de sincronização multiplayer.

## Rodar

```sh
npm install
npm start        # http://localhost:3000 (ou PORT=xxxx npm start)
npm test
```

Abra duas abas: a primeira conexão controla a raquete da esquerda, a segunda a da direita, as demais assistem. Controles: ↑/↓ ou W/S.

## Arquitetura

| Arquivo | Papel |
|---|---|
| `game.js` | Física pura (sem rede): raquetes, bola, colisões, placar. Compartilhado entre servidor e cliente. |
| `server.js` | Recebe inputs (`{type:'input', up, down}`), roda `step()` a 60 Hz e transmite `{type:'state', ...}` para todos. |
| `index.html` | Envia mudanças de tecla e desenha o último estado recebido. |

O cliente nunca move nada sozinho: ele só envia intenção e desenha o que o servidor manda.

## Próximos passos

1. Simular latência (atrasar `send` em ~100 ms) para ver os problemas aparecerem.
2. Interpolação: desenhar o estado de ~100 ms atrás entre dois snapshots.
3. Predição no cliente + reconciliação para a própria raquete (inputs com número de sequência).
4. Enviar estado a 20–30 Hz em vez de 60 Hz.
