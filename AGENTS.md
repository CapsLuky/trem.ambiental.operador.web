# Operator portal maintenance

Read [README.md](README.md) for the Angular 22 toolchain, Compose setup, MySQL fixtures, role table, JWT response format and gallery. Keep UI text in Brazilian Portuguese and documentation in English.

- Preserve the NgModule contexts, route guards, shared services, original typography and existing NG-ZORRO design. Operators register consumers, weigh materials and deliver orders. Administrators also maintain products and stock, inspect rankings and cancel weighings. NG-ZORRO tables support combined filters, sorting on the ranking page, pagination and XLSX export from history and orders.
- Keep same-origin /api/v1 requests and the development proxy aligned with nginx.conf. Never embed secrets or old environment URLs. Keep JWTs out of logs. Verify permissions with real sessions.
- Use Node 22.23.2 and npm ci. Run npm run build -- --configuration production and npm run test:ci. Update Angular, CLI, CDK, TypeScript and NG-ZORRO together with their supported peer ranges.
- To verify locally, start the four services from the sibling API repository with ./init-demo.sh and docker compose up --build -d --wait. Run npm --prefix tests run portfolio there after installing Playwright and Chromium. Use fresh demo data and inspect desktop and mobile images in docs/portfolio. Never capture login credentials.
