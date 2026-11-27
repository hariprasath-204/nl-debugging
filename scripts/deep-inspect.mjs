// Deep inspect CSS from https://debugging2k27.vercel.app/_next/static/immutable/chunks/1bulza5pj4kz9.css
import fs from "fs";

async function deepInspect() {
  const cssUrl = "https://debugging2k27.vercel.app/_next/static/immutable/chunks/1bulza5pj4kz9.css";
  const res = await fetch(cssUrl);
  const css = await res.text();
  fs.writeFileSync("scripts/original-site.css", css);
  console.log("Saved original-site.css. Total bytes:", css.length);

  // Also fetch the HTML page and save it
  const htmlRes = await fetch("https://debugging2k27.vercel.app/");
  const html = await htmlRes.text();
  fs.writeFileSync("scripts/original-page.html", html);
  console.log("Saved original-page.html. Total bytes:", html.length);
}

deepInspect();
