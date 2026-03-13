# Guía de despliegue en Cloudflare Workers

Pasos para conectar este repositorio a Cloudflare Workers y desplegarlo automáticamente.

---

## Requisitos previos

- Cuenta en [Cloudflare](https://dash.cloudflare.com) (gratuita)
- Cuenta en GitHub con este repositorio subido
- Node.js 18+ instalado en tu máquina local

---

## 1. Instalar Wrangler (CLI de Cloudflare)

```bash
npm install
```

---

## 2. Autenticarse en Cloudflare

```bash
npx wrangler login
```

Abrirá el navegador. Acepta los permisos. Solo necesitas hacerlo una vez.

---

## 3. Probar en local

```bash
npm run dev
```

Abre `http://localhost:8787` para ver la web antes de publicar.

---

## 4. Primer despliegue manual

```bash
npm run deploy
```

Cloudflare te dará una URL del tipo `https://web-personal-seguridad.TU_USUARIO.workers.dev`

---

## 5. Conectar GitHub para despliegue automático (CI/CD)

### Opción A — Desde el dashboard de Cloudflare (más fácil para principiantes)

1. Ve a [dash.cloudflare.com](https://dash.cloudflare.com)
2. Selecciona tu cuenta → **Workers & Pages**
3. Clic en **Create** → **Connect to Git**
4. Autoriza GitHub y selecciona este repositorio
5. Configura:
   - **Framework preset**: None
   - **Build command**: *(dejar vacío)*
   - **Build output directory**: `public`
6. Haz clic en **Save and Deploy**

Cada vez que hagas `git push` a la rama `main`, Cloudflare desplegará automáticamente.

### Opción B — GitHub Actions (más control)

Crea el archivo `.github/workflows/deploy.yml` con:

```yaml
name: Deploy to Cloudflare Workers

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies
        run: npm ci

      - name: Deploy to Cloudflare
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
```

Luego añade el secreto en GitHub:
1. Ve a tu repositorio → **Settings** → **Secrets and variables** → **Actions**
2. Crea `CLOUDFLARE_API_TOKEN` con un token de Cloudflare con permisos de Workers

Para crear el token en Cloudflare:
**My Profile** → **API Tokens** → **Create Token** → plantilla **Edit Cloudflare Workers**

---

## 6. Añadir dominio personalizado (opcional)

1. En Cloudflare Dashboard → tu Worker → **Settings** → **Triggers**
2. Clic en **Add Custom Domain**
3. Escribe tu dominio (debe estar en Cloudflare DNS)

---

## 7. Variables de entorno y secretos

**Variables no sensibles** → en `wrangler.toml` bajo `[vars]`

**Secretos sensibles** (API keys, tokens) → NUNCA en el código:
```bash
npx wrangler secret put NOMBRE_DEL_SECRETO
```

---

## Estructura del proyecto

```
.
├── src/
│   └── worker.js          # Worker principal (cabeceras de seguridad)
├── public/
│   ├── index.html          # Página de inicio
│   ├── seguridad.html      # Sección de seguridad informática
│   ├── ocio.html           # Sección de ocio
│   ├── sobre-mi.html       # Página "Sobre mí"
│   ├── 404.html            # Página de error personalizada
│   ├── css/
│   │   └── style.css       # Estilos globales
│   └── js/
│       └── main.js         # JavaScript del cliente
├── wrangler.toml            # Configuración de Cloudflare Workers
├── package.json
└── .gitignore
```

---

## Cabeceras de seguridad incluidas

El worker aplica automáticamente en cada respuesta:

| Cabecera | Qué protege |
|---|---|
| `Strict-Transport-Security` | Fuerza HTTPS siempre |
| `X-Content-Type-Options` | Evita MIME sniffing |
| `X-Frame-Options: DENY` | Previene clickjacking |
| `Content-Security-Policy` | Controla recursos cargados |
| `Referrer-Policy` | Limita información enviada |
| `Permissions-Policy` | Desactiva APIs del navegador no usadas |
| `Cache-Control` | Optimiza velocidad de carga |

Puedes verificarlas en [securityheaders.com](https://securityheaders.com) una vez desplegado.
