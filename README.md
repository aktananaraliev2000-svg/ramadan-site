# Ramadan Kyrgyzstan

A small bilingual React + Vite starter for Ramadan schedules in Kyrgyzstan. The UI is split into independent components, locale dictionaries, and data modules so contributors can work in separate areas.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build` and inspect it with `npm run preview`.

## Project structure

- `src/locales/`: Kyrgyz and Russian interface copy
- `src/data/`: sample city schedules and duas
- `src/components/`: reusable page components
- `src/styles/`: shared responsive CSS
- `src/App.jsx`: application composition and language/city state

The schedule dates and prayer times are placeholders for demonstration. Replace them with verified data from the relevant local religious authority before publishing. The countdown uses the selected city's sample Suhoor and Iftar times.
