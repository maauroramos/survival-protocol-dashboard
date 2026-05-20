## Objetivo

1. El botón al lado de "Connect Wallet" debe decir **Portfolio** (inglés base) y traducirse según el idioma elegido (ES: "Portafolio", HI: "पोर्टफोलियो", ZH: "投资组合"), y debe llevar a `/portfolio`.
2. El selector de idioma del sidebar debe traducir **toda la web**, no sólo cambiar la bandera.

## Cambios

### 1. Sistema i18n (nuevo)
- `src/lib/i18n.tsx`: `LanguageProvider` + hook `useT()`.
  - Estado `lang` (`EN | ES | HI | ZH`) persistido en `localStorage` (`survives:lang`).
  - Sincronización entre pestañas vía `storage` event.
  - `useT()` devuelve `{ t, lang, setLang }` donde `t("key")` resuelve contra el diccionario activo.
- Diccionario `translations` con keys agrupadas: `nav.*`, `topbar.*`, `portfolio.*`, `tournament.*`, `tokens.*`, `home.*`, `common.*`.

### 2. Wiring
- Envolver `RootComponent` en `__root.tsx` con `<LanguageProvider>`.
- Quitar el `useState` de `lang` del `Navbar` y usar el contexto.

### 3. Strings traducidos (primera pasada)
Cubrir el texto visible más importante:
- **Navbar** (sidebar): Home, Tournament Live, Overview, Bracket, Tokens, Portfolio, How It Works.
- **TopBar**: placeholder de búsqueda, "Connect Wallet", **"Portfolio"** (el chip que el usuario marca como incorrecto).
- **Portfolio page**: títulos, tabs (Holdings/Watchlist/Activity), columnas, métricas (Net Worth, P&L, Positions, Watchlist), botones (Buy/Sell), estados vacíos.
- **Tournament/Tokens/Home**: títulos y CTAs principales (no toda la prosa larga; se extenderá luego).
- **Countdown**: etiquetas de tiempo.

Los textos no traducidos en esta pasada caen al string EN por defecto vía `t(key, fallback)`.

### 4. Fix del link Portfolio
- En `TopBar.tsx`, el chip ya apunta a `/portfolio`. Confirmar que el `<Link>` navega (es posible que el usuario lo viera "no funcionar" por estar ya en `/portfolio`). Si hace falta, forzar `navigate("/portfolio")` con `onClick` para garantizar comportamiento.
- Cambiar el texto literal a `t("topbar.portfolio")` que en EN es "Portfolio".

## Detalles técnicos

```ts
// src/lib/i18n.tsx
type Lang = "EN" | "ES" | "HI" | "ZH";
const dict: Record<Lang, Record<string, string>> = { EN: {...}, ES: {...}, HI: {...}, ZH: {...} };
```

- `useT()` se consume en componentes; los strings se reemplazan con `t("nav.home")` etc.
- Render se actualiza automáticamente al llamar `setLang` (context re-render).
- `document.documentElement.lang` se sigue actualizando.

## Fuera de alcance
- Traducción de texto largo en páginas de detalle (whitepaper, descripciones extensas de torneo) — se hará en una pasada futura si lo pedís.
- Traducción de nombres de países / equipos (se mantienen en su forma original).
