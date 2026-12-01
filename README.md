# Rathermore

Marketing agency site rebuilt in Next.js from a partial Figma export of **rathermore final website**. Homepage layout follows the Page 1 desktop render. The About page and the 402px mobile frame are a responsive stand-in until the remaining renders are wired in.

## Run

```bash
npm install
npm run dev
```

The dev server uses port 41731:

```bash
npx next dev -p 41731
```

`npm run build` produces the production build.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, `next/font` (Urbanist, Inter, Manrope), Framer Motion.
