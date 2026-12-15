import { StrictMode, startTransition } from "react"
import { createRoot } from "react-dom/client"
import "./fonts.css"
import "./app.css"
import { App, ensure } from "./App"
import { pageAt } from "./docs/nav"

/* The theme is set in index.html, before the first paint. */
const el = document.getElementById("root")!, root = createRoot(el), app = <StrictMode><App /></StrictMode>
/* Every page's content is already in its HTML (vite.config.ts, routes()), so it can be read before this script
   arrives. It stays up until the page's own code is here, and the page is then built in small steps between frames
   (a transition), so the first scroll or tap is never held up by it; the swap is one step at the end. A page with
   nothing in its HTML (the dev server, a made-up path) is drawn at once. */
if (el.firstChild) ensure(pageAt(location.pathname)).catch(() => {}).then(() => startTransition(() => root.render(app)))
else root.render(app)
