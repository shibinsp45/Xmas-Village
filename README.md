# Christmas Village · A SoulX Christmas

[![Christmas Village cover: a snowy village square with a lit Christmas tree](assets/social.jpg)](https://xmasvillagesoul.vercel.app)

An interactive Christmas village for the browser. Explore the village with Santa, fly the sleigh, decorate a tree and send a Christmas card to a friend.

**Live:** https://xmasvillagesoul.vercel.app

## What's inside

- **Seven village gifts** to find: Gingerbread Bakery, Clock Tower bells, Toy Shop train, Sleigh Ride, Christmas Tree, Gift Match and Hide and Seek
- **3D sleigh ride** delivering presents over the rooftops
- **Christmas tree** you can decorate and share
- **Post Office** with a Christmas card maker: pick a colour, write a wish, choose a song and share the link. The recipient scratches a gold cover to read it
- **Christmas songs** with volume and sound-effect controls
- **Day and night** scenes, with separate artwork for wide and upright screens

## Seasonal behaviour

The site changes with the visitor's own calendar.

| Dates | What happens |
| --- | --- |
| December | The Post Office counts down to New Year |
| 25–31 December | Christmas theme and the Xmas Day Special carol films |
| 1–6 January | New Year surprise opens at the Post Office |

## Run it locally

Plain HTML, CSS and JavaScript, with no build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Project structure

| Path | Contents |
| --- | --- |
| `index.html` | The village page |
| `*.js` | Games, trail, carols, cards, tree and seasonal features |
| `village.js`, `post.js` | Bundled builds: 3D sleigh ride, and card sharing with Firebase |
| `*.css` | Styles, including the Christmas theme (`xmas.css`) |
| `assets/` | Artwork, music, fonts and licence files |
| `carols/` | Carol films in wide and tall versions |
| `w/`, `t/` | Short links with link previews for shared cards and trees |

## Deployment

Deploy the repository root as a static site. The link preview images in `index.html`, `w/index.html` and `t/index.html` point to `xmasvillagesoul.vercel.app`, so update them if you use another domain.

Card sharing uses the Firebase project `xmas-soulx`. The security rules are not part of this repository.

## Licences

Licence files for the third-party fonts and libraries are in `assets/`.

---

Made by [SoulX](https://github.com/shibinsp45) · @buildwithsoulx
