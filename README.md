<p align="center"><img src="branding/orfeu-mark.png" width="96" alt="Orfeu"></p>

<h1 align="center">Orfeu</h1>

<p align="center">Um estúdio para escrever uma canção a partir de uma frase, reorganizar uma gravação sua e transformar áudio em partitura.</p>

Orfeu junta quatro motores abertos numa mesma biblioteca, no navegador, no celular e numa extensão do Chrome.

| Motor | Papel | Licença do peso |
| --- | --- | --- |
| **ACE-Step 1.5** | Canção, instrumental, restyle, rewrite, extend e instrumento novo | Apache 2.0 |
| **YuE2** | Canção, cover a partir de partitura e instrumental guiado por melodia e acordes | CC BY-NC 4.0 |
| **SheetSage2** | Melodia, acordes e lead sheet a partir do áudio | CC BY-NC 4.0 |
| **Demucs** | Separar voz, bateria, baixo e o resto | MIT |

Os pesos não vêm neste repositório. Cada um continua com a licença de quem o publicou. YuE2 e SheetSage2 são não comerciais: um produto pago em cima desses pesos precisa da licença do autor do modelo, ou de outro modelo no lugar.

## O que o estúdio faz

**Generate.** Uma linha vira estilo e letra, e o modelo escolhido canta ou toca. Dá para escrever o próprio estilo, pedir instrumental, capa e fila de várias músicas.

**Studio.** Editor multitrilha: gravar, importar, mixer, split, undo e exportar WAV. O trecho selecionado pode ser reestilizado, reescrito, estendido, coberto pelo YuE2 ou separado em stems. Sem seleção, o estúdio acrescenta um instrumento por vez.

**Score.** SheetSage2 escreve uma lead sheet. Dá para ouvir com as notas acendendo, editar e baixar ABC, MIDI, MusicXML ou PDF.

**Library.** Canções, projetos e partituras ficam num dataset privado da conta Hugging Face de quem está logado (`<usuário>/orfeu-library`). O que foi feito no celular abre no navegador.

### YouTube to Score

A extensão grava um trecho de um vídeo, ou do áudio de qualquer aba, e devolve partitura de piano, lead sheet ou o nome das notas.

## Onde está cada parte

| | O que é | Pasta |
| --- | --- | --- |
| Web | Next.js 16, React 19, Tailwind 4. É o servidor que fala com as GPUs | [`outputs/orfeu`](outputs/orfeu) |
| App | Flutter para Android, iPhone, iPad e Mac. Sem servidor próprio | [`orfeu_app`](orfeu_app) |
| Extensão | Chrome, Manifest V3 | [`outputs/youtube-to-score-extension`](outputs/youtube-to-score-extension) |
| Motores | Spaces Gradio e os apps Modal | [`outputs/orfeu-engine-space`](outputs/orfeu-engine-space), [`outputs/orfeu-acestep15-space`](outputs/orfeu-acestep15-space), [`outputs/orfeu-art-space`](outputs/orfeu-art-space), [`outputs/orfeu-modal`](outputs/orfeu-modal) |
| Transcrição | Space SheetSage2 que a extensão chama por padrão | [`outputs/orfeu-transcription-api`](outputs/orfeu-transcription-api) |
| Spaces avulsos | Versões ZeroGPU separadas de ACE-Step 1 e YuE2, e um player de partitura independente. O web e o app atuais não chamam nenhum deles | [`outputs/orfeu-acestep-space`](outputs/orfeu-acestep-space), [`outputs/orfeu-yue2-space`](outputs/orfeu-yue2-space), [`outputs/sheetsage2-space`](outputs/sheetsage2-space) |
| No aparelho | Experimento com YuE2 e SheetSage2 em GGUF. Ainda não é o app de cima | [`flutter_app`](flutter_app) |
| Marca | A marca e os ícones | [`branding`](branding) |

```mermaid
flowchart LR
  web["Web"]
  app["App Flutter"]
  ext["Extensão"]
  server["Servidor Next.js"]
  modal["Modal: ACE-Step 1.5 e YuE2"]
  hf["Spaces ZeroGPU: partitura, stems, letras, capa"]
  hub["Dataset privado na conta de quem usa"]
  web --> server
  app --> server
  server --> modal
  web --> hf
  app --> hf
  ext --> hf
  web --> hub
  app --> hub
```

ACE-Step 1.5 e YuE2-Turbo só rodam nas GPUs Modal, por rotas autenticadas do servidor. Partitura, stems, letras, capa e os rewrites do ACE-Step 1 que fogem da janela de 3 a 90 segundos usam a cota ZeroGPU de quem está logado. Contas próprias (Google, Apple ou link por e-mail) existem no código e só ligam quando um projeto Supabase é configurado. O passo a passo está em [`outputs/orfeu/docs/orfeu-accounts.md`](outputs/orfeu/docs/orfeu-accounts.md).

