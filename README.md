# Trem Ambiental · Operator portal

Operators register consumers, weigh materials and deliver orders. Administrators also maintain products and stock, inspect rankings and cancel weighings. NG-ZORRO tables support combined filters, sorting on the ranking page, pagination and XLSX export from history and orders.

## Local demo

Check out `trem.ambiental.api`, `trem.ambiental.operador.web` and `trem.ambiental.consumidor.web` in one parent directory. Use Docker Compose, a POSIX shell and OpenSSL.

```sh
cd ../trem.ambiental.api
./init-demo.sh
docker compose up --build -d --wait
```

Open [the operator portal](http://localhost:4200) and use `operador@example.test` with `DEMO_OPERADOR` from the API's private .env. The two Nginx services share product photos and proxy /api/ to the .NET 10 backend. The internal MySQL 8.4 database initializes demo records on first start. Credentials are hashed with BCrypt. All outbound demo mail stays in /mail inside the API container.

Search for Marina Costa, choose Plástico PET and enter 5 kg. Confirm the 100-point credit. Open the order list after checkout, select the new order number and mark it Entregue.

| Role | Demo account | Scope |
| --- | --- | --- |
| 1 | admin@example.test | Administration and all desk operations |
| 2 | operador@example.test | Consumer registration, weighing and fulfillment |
| 3 | consumidor@example.test | Own account, rewards, cart and orders |
| 4 | parceiro@example.test | Partner features and existing API permissions |

Only roles 1 and 2 may sign into the operator portal. Refer to the [API guide](../trem.ambiental.api/README.md) for the account variables, standalone backend settings and the status codes.

## Development

Use Node 22.23.2, Angular 22.3.4, CLI 22.3.2, CDK 22.3.5, NG-ZORRO 22.2.1, TypeScript 6.0.3, RxJS 7.8.2, zone.js 0.16.4 and @auth0/angular-jwt 5.2.0. The history and order tables export XLSX files with write-excel-file 4.1.23. Run these commands in this repository with the demo stack running.

```sh
npm ci
npm run build -- --configuration production
npm run test:ci
npm start
```

The development server listens on port 4300. Its proxy targets the API on 8080 and product images on 4201. Karma uses Jasmine and ChromeHeadless. Set CHROME_BIN to a local Chromium executable if needed.

Feature modules, routes, page components and API services live under src/app/contexto. Shared navigation, helpers and guards live under src/app/common. The authentication service posts email and senha to /api/v1/Autenticacao/login. Requests to /api/ carry the JWT. Check success, payload, messages and errors. A false payload can indicate a rejected business operation. Keep API authorization independent of menu visibility.

## Browser verification

Use a fresh disposable demo database. From the API directory run the following commands. The test changes data, checks balances and inventory through the UI, API and MySQL, and refreshes both galleries.

```sh
npm ci --prefix tests
(cd tests && npx playwright install chromium)
npm --prefix tests run portfolio
```

## Portfolio

![Operator · login](docs/portfolio/01-login.png)

![Operator · cadastro](docs/portfolio/02-cadastro.png)

![Operator · pesagem](docs/portfolio/03-pesagem.png)

![Operator · historico](docs/portfolio/04-historico.png)

![Operator · ranking](docs/portfolio/05-ranking.png)

![Operator · estoque](docs/portfolio/06-estoque.png)

![Operator · pedidos](docs/portfolio/07-pedidos.png)

![Operator · entrega](docs/portfolio/08-entrega.png)

[Desktop and mobile captures](docs/portfolio/)
