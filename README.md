# Contado

App de gestão de despesas pessoais: regista a escrever ou por voz (com o dia, se o disseres), aceita mais de 150 moedas e converte-as com a taxa do dia, repete sozinha as despesas fixas, avisa quando uma categoria se aproxima do limite mensal e mostra estatísticas por semana, mês, trimestre, semestre e ano. Funciona no navegador, instala-se no computador e tem versão Android com widget. As despesas ficam só no dispositivo; a app só vai à internet buscar taxas de câmbio.

## Começar

É preciso Node 24 ou mais recente.

```bash
npm install
npm run dev      # app em http://localhost:5173
npm test         # testes dos cálculos, da voz e dos dados
npm run build    # versão web final em dist/
```

`dist/` são ficheiros estáticos e pode ser servida por qualquer alojamento com HTTPS (o microfone e a instalação exigem HTTPS).

## Web e iPhone

A cada envio para `main`, `.github/workflows/web.yml` publica `dist/` no GitHub Pages: https://franciscomramos.github.io/contado-despesas/ (em *Settings > Pages*, a origem tem de ser *GitHub Actions*).

No iPhone, abre o link no Safari e escolhe *Partilhar > Adicionar ao ecrã principal*. Não há widget, e a voz funciona pelo microfone do teclado, porque o iOS não dá reconhecimento de voz às apps web do ecrã principal.

## Arquitetura

| Pasta | Responsabilidade |
| --- | --- |
| `src/domain` | Regras puras, sem interface: dinheiro, datas, períodos, estatísticas, interpretação da voz |
| `src/data` | Base de dados local (IndexedDB), taxas de câmbio, cópias de segurança, exportar e importar Excel |
| `src/platform` | O que muda entre web e Android: voz, widget, notificações, ficheiros |
| `src/i18n` | Os 9 idiomas e os formatos de moeda e data |
| `src/features` | Um ficheiro por ecrã |
| `src/charts`, `src/ui` | Gráficos em SVG e componentes comuns |
| `android/` | Projeto Android (Capacitor), com o widget e o reconhecimento de voz nativo |

Regras que mantêm os cálculos certos:

- O dinheiro é guardado em **unidades mínimas inteiras** da sua moeda (cêntimos, ou ienes, que não têm; ver `digitsOf` em `src/domain/currencies.ts`); as datas são `AAAA-MM-DD`, sem hora nem fuso.
- Toda a escrita passa por `src/data/repository.ts`. É aí que se acrescenta uma futura sincronização: cada registo já tem `id` único e `updatedAt`.
- Nada é apagado automaticamente. Eliminar uma categoria muda as suas despesas para outra.
- A app trabalha com datas desde 1 de janeiro de 2024 (`FIRST_DAY` em `src/domain/dates.ts`). Registos mais antigos não são apagados.
- As despesas automáticas (renda, assinaturas) são criadas quando a app abre, com a data certa mesmo que tenham passado vários dias. O `id` junta a regra e a data, por isso nunca se repetem. Editar a regra só muda as próximas.
- O limite mensal é um campo da categoria e conta o mês civil inteiro. Os meses passados comparam-se com o limite atual, porque não se guarda o histórico de limites.
- `checkLimits` avisa uma vez por mês e por nível (80%, no limite, ultrapassado). O nível já avisado fica em `meta`, só neste dispositivo.
- Cada despesa guarda o valor e a moeda em que foi paga. O valor na moeda principal (`value`) calcula-se ao ler, com `createConverter`, e nunca se guarda; por isso mudar a moeda principal não altera despesas.
- A taxa de uma despesa é a da sua data. Depois de obtida fica na tabela `rates` e já não muda. Enquanto falta, usa-se a do dia mais próximo e o valor aparece com "≈".
- As taxas vêm do Frankfurter (bancos centrais) e, em reserva, da currency-api (`src/data/ratesSource.ts`). Os pedidos só levam datas e códigos de moedas. `src/data/initialRates.ts` serve quem nunca teve internet; convém renová-lo em cada versão.
- Os nomes e símbolos das moedas vão dentro da app (`currencyData.ts`, gerado por `scripts/currency-data.mjs`), porque o Android só conhece os das mais comuns.
- Ao mudar a moeda principal, os limites são convertidos uma vez e arredondados.
- A importação do Excel (`src/data/sheet.ts`) aceita `.xlsx` e `.csv` e reconhece as colunas pelo título, em qualquer dos 9 idiomas: mudar um título em `src/i18n/locales` deixa de reconhecer os ficheiros antigos. Só acrescenta; uma despesa com a mesma data, valor, moeda e nome já existe.
- O formato das datas e dos valores é uma definição (`src/domain/formats.ts`). Por omissão, as datas seguem o idioma e os valores usam `100.000,89` em todos os idiomas. O Excel exportado não muda, para a importação nunca trocar o dia com o mês.
- O tutorial (`src/features/Tutorial.tsx`) abre sozinho uma única vez, no ecrã inicial, e volta a ver-se na lâmpada das definições. Avança e recua com toques, como as stories.
- Num período a decorrer, a média por dia e a comparação usam só os dias já passados.
- A vista anual mostra só o ano civil atual; o ano anterior só entra se for pedido.

### Acrescentar coisas

- **Um idioma:** `src/i18n/languages.ts`, um ficheiro em `src/i18n/locales` (o TypeScript indica as chaves em falta), as palavras da voz em `src/domain/voice` e `android/app/src/main/res/values-xx`.
- **Um campo na despesa:** `src/domain/types.ts`, uma nova `version()` em `src/data/db.ts` se precisar de índice, a validação em `src/data/backup.ts` e o formulário.

## Android

O APK é gerado pelo GitHub Actions (`.github/workflows/android.yml`) a cada envio para `main`, e testado num emulador. Também se pode abrir a pasta `android/` no Android Studio depois de `npm run android:sync`.

### Assinar o APK

O Android só aceita uma atualização assinada com **a mesma chave** da versão instalada. A chave não está no repositório. Para o GitHub gerar APKs já assinados, cria dois segredos em *Settings > Secrets and variables > Actions*:

- `CONTADO_KEYSTORE_BASE64`: o ficheiro da chave em base64
- `CONTADO_KEYSTORE_PASSWORD`: a palavra-passe

Para lançar uma versão nova, sobe o `version` no `package.json`.
