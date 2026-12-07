<div align="center">

<img src="src/assets/images/astro-academy-icon.svg" alt="the.astro.academy" width="120" height="120" />

<h1>🪐 the.astro.academy</h1>

> **Plataforma educativa, bóveda de recursos y comunidad práctica creada por [theAstroBruh](https://github.com/theastrobruh), inspirada en la estética retro-futurista de [the.astro.os](https://theastrobruh.github.io/the.astro.os/) y [CardGram](https://theastrobruh.github.io/CardGram/).**

[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)](https://github.com/theastrobruh/the.astro.academy/actions)
[![GitHub Pages](https://img.shields.io/badge/Live%20on-GitHub%20Pages-222?logo=github&logoColor=white)](https://theastrobruh.github.io/the.astro.academy/)
[![React 19](https://img.shields.io/badge/React%2019-v19.0.1-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-v7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-v8.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Version](https://img.shields.io/badge/Version-v1.0.0-00E5FF)](#)

<br/>

[**🎓 Open the.astro.academy**](https://theastrobruh.github.io/the.astro.academy/) · [**🪐 the.astro.os**](https://theastrobruh.github.io/the.astro.os/) · [**🎴 CardGram**](https://theastrobruh.github.io/CardGram/) · [**☕ Support the Project**](https://ko-fi.com/theastrobruh)

</div>

---

## ✨ Un Ecosistema, Múltiples Mundos: La Conexión `the.astro`

**the.astro.academy** forma parte del universo creativo desarrollado por **L. Eduardo R. ([theAstroBruh](https://github.com/theastrobruh))** bajo la misma filosofía de ingeniería web retro-futurista, estética espacial y ejecución directa en el navegador:

```
                          ┌───────────────────────────┐
                          │   theAstroBruh Universe   │
                          └─────────────┬─────────────┘
                                        │
          ┌─────────────────────────────┼─────────────────────────────┐
          ▼                             ▼                             ▼
┌───────────────────┐         ┌───────────────────┐         ┌───────────────────┐
│   the.astro.os    │         │  the.astro.academy│         │     CardGram      │
│ Cosmic Physics OS │         │  AI & Dev Academy │         │  3D eCard & TCG   │
└───────────────────┘         └───────────────────┘         └───────────────────┘
```

- **the.astro.academy** es el **centro de formación, bóveda de prompts y comunidad**: cursos prácticos de IA aplicada, recursos descargables y foro clásico personalizable.
- **the.astro.os** funciona como el **sistema operativo web anfitrión** con motor de físicas 2D en tiempo real.
- **CardGram** es el **estudio 3D coleccionable** para renderizado de cartas holográficas.

---

## 🚀 Características Principales

| | Módulo | Detalles |
|---|---|---|
| 🎓 | **Catálogo Enfocado (8 Cursos Base)** | `$20 USD c/u` o `$9/mes` todos: Agentes (Claude, Gemini, DeepSeek), Optimización de Tokens y Contexto Multi-Modelo, Prompt Engineering comparado, Generación de Imágenes (Nano Banana, Flux, GPT Image), Generación de Video (Seedance, Veo, Higgsfield Genjutsu), Apps & Webs con Agentes e IA, Producción YouTube + Reels automatizada y Agentes IA en n8n. |
| 🧭 | **Rutas Especializadas Futuras** | Espacio dedicado para cursos avanzados o adaptados por profesión e industria. |
| 🗂️ | **Prompt Album & Bóveda de Recursos** | Prompts con vista previa visual por categoría, plantillas `JSON` / `TSX` / `MD` y módulos `SKILL.md` descargables. |
| 💬 | **Foro Clásico Personalizable** | Lectura libre, subforos curados, userbars retro, firmas, avatares/banners propios (con validación segura para `PNG`/`JPG`/`WebP`/`GIF`) y GIFs de reacción. |
| 🏆 | **Usuario, Logros y Panel Admin** | Gestión de perfil gratuita, sistema de logros desbloqueables y consola administrativa protegida por PIN SHA-256. |
| 🔊 | **Audio Táctil Discreto** | Síntesis acústica ligera vía Web Audio API inspirada en dispositivos clásicos, con interruptor directo en la barra superior. |

---

## 🛠️ Stack Tecnológico

- **Frontend:** React 19 + TypeScript 7
- **Bundler:** Vite 8.4 (`base: './'` para rutas relativas portables)
- **Estilos:** Tailwind CSS v4 + Motion + Lucide Icons
- **Audio:** Web Audio API procedural

---

## 💻 Desarrollo Local

```bash
npm install
npm run dev
```

La aplicación correrá en `http://localhost:3000`.

### Build & Verificación

```bash
npm run lint
npm run build
npm run preview
```

---

## 🌐 Despliegue en GitHub Pages (GitHub Actions)

El proyecto incluye [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) configurado con rutas relativas portables (`base: './'` en `vite.config.ts`).

1. Sube este repositorio a GitHub en la rama `main` (asegurando incluir `package-lock.json`).
2. Ve a **Settings → Pages** y selecciona **GitHub Actions** como fuente de despliegue.
3. Cada push a `main` ejecutará `npm ci`, `npm run lint`, `npm run build` y publicará `./dist` automáticamente.

---

## ⚙️ Variables Opcionales de Entorno

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_ADMIN_PIN_HASH` | Digest SHA-256 hexadecimal opcional para reemplazar el hash por defecto del acceso administrativo. | *(hash por defecto)* |
| `VITE_BASE_PATH` | Ruta base personalizada para Vite. | `./` |
