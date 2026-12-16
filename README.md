# SoundShelf

SoundShelf är en musikapp där användaren kan skapa och hantera en personlig samling av album. Appen är byggd med React och TypeScript och har ett eget API i Node.js.

Detta projekt är skapat som inlämningsuppgift 2 i kursen JavaScript-ramverk. Jag siktar på betyget VG.

## Funktioner

I appen kan användaren:

- Visa alla album i samlingen
- Filtrera album efter lyssningsstatus
- Visa information om ett enskilt album
- Lägga till nya album
- Redigera befintliga album
- Ta bort album
- Ange betyg, genre, omslagsbild, datum, anteckningar och taggar
- Behålla det valda filtret efter att sidan har laddats om
- Få återkoppling när data laddas eller om något går fel

Albumen kan ha följande status:

- Want to listen
- Listening
- Listened
- Dropped

## Tekniker

Projektet använder:

- React
- TypeScript
- React Router
- Vite
- Node.js och SQLite
- CSS
- ESLint
- Local Storage

## Installation

För att köra projektet lokalt behöver du Node.js 24 och npm.

1. Klona repot:

```bash
git clone https://github.com/kickzon/testing-assignement-1.git
```

2. Gå till projektets mapp:

```bash
cd testing-assignement-1
```

3. Installera projektets dependencies:

```bash
npm install
```

4. Starta API:t i en terminal:

```bash
npm run dev:api
```

5. Starta Vite i en andra terminal:

```bash
npm run dev
```

Öppna sedan adressen som visas i terminalen, vanligtvis `http://localhost:5173`.

## Scripts

```bash
npm run dev
```

Startar projektet i utvecklingsläge.

```bash
npm run build
```

Kontrollerar TypeScript och skapar en produktionsversion av appen.

```bash
npm run lint
```

Kontrollerar koden med ESLint.

```bash
npm run preview
```

Förhandsvisar den färdiga produktionsversionen lokalt. Kör också `npm run dev:api` för att använda albumfunktionerna i förhandsvisningen.

## E2E-tester

Installera Chromiums testversion första gången och kör sedan testerna:

```bash
npx playwright install chromium
npm run test:e2e
```

Playwright startar Vite och API:t på separata testportar. Testerna använder API:ts demoalbum.

### Buggdemo för statusfiltret

1. Kommentera tillfälligt ut raden `localStorage.setItem(key, JSON.stringify(newValue))` i `src/hooks/useLocalStorage.ts`. När du väljer **Listened** uppdateras filtret direkt, men efter omladdning återställs det till **All**.
2. Kör testet nedan. Det ska bli rött vid kontrollen efter `page.reload()`, där `aria-pressed` för **Listened** är `false`.
3. Återställ raden och kör samma kommando. Testet ska bli grönt. Kör sedan `npm run test:e2e` för att visa hela testsviten.

```bash
npm run test:e2e -- e2e/album-filter.spec.ts -g 'keeps the selected status filter'
```

## API

API:t kör lokalt på `127.0.0.1:3001`. Vite vidarebefordrar anrop till `/api/albums` från appen. Varje webbläsarsession får en egen demosamling. SQLite körs i minnet och samlingarna återställs när API-servern startas om.

Appen använder följande typer av API-anrop:

- `GET` för att hämta album
- `POST` för att skapa album
- `PATCH` för att uppdatera album
- `DELETE` för att ta bort album

## Routing

Appen innehåller följande routes:

- `/` – visar alla album och statusfiltret
- `/albums/new` – visar formuläret för att lägga till ett album
- `/albums/:albumId` – visar information om ett enskilt album
- `*` – visar en 404-sida när adressen inte finns

## Custom hooks

Jag har flyttat logiken för API-anrop och Local Storage till egna hooks. På så sätt ansvarar komponenterna främst för vad som ska visas, medan hooksen hanterar data och state.

### `useAlbums`

Hämtar listan med album från API:et. Hooken kan även ta emot en status och hämta de album som tillhör det valda filtret. Den hanterar också laddning, fel och avbryter anropet om komponenten tas bort.

### `useAlbum`

Hämtar ett enskilt album med hjälp av albumets id. Hooken innehåller även en `refetch`-funktion som gör att albumet kan hämtas på nytt efter en uppdatering.

### `useSaveAlbum`

Samlar funktionerna för att skapa, uppdatera och ta bort album. Hooken hanterar även sparningsstatus och fel från API:et.

### `useLocalStorage`

Sparar det valda statusfiltret i webbläsarens Local Storage. Det gör att samma filter fortfarande är valt när användaren laddar om sidan.

Hooken använder en generisk TypeScript-typ, vilket gör att den kan återanvändas för olika typer av värden.

## Val och motiveringar

Jag valde att samla API-logiken i custom hooks för att separera datahanteringen från appens komponenter. Det gör komponenterna mer lättlästa och hooksen kan återanvändas på flera ställen.

AlbumForm används både när användaren lägger till ett album och när ett befintligt album redigeras. AlbumActions visar redigeringsformuläret och hanterar bekräftelse vid borttagning.

Jag använder TypeScript-typer för album, status, nya album och uppdateringar. Det hjälper mig att upptäcka fel under utvecklingen och gör det tydligare vilken data komponenterna och API-funktionerna förväntar sig.

Statusfiltret sparas med en separat Local Storage-hook eftersom filtret ska finnas kvar efter en omladdning utan att behöva sparas i API:et.

## Publicerad app

Den tidigare kursversionen finns publicerad på Vercel:

[https://react-assignment-2-questlog.vercel.app/](https://react-assignment-2-questlog.vercel.app/)
