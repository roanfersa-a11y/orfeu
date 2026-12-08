<p align="center"><img src="branding/orfeu-mark.png" width="96" alt="Orfeu"></p>

<h1 align="center">Orfeu</h1>

<p align="center">Uma peça só: a partitura no centro, as tomadas ao lado e a mixagem embaixo.</p>

A web, o app e a extensão leem e gravam o mesmo `peca.json`. A partitura é o eixo. Cada tomada é um áudio preso a um trecho dela: geração, gravação, importação ou stem. A mixagem é a ordem e o ganho dessas tomadas. A biblioteca é a lista de peças na conta de quem usa, no dataset `<usuário>/orfeu-pecas`.

| Motor | Papel | Licença do peso |
| --- | --- | --- |
| **ACE-Step 1.5** | Gerar | Apache 2.0 |
| **YuE2** | Gerar | CC BY-NC 4.0 |
| **SheetSage2** | Transcrever | CC BY-NC 4.0 |
| **Demucs** | Separar | MIT |

Os pesos não vêm neste repositório. Cada um continua com a licença de quem o publicou. YuE2 e SheetSage2 são não comerciais.

## A oficina

- `/` lista as peças.
- `/peca/[id]` é a oficina. Gerar, transcrever e separar são ações dessa página, não páginas separadas.
- `/peca/demo` abre uma peça de exemplo, sem conta.

A fila fica em [`engines/fila`](engines/fila). As três ações são `gerar`, `transcrever` e `separar`. A origem de cada uma vem só do ambiente (`MODAL_ENGINE_ORIGIN`, `MODAL_YUE2_ORIGIN`, `MODAL_TRANSCREVER_ORIGIN`, `MODAL_SEPARAR_ORIGIN`, `HF_OWNER`) e fica vazia até alguém configurar. O cliente não escolhe URL de Space nem nome de workspace.

O contrato da peça está em [`packages/peca`](packages/peca).

```mermaid
flowchart LR
  web[Web]
  app[AppFlutter]
  ext[Extensao]
  peca[peca.json]
  fila[FilaDeMotores]
  web --> peca
  app --> peca
  ext --> peca
  peca --> fila
```

## Onde está cada parte

| | O que é | Pasta |
| --- | --- | --- |
| Web | Next.js 16, React 19, Tailwind 4 | [`apps/web`](apps/web) |
| App | Flutter para Android, iPhone, iPad e Mac. O identificador é `com.roanfersa.orfeu` | [`orfeu_app`](orfeu_app) |
| Extensão | Chrome, Manifest V3. Grava um trecho e abre a peça na web | [`apps/extensao`](apps/extensao) |
| Peça | O documento e o exemplo | [`packages/peca`](packages/peca) |
| Fila | Gerar, transcrever e separar | [`engines/fila`](engines/fila) |
| Motores | Os apps Modal e os Spaces que a fila pode chamar | [`outputs/orfeu-modal`](outputs/orfeu-modal), [`outputs/orfeu-engine-space`](outputs/orfeu-engine-space), [`outputs/orfeu-acestep15-space`](outputs/orfeu-acestep15-space), [`outputs/orfeu-art-space`](outputs/orfeu-art-space), [`outputs/orfeu-transcription-api`](outputs/orfeu-transcription-api) |
| Marca | A marca e os ícones | [`branding`](branding) |

## Subir na sua conta

Este repositório não aponta para um demo público. Os endereços ficam na configuração.

1. **Web.** Node.js 24 e FFmpeg no PATH. Em `apps/web`: `npm ci`, copie `env.example` para `.env.local`, troque `seu-usuario` e `seu-workspace`, gere um `SESSION_SECRET` e rode `npm run dev`. Abre em http://localhost:3000. A peça de exemplo fica em http://localhost:3000/peca/demo.
2. **Spaces.** `HF_OWNER` é o seu usuário do Hugging Face. `work/deploy_orfeu_spaces.py` sobe Engine, ACE-Step 1.5 e Art. `work/deploy_orfeu_app.py` sobe o servidor. Os dois leem `HF_TOKEN`.
3. **Modal.** Um workspace seu, com os apps `orfeu-acestep15` e `orfeu-yue2` descritos em [`outputs/orfeu-modal/README.md`](outputs/orfeu-modal/README.md). `MODAL_PROXY_KEY` e `MODAL_PROXY_SECRET` ficam só no servidor. Enquanto `MODAL_ENGINE_ORIGIN` e `MODAL_YUE2_ORIGIN` estiverem vazias, a oficina diz que a origem não está configurada.
4. **App.** Flutter 3.44.7. Os endereços entram em Ajustes ou na compilação:

```sh
cd orfeu_app
flutter pub get
flutter run \
  --dart-define=ORFEU_APP_ORIGIN=https://seu-usuario-orfeu.hf.space \
  --dart-define=ORFEU_ENGINE_ORIGIN=https://seu-usuario-orfeu-engine.hf.space \
  --dart-define=ORFEU_ART_ORIGIN=https://seu-usuario-orfeu-art.hf.space
```

Android de teste sai pelo workflow [Orfeu app](https://github.com/roanfersa-a11y/orfeu/actions/workflows/orfeu-app.yml). iPhone e Mac ainda pedem assinatura sua.

5. **Extensão.** Carregue `apps/extensao` em `chrome://extensions` (modo desenvolvedor). Antes de transcrever, preencha `DEFAULT_SPACE` em `sheetsage.js` e `APP` em `hf-auth.js` com o seu Space e o endereço do web. Quando a partitura fica pronta, a extensão grava a peça e abre `/peca/[id]`. O workflow publica `orfeu-partitura.zip` na release `extension-latest` quando roda em `main`.

## Conferir

| Parte | Comando |
| --- | --- |
| Web | `npm run typecheck` em `apps/web` |
| App | `flutter analyze` e `flutter test` em `orfeu_app` |

O app não está na Play Store nem na App Store. A extensão não está na Chrome Web Store. O código deste repositório ainda não tem um arquivo de licença; os pesos continuam com a licença de quem os publicou.

## Marca

A marca do Orfeu é um receptor curvo, duas fitas de som e um ponto no centro. [`branding/generate.py`](branding/generate.py) desenha o mesmo vetor para o React, o Flutter, a extensão e os ícones.

<p align="center"><img src="branding/orfeu-mark.svg" width="72" alt=""> &nbsp; <img src="branding/orfeu-mark-small.svg" width="32" alt=""></p>
