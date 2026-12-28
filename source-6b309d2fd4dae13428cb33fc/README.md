# Shaadi ka card

An interactive Indian wedding invitation, written in Hinglish.

- **Naam type karo, darwaza khulega.** The card starts behind palace doors. Typing the bride's or groom's name inks in the letters and opens them. There is also a button to open without typing.
- **Baraat ka countdown.** Days, hours, minutes and seconds until the baraat arrives, always counted in Indian time. The illustrated baraat stands closer to the mandap as the date approaches.
- **Dhol aur phool.** A synthesised dhol beat makes the procession dance, and petals rain down on demand.
- **Apna card banao.** A form for names, date, time, venue and message. It produces a link to share; guests who open that link see the card without the form.

## How the details are stored

There is no database. A shared link carries the whole card in its query string. The form also remembers the last card in that browser. To change the card everyone sees at `/`, edit `DEFAULT_CARD` in `src/lib/card.ts`.

## Built with

TanStack Start, React 19, Tailwind CSS 4, Rozha One and Mukta fonts, Canvas for petals, Web Audio for the dhol, Netlify Image CDN for the artwork.

## Run locally

```bash
pnpm install
netlify dev
```

Use `netlify dev` so that the image URLs (`/.netlify/images`) resolve.
