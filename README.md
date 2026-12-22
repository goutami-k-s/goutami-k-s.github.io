# Goutami K S · Studio

Goutami K S’s UI/UX portfolio is a Next.js static site with a Three.js studio and GSAP motion. The studio includes About, Hobbies, Skills, and a project gallery featuring the Denim Fit case study.

## Run locally

Use Node.js 22 LTS or newer.

```sh
npm ci
npm run dev
```

Open the local address printed by Next.js. To host later, run `npm run build` and serve the complete `out/` directory, or import this source repository into Vercel.

## Motion credits

`src/vendor/itom-motion.js` adapts the entrance timeline, room-door timing, and hall camera damping from Tomasz Szmajda’s MIT-licensed [portfolio-itom](https://github.com/ITomPoland/portfolio-itom) at commit `3e82d28097eba435a47ac46f9988334379a5ac79`. The full MIT text is in `public/credits/ITom-MIT.txt`. Scene geometry, textures, illustrations, layout, and content are separate from the reference site.
