<p align="center"><img src="branding/orfeu-mark.png" width="96" alt="Marca do Orfeu"></p>

<h1 align="center">Orfeu</h1>

<p align="center">
  Uma peça só: a partitura no centro, as tomadas ao lado e a mixagem embaixo.<br>
  A web, o app e a extensão leem e gravam o mesmo documento.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/Flutter-3.44-02569B?logo=flutter&logoColor=white" alt="Flutter">
  <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white" alt="Chrome">
  <img src="https://img.shields.io/badge/pe%C3%A7a-peca.json-fb5729" alt="peca.json">
</p>

<p align="center">
  <img src="docs/media/oficina.gif" width="960" alt="A oficina percorre os compassos, recebe uma gravação e abaixa o piano na mixagem">
</p>

O Orfeu fica ao lado da [Calíope](https://github.com/roanfersa-a11y/caliope): a Calíope trabalha a imagem da tela, o Orfeu trabalha o som. A extensão que grava um trecho e abre a peça tem a página [Orfeu Partitura](https://roanfersa-a11y.github.io/orfeu-partitura/).

## Sumário

- [Em uma frase](#em-uma-frase)
- [O que é uma peça](#o-que-é-uma-peça)
- [O caminho de uma peça](#o-caminho-de-uma-peça)
- [A oficina](#a-oficina)
- [A fila](#a-fila)
- [Três lugares, um documento](#três-lugares-um-documento)
- [Os motores](#os-motores)
- [Onde está cada parte](#onde-está-cada-parte)
- [Subir na sua conta](#subir-na-sua-conta)
- [A peça de exemplo](#a-peça-de-exemplo)
- [Como as imagens deste README foram feitas](#como-as-imagens-deste-readme-foram-feitas)

## Em uma frase

Você abre uma peça. A partitura é o eixo: compassos, melodia e acordes. Cada tomada é um áudio preso a um trecho dessa partitura, vindo de geração, gravação, importação ou separação. A mixagem só decide a ordem e o ganho dessas tomadas. Gerar, transcrever e separar são botões da mesma página.

## O que é uma peça

O arquivo é `peca.json`, versão 1. Não existe um segundo documento para o editor, nem um id no formato `usuário/canção`. O id da peça é um trecho curto, como `demo` ou oito caracteres hexadecimais.

A peça de exemplo, [Manhã na oficina](packages/peca/demo.json), cabe em quatro compassos:

| Compasso | Acorde | Melodia |
| --- | --- | --- |
| 1 | C | C4 semínima, E4 semínima, G4 mínima |
| 2 | Am | A4 semínima, G4 semínima, E4 mínima |
| 3 | F | F4 mínima, G4 semínima, A4 semínima |
| 4 | G | B4 semínima, G4 semínima, C5 mínima |

A fórmula é 4/4 e o andamento é 92. Uma tomada chamada "Piano de exemplo" cobre os compassos 1 a 4. A mixagem a coloca em 0 dB.

O miolo do arquivo é este:

```json
{
  "versao": 1,
  "id": "demo",
  "titulo": "Manhã na oficina",
  "partitura": { "formula": "4/4", "andamento": 92, "compassos": [] },
  "tomadas": [
    {
      "id": "tomada-demo",
      "origem": "importacao",
      "titulo": "Piano de exemplo",
      "inicioCompasso": 1,
      "fimCompasso": 4,
      "ganhoDb": 0,
      "audio": null
    }
  ],
  "mix": { "ordem": ["tomada-demo"] }
}
```

`audio` é um endereço ou um caminho. Na peça de exemplo ele fica vazio: dá para ler a partitura e mexer no ganho sem um arquivo de som.

Uma tomada só pode ter uma destas origens:

| Origem | De onde veio o áudio |
| --- | --- |
| `geracao` | A fila pediu a um motor que cantasse ou tocasse |
| `gravacao` | O microfone do app, ou uma gravação feita na oficina |
| `importacao` | Um arquivo que já existia, ou a melodia que a transcrição devolveu |
| `stem` | Uma faixa separada do resto: voz, bateria, baixo ou o que sobrou |

A mixagem não é um editor à parte. `mix.ordem` é a lista dos ids das tomadas, de cima para baixo. `ganhoDb` é o nível daquela tomada. Mudo é um booleano na própria tomada.

O contrato completo, com os campos obrigatórios, está em [`packages/peca/peca.schema.json`](packages/peca/peca.schema.json).

As peças de uma conta ficam no dataset privado `<usuário>/orfeu-pecas` do Hugging Face: um `index.json` com id, título e data, e uma pasta `pecas/<id>/peca.json` para cada peça. Sem essa conta, a web guarda as peças em `apps/web/data/pecas/`, uma pasta que não entra no git. A peça `demo` nunca é gravada nesse dataset: ela é o exemplo fixo, e as edições dela duram só enquanto o servidor está ligado.

## O caminho de uma peça

```mermaid
flowchart LR
  web[Web]
  app[App]
  ext[Extensão]
  peca[peca.json]
  fila[Fila]
  gerar[Gerar]
  transcrever[Transcrever]
  separar[Separar]
  web --> peca
  app --> peca
  ext --> peca
  peca --> fila
  fila --> gerar
  fila --> transcrever
  fila --> separar
  gerar --> peca
  transcrever --> peca
  separar --> peca
```

A extensão, o app e a web não escolhem URL de Space nem nome de workspace. Eles pedem uma ação à fila. A fila é quem sabe, pelo ambiente, para onde mandar gerar, transcrever ou separar. Quando a ação devolve um áudio, ele entra na peça como uma tomada nova, no fim da mixagem.

## A oficina

A web tem duas rotas:

- `/` lista as peças da conta. Quem não entrou vê a peça de exemplo.
- `/peca/[id]` é a oficina.

A oficina ocupa a tela inteira. Em cima, o título, a fórmula e o andamento. No centro, um cartão por compasso, com o acorde e a melodia. À direita, as tomadas, o pedido em texto e os três botões. Embaixo, um controle de ganho por tomada, de −24 dB a +12 dB.

O GIF acima percorre a peça de exemplo: acende um compasso de cada vez, recebe uma tomada de gravação nos compassos 1–4 e abaixa o piano para −6 dB. É o mesmo arranjo da página `/peca/demo`.

As rotas antigas de páginas separadas redirecionam para cá. `/demo` e os previews abrem `/peca/demo`. A lista de peças é a porta de entrada.

## A fila

<p align="center">
  <img src="docs/media/fila.gif" width="960" alt="Gerar, transcrever e separar, cada um acrescentando uma tomada à mesma peça">
</p>

Há três ações, e só três:

| Botão | O que pede | Variável de ambiente | O que entra na peça |
| --- | --- | --- | --- |
| **Gerar** | Uma música ou um trecho a partir do pedido | `MODAL_ENGINE_ORIGIN`, ou `MODAL_YUE2_ORIGIN` se a primeira estiver vazia | Tomada `geracao` |
| **Transcrever** | Melodia e acordes a partir de um áudio | `MODAL_TRANSCREVER_ORIGIN` | Tomada `importacao` |
| **Separar** | A voz, ou outra faixa, fora do resto | `MODAL_SEPARAR_ORIGIN` | Tomada `stem` |

O cliente manda `{ "acao", "id", "pedido" }` para `/api/fila`. O servidor carrega a peça, chama a origem configurada em `/orfeu/<ação>` e, se a resposta trouxer um `audio`, grava a tomada. A página atualiza com a peça que voltou.

Se a variável daquela ação estiver vazia, a fila responde que a origem não está configurada e a peça não muda. Esse é o estado de um clone novo: os botões existem, os motores não estão ligados até você colocar os endereços no ambiente. `HF_OWNER` é o usuário do Hugging Face usado nos deploys, também vazio até a configuração.

O código da fila está em [`engines/fila/fila.mjs`](engines/fila/fila.mjs). O servidor da web repete o mesmo contrato em `apps/web/lib/fila.ts`, para o build não depender de um arquivo fora da pasta do app.

## Três lugares, um documento

**Web.** Next.js 16, React 19 e Tailwind 4, em [`apps/web`](apps/web). É o servidor que guarda a peça e chama a fila. A oficina descrita acima é esta página.

**App.** Flutter para Android, iPhone, iPad e Mac, em [`orfeu_app`](orfeu_app). O identificador continua `com.roanfersa.orfeu`. Depois de entrar, há dois lugares: Peças e Oficina. Dá para ler a partitura, ouvir uma tomada, gravar outra com o microfone e pedir gerar, transcrever ou separar. Sem o endereço da web, o app abre a mesma peça de exemplo que está em `orfeu_app/assets/peca-demo.json`.

**Extensão.** Chrome, Manifest V3, em [`apps/extensao`](apps/extensao). Ela grava um trecho de um vídeo, ou do áudio de qualquer aba, pede a transcrição e monta uma peça com os compassos, os acordes e uma tomada do trecho. Em seguida abre `/peca/<id>` na web. O cliente OAuth é `/oauth/partitura`. O banco local, o cache de áudio e o `urn` da partitura se chamam `orfeu-partitura`. O zip publicado na release `extension-latest` é `orfeu-partitura.zip`. O passo a passo de instalar no Chrome está na [página da extensão](https://roanfersa-a11y.github.io/orfeu-partitura/).

Os três leem os mesmos campos. Uma peça feita na extensão abre no navegador e no celular, desde que os dois apontem para a mesma web e para a mesma conta.

## Os motores

| Motor | Entra quando | Licença do peso |
| --- | --- | --- |
| **ACE-Step 1.5** | Gerar | Apache 2.0 |
| **YuE2** | Gerar | CC BY-NC 4.0 |
| **SheetSage2** | Transcrever | CC BY-NC 4.0 |
| **Demucs** | Separar | MIT |

Os pesos não vêm neste repositório. Cada um continua com a licença de quem o publicou. YuE2 e SheetSage2 são não comerciais: um produto pago em cima desses pesos precisa da licença de quem publicou o modelo, ou de outro modelo no lugar.

Os apps que sobem esses motores estão em [`outputs/orfeu-modal`](outputs/orfeu-modal), [`outputs/orfeu-engine-space`](outputs/orfeu-engine-space), [`outputs/orfeu-acestep15-space`](outputs/orfeu-acestep15-space), [`outputs/orfeu-art-space`](outputs/orfeu-art-space) e [`outputs/orfeu-transcription-api`](outputs/orfeu-transcription-api). A oficina não cita o nome deles. Quem configura copia o endereço para a variável correspondente.

## Onde está cada parte

| | O que é | Pasta |
| --- | --- | --- |
| Web | A lista e a oficina | [`apps/web`](apps/web) |
| App | A mesma peça no celular e no Mac | [`orfeu_app`](orfeu_app) |
| Extensão | Grava um trecho e abre a peça | [`apps/extensao`](apps/extensao) |
| Peça | O schema e o exemplo | [`packages/peca`](packages/peca) |
| Fila | Gerar, transcrever e separar | [`engines/fila`](engines/fila) |
| Motores | Modal e Spaces, atrás da fila | `outputs/orfeu-*` |
| Marca | O vetor usado nos três clientes | [`branding`](branding) |

A marca é um receptor curvo, duas fitas de som e um ponto no centro. [`branding/generate.py`](branding/generate.py) desenha o mesmo vetor para o React, o Flutter, a extensão e os ícones.

## Subir na sua conta

Este repositório não aponta para um demo público. Os endereços ficam na configuração.

1. **Web.** Node.js 24 e FFmpeg no PATH. Em `apps/web`:

```sh
npm ci
cp env.example .env.local
npm run dev
```

Troque `seu-usuario` e `seu-workspace` no `.env.local` e gere um `SESSION_SECRET`. Abre em http://localhost:3000. A peça de exemplo fica em http://localhost:3000/peca/demo.

2. **Spaces.** `HF_OWNER` é o seu usuário do Hugging Face. `work/deploy_orfeu_spaces.py` sobe Engine, ACE-Step 1.5 e Art. `work/deploy_orfeu_app.py` sobe o servidor. Os dois leem `HF_TOKEN`.

3. **Modal.** Um workspace seu, com os apps `orfeu-acestep15` e `orfeu-yue2` descritos em [`outputs/orfeu-modal/README.md`](outputs/orfeu-modal/README.md). `MODAL_PROXY_KEY` e `MODAL_PROXY_SECRET` ficam só no servidor. Enquanto `MODAL_ENGINE_ORIGIN` e `MODAL_YUE2_ORIGIN` estiverem vazias, Gerar responde que a origem não está configurada.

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

5. **Extensão.** Carregue `apps/extensao` em `chrome://extensions`, com o modo desenvolvedor. Antes de transcrever, preencha `DEFAULT_SPACE` em `sheetsage.js` e `APP` em `hf-auth.js` com o seu Space e o endereço da web. Quando a partitura fica pronta, a extensão grava a peça e abre `/peca/[id]`. O workflow publica `orfeu-partitura.zip` na release `extension-latest` quando roda em `main`.

Para conferir o que está no disco:

| Parte | Comando |
| --- | --- |
| Web | `npm run typecheck` em `apps/web` |
| App | `flutter analyze` e `flutter test` em `orfeu_app` |

O app não está na Play Store nem na App Store. A extensão não está na Chrome Web Store. O código deste repositório ainda não tem um arquivo de licença. Os pesos continuam com a licença de quem os publicou.

## A peça de exemplo

`/peca/demo` não pede conta e não chama motor nenhum. Serve para ver a oficina: os quatro compassos, a tomada de piano e o controle de ganho. Gravar um ganho novo altera a peça só na memória daquele processo. Gerar, transcrever ou separar nessa página devolvem o aviso de origem vazia até as variáveis existirem.

O mesmo JSON está em três lugares, de propósito: [`packages/peca/demo.json`](packages/peca/demo.json) é o contrato, `apps/web/lib/demo-peca.json` é o que o servidor entrega, e `orfeu_app/assets/peca-demo.json` é o que o app abre sem rede.

## Como as imagens deste README foram feitas

Os dois GIFs não são uma captura de uma sessão com GPU. São a oficina desenhada quadro a quadro, com as cores da web (`#101010`, `#f5f4f2`, `#fb5729`) e os textos da peça de exemplo. Nenhum quadro mostra uma conta, um endereço de motor ou um áudio de alguém.

Para refazer:

```sh
swiftc -O docs/render-gifs.swift -o /tmp/orfeu-gifs
/tmp/orfeu-gifs docs/media
```

O script precisa do `ffmpeg` no PATH. Ele grava `docs/media/oficina.gif` e `docs/media/fila.gif` e apaga os quadros intermediários.