## Subir na sua conta

Este repositório não aponta para um demo público. Os endereços ficam na configuração.

1. **Web.** Node.js 24 e FFmpeg no PATH. Em `outputs/orfeu`: `npm ci`, copie `env.example` para `.env.local`, troque `seu-usuario` e `seu-workspace`, gere um `SESSION_SECRET` e rode `npm run dev`. Abre em http://localhost:3000. O estúdio sem login, só para olhar a interface, fica em http://localhost:3000/preview/studio.
2. **Spaces.** `HF_OWNER` é o seu usuário do Hugging Face. `work/deploy_orfeu_spaces.py` sobe Engine, ACE-Step 1.5 e Art. `work/deploy_orfeu_app.py` sobe o servidor. Os dois leem `HF_TOKEN`.
3. **Modal.** Um workspace seu, com os apps `orfeu-acestep15` e `orfeu-yue2` descritos em [`outputs/orfeu-modal/README.md`](outputs/orfeu-modal/README.md). `MODAL_PROXY_KEY` e `MODAL_PROXY_SECRET` ficam só no servidor.
4. **App.** Flutter 3.44.7. Os endereços entram em Ajustes ou na compilação:

```sh
cd orfeu_app
flutter pub get
flutter run \
  --dart-define=ORFEU_APP_ORIGIN=https://seu-usuario-orfeu.hf.space \
  --dart-define=ORFEU_ENGINE_ORIGIN=https://seu-usuario-orfeu-engine.hf.space \
  --dart-define=ORFEU_ART_ORIGIN=https://seu-usuario-orfeu-art.hf.space
```

O identificador do app é `com.roanfersa.orfeu`. Android de teste sai pelo workflow [Orfeu app](https://github.com/roanfersa-a11y/orfeu/actions/workflows/orfeu-app.yml). iPhone e Mac ainda pedem assinatura sua.

5. **Extensão.** Carregue `outputs/youtube-to-score-extension` em `chrome://extensions` (modo desenvolvedor). Antes de transcrever, preencha `DEFAULT_SPACE` em `sheetsage.js` e `APP` em `hf-auth.js` com o seu Space e o endereço do web. O workflow da extensão publica o ZIP na release `extension-latest` quando roda em `main`.

## Conferir

| Parte | Comando |
| --- | --- |
| Web | `npm run typecheck` em `outputs/orfeu` |
| App | `flutter analyze` e `flutter test` em `orfeu_app` |
| Experimento no aparelho | `flutter analyze` e `flutter test` em `flutter_app` |

## O que este repositório ainda não é

O app não está na Play Store nem na App Store. A extensão não está na Chrome Web Store. No estúdio do celular ainda não dá para arrastar nem aparar um clipe. `flutter_app` explora inferência no aparelho: o runtime está amarrado, a geração com peso real no iPhone não foi medida, e o pacote Android desse experimento não existe. Nada nessa pasta deve ser anunciado como velocidade ou compatibilidade de celular.

## Para onde levar

A ordem que mais deixa o projeto publicável de verdade:

1. **Deploy seu no ar**, com Space, Modal e um login que uma segunda pessoa consiga completar. Sem isso o repositório é código sem produto.
2. **Licença do código.** Os pesos já têm a delas. O código deste repositório ainda não declara uma licença, então quem clona não tem permissão clara para reutilizar.
3. **Uma ação de cada vez com ouvir, aceitar e descartar.** O resultado de uma geração entra no projeto assim que fica pronto. Um take temporário evita que um job atrasado cubra uma edição feita no meio.
4. **Paridade do estúdio no celular:** arrastar, aparar e o mesmo take do item anterior.
5. **Partitura e stems no mesmo lugar da geração.** Hoje quem entra com conta própria ainda precisa ligar uma conta Hugging Face para ZeroGPU. Levar SheetSage2 e Demucs para o Modal fecha esse buraco.
6. **Medir antes de prometer.** Quatro gravações curtas, três seeds, e anotar letra, tempo, emenda e fim. O experimento no aparelho só entra na página principal depois de um número medido num iPhone.

## Marca

A marca do Orfeu é um receptor curvo, duas fitas de som e um ponto no centro. [`branding/generate.py`](branding/generate.py) desenha o mesmo vetor para o React, o Flutter, a extensão e os ícones.

<p align="center"><img src="branding/orfeu-mark.svg" width="72" alt=""> &nbsp; <img src="branding/orfeu-mark-small.svg" width="32" alt=""></p>
