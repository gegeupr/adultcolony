
# bateuma.online — frontend

Front-end Next.js minimal para o site `bateuma.online`, focado em vídeos de homens fortes e musculosos.

Quick start (development):

```bash
cd web
npm install
npm run dev
```

Deployment (Vercel):
- Create a Vercel project from this repo or the `web` folder
- Add Environment Variable `NEXT_PUBLIC_API_BASE_URL` pointing to your API (e.g. `https://api.example.com`)

Observações:
- O app usa uma página de confirmação de idade (`/age`) que bloqueia o restante do site até confirmação.
- A homepage faz fetch para `${NEXT_PUBLIC_API_BASE_URL}/search?query=...` — adapte conforme os endpoints reais da API.

Configuração avançada:
- Se sua API expõe endpoints por fonte (ex.: `/pornhub/search`, `/xhamster/search`), você pode ajustar `web/lib/api.ts` para montar rotas específicas por `source`.
- Para deploy no Vercel, defina `NEXT_PUBLIC_API_BASE_URL` nas Environment Variables do projeto.


