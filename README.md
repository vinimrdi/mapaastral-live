# Agenda do mapaastral.live

Fila, vídeos e robô de publicação. Este ramo não vai para o site.

Conta oficial no TikTok: [@mapaastral.live](https://www.tiktok.com/@mapaastral.live). O robô só agenda em canal com esse nome.

- `fila/fila.json`: um item por peça, com data, hora de Brasília por rede, legenda de cada rede e o quadro da capa (`capa_ms`).
- `fila/signos/`: imagens e carrosséis dos 12 signos.
- `fila/*.mp4` e `fila/*-capa.jpg`: vídeos e capas, 1080 x 1920.
- `segura: true` em um item deixa aquela data fora da agenda até a legenda ser liberada.
- [INSTAGRAM.md](INSTAGRAM.md): a agenda inteira, com links e legendas, caso seja preciso publicar à mão.
- [LUAS-2027.md](LUAS-2027.md): carrossel mensal das Luas, com imagens, legendas e datas.
- [SERIE-DIARIA.md](SERIE-DIARIA.md): série de mensagens diárias de janeiro, 85 imagens com data, hora e legenda por rede. Entra depois de tudo o que já foi aprovado.
- [CARROSSEIS-ILUSTRADOS.md](CARROSSEIS-ILUSTRADOS.md): 12 carrosséis ilustrados, um por signo, de 4 a 23/1, com imagens, legenda e som.
- [DESTAQUES.md](DESTAQUES.md): os cinco destaques do Instagram e a foto de perfil clara, com arquivos, ordem e figurinhas.
- [TIKTOK.md](TIKTOK.md): a agenda do TikTok, com links, legendas e horários.
- `agenda.mjs`: robô do Buffer, DESLIGADO. O Vinicius pediu agendamento nativo em 26/12/2026.
- Conferir sem mandar nada: `npm i -g @bufferapp/cli@3.1.0 && node agenda.mjs fila --seco`.
- **Trava**: enquanto existir `fila/PARADO`, o robô não agenda nada.
- Parar tudo: desligar a tarefa "Reels" em Actions e pausar a fila no Buffer.
- Trocar um post que ainda não foi agendado: mudar `fila/fila.json`. Depois de agendado, a mudança é no Buffer.
- A chave do Buffer mora só no segredo `BUFFER_API_KEY`. Nunca neste ramo.

## Tempo de leitura
Cada texto fica parado por 0,8 s mais meio segundo por palavra, no mínimo 3,2 s, contados depois que terminou de aparecer. Troca de tela em 1,2 s, só por opacidade. De 23 a 28 s por vídeo, medidos quadro a quadro.

## Som
Melodia própria. Piano e marimba: VSCO 2 Community Edition (CC0). Natureza: gravações reais do Freesound (CC0): 425074 hmilleo, 222638 tec studios, 350578 Equality_X12, 368453 SierraHWills, 405139 Mjeno, 427085 Maxyspb, 418274 29chaza e 264312 olliehahn12.

 A imagem da Lua é da NASA (LROC, domínio público).
