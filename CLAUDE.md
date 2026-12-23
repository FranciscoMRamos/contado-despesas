# Contado

- Interface em português de Portugal; comentários e documentação também.
- Depois de alterar, correr `npm test` e `npm run build` (inclui a verificação de tipos). Node 24+.
- `src/domain` não importa React nem a base de dados (só o tipo `Lang` de i18n). Dinheiro em cêntimos, datas `AAAA-MM-DD`.
- Escrever dados só através de `src/data/repository.ts`.
- Textos visíveis vivem em `src/i18n/locales`, nos 9 idiomas; os do widget e atalhos em `android/app/src/main/res/values*`.
- Uma mudança na base de dados exige uma nova `version()` em `src/data/db.ts`; nunca alterar versões antigas.
- Nunca colocar a chave de assinatura no repositório.
