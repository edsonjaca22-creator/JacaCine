# JacaCine — A tua televisão, num só lugar.

Plataforma de streaming de TV online (React + TypeScript + Vite + Tailwind + HLS.js).
Os canais vêm de https://iptv-org.github.io/iptv/index.m3u — nada é inventado nem fixo no código.

## Executar
```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # produção (pasta dist/)
npm run preview      # testar a build
npm run test:smoke   # parser + pesquisa (sem rede)
```
No separador **Todos os Canais**, clica em **Carregar Canais**. A lista fica em cache (IndexedDB, 6 h);
**Atualizar Lista** força novo download.

## Notas
- O pedido é feito diretamente ao GitHub Pages; se for bloqueado, usa-se o proxy `/iptv-proxy` (Vite dev/preview).
  Em hospedagem estática, configura um redirecionamento equivalente ou publica no Netlify/Vercel com rewrite.
- Muitos streams podem estar offline, restritos por região ou usar HTTP (bloqueado em páginas HTTPS). A app mostra o erro e permite **Tentar novamente**.
- Só se aceitam URLs `http(s)`; o conteúdo da lista é tratado como dados. Canais do grupo "XXX" são ignorados.
- Favoritos e recentes: LocalStorage. Grelha virtualizada: só as linhas visíveis são renderizadas.

## APK (Android)
1. Cria um repositório no GitHub e faz push deste projeto.
2. Separador **Actions → Build APK** (corre sozinho em cada push).
3. Descarrega o artefacto **JacaCine-apk** (app-debug.apk), descompacta e instala no telemóvel.
Localmente, com Android Studio: `npm run build && npx cap sync android && npx cap open android`.
