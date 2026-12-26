# Reels do mapaastral.live

Fila, vídeos e robô de publicação. Este ramo não vai para o site.

Conta oficial no TikTok: [@mapaastral.live](https://www.tiktok.com/@mapaastral.live). O robô só agenda em canal com esse nome.

- `fila/fila.json`: um item por dia, com data, hora de Brasília, legenda de cada rede e o quadro da capa (`capa_ms`).
- `fila/*.mp4`: os vídeos, 1080 x 1920.
- `agenda.mjs`: agenda o TikTok no Buffer. O Instagram sai pelo Muse, fora daqui. Roda a cada 3 horas pela tarefa "Reels". Nunca agenda o mesmo dia duas vezes.
- Conferir sem mandar nada: `npm i -g @bufferapp/cli@3.1.0 && node agenda.mjs fila --seco`.
- **Trava**: enquanto existir `fila/PARADO`, o robô não agenda nada.
- Parar tudo: desligar a tarefa "Reels" em Actions e pausar a fila no Buffer.
- Trocar um post que ainda não foi agendado: mudar `fila/fila.json`. Depois de agendado, a mudança é no Buffer.
- A chave do Buffer mora só no segredo `BUFFER_API_KEY`. Nunca neste ramo.

O som é feito por código, sem amostra de terceiros. A imagem da Lua é da NASA (LROC, domínio público).
