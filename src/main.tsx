import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./app.css"
import { App } from "./App"

/* The site's theme: the reader's choice if they made one, otherwise their system setting. Set before the first paint. */
const saved = localStorage.getItem("sk-docs-theme")
document.documentElement.dataset.theme = saved ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>)
