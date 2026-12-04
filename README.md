# MfeTags

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.22.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Web Component no shell (atividadengx)

O projeto publica `<mfe-crud-tags>` via `@angular/elements`, com `ViewEncapsulation.ShadowDom`.

- Build de producao: `npm run build` gera `dist/mfe-tags/browser/main.js` com nome estavel (`scripts/postbuild.mjs`).
- Container: `Dockerfile` (Node 22 -> Nginx) + `nginx.conf` com CORS e `main.js` sem cache.
- API: `json-server` em `http://localhost:1083/tags` (porta 1083 para nao conflitar com projetos).
- Registro na shell: `microfrontends.json` -> `{ "tag": "mfe-crud-tags", "url": "/mfe/tags/main.js" }`.

## Identificação e vínculo das tags

- Novos registros recebem **ID numérico sequencial** com 3 dígitos (`001`, `002`, ...),
  calculado a partir do maior ID existente. O formulário não usa mais UUID.
- O botão **Selecionar** publica a tag em `window` (`apicenter:tag-selected`) e em
  `localStorage` (`apicenter:selectedTag`), consumida pelos MFEs **API Gateway** e **Members**.
- O Tags CRUD escuta `apicenter:gateway-tag-applied` e `apicenter:member-tag-applied`
  para exibir a confirmação do vínculo.
- `db.json` começa sem tags de exemplo: as tags são criadas pelo usuário e vinculadas
  aos gateways/membros existentes.
