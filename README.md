# the.astro.academy

Plataforma educativa, bóveda de recursos y comunidad práctica creada por **L. Eduardo R. (`theAstroBruh`)**, inspirada en la estética de [`the.astro.os`](https://theastrobruh.github.io/the.astro.os/) y [`CardGram`](https://theastrobruh.github.io/CardGram/).

## Características Principales

- **Catálogo Enfocado (8 Cursos Base · $20 USD c/u o $9/mes todos):**
  - Agentes (Claude, Gemini, DeepSeek) en el trabajo diario.
  - Optimización de Tokens y Contexto Multi-Modelo.
  - Prompt Engineering comparado entre modelos.
  - Generación de Imágenes (Nano Banana, Flux, GPT Image).
  - Generación de Video (Seedance, Veo, Higgsfield Genjutsu).
  - Aplicaciones Web y Páginas Web con Agentes e IA.
  - Producción YouTube + Reels automatizada (Gemini, DeepSeek, MiMo, Claude, GPT, Higgsfield Katana).
  - Agentes IA en n8n.
- **Rutas Especializadas Futuras:** Espacio dedicado para cursos avanzados o adaptados por profesión/industria.
- **Prompt Album & Bóveda de Recursos:** Prompts con vista previa visual por categoría, plantillas JSON/TSX/MD y módulos `SKILL.md` descargables.
- **Foro Clásico Personalizable:** Lectura libre, subforos curados, userbars retro, firmas, avatares/banners propios (con validación de carga segura para PNG/JPG/WebP/GIF) y GIFs de reacción.
- **Usuario, Logros y Panel Admin:** Gestión de perfil gratuita, sistema de logros desbloqueables y consola de gestión protegida por PIN SHA-256.
- **Audio Táctil Discreto:** Síntesis acústica ligera vía Web Audio API inspirada en dispositivos clásicos, con interruptor directo en la barra superior.

## Desarrollo Local

```bash
npm install
npm run dev
```

La aplicación correrá en `http://localhost:3000`.

## Build & Verificación

```bash
npm run lint
npm run build
npm run preview
```

## Despliegue en GitHub Pages

El proyecto incluye `.github/workflows/deploy.yml` configurado con rutas relativas portables (`base: './'` en `vite.config.ts`).

1. Sube este repositorio a GitHub en la rama `main`.
2. Ve a **Settings → Pages** y selecciona **GitHub Actions** como fuente de despliegue.
3. Cada push a `main` ejecutará `npm run lint`, `npm run build` y publicará `./dist` automáticamente.

## Variables Opcionales de Entorno

- `VITE_ADMIN_PIN_HASH`: Digest SHA-256 hexadecimal opcional para reemplazar el hash por defecto del acceso administrativo.
- `VITE_BASE_PATH`: Ruta base personalizada para Vite (por defecto `./`).
