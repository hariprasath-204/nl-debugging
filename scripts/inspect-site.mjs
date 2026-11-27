// Fetch and inspect https://debugging2k27.vercel.app/
async function inspectSite() {
  try {
    const res = await fetch("https://debugging2k27.vercel.app/");
    console.log("Response status:", res.status);
    const html = await res.text();
    console.log("HTML length:", html.length);
    
    // Extract CSS links
    const cssMatches = [...html.matchAll(/href="([^"]+\.css[^"]*)"/g)].map(m => m[1]);
    console.log("CSS files found:", cssMatches);

    // Extract script links
    const jsMatches = [...html.matchAll(/src="([^"]+\.js[^"]*)"/g)].map(m => m[1]);
    console.log("JS files found:", jsMatches.slice(0, 5));

    // Extract title, font imports, link rel=stylesheet
    const fontsMatches = [...html.matchAll(/fonts\.googleapis\.com[^"]+/g)].map(m => m[0]);
    console.log("Google fonts found:", fontsMatches);

    // Fetch CSS content
    for (const cssUrl of cssMatches) {
      const fullUrl = cssUrl.startsWith("http") ? cssUrl : `https://debugging2k27.vercel.app${cssUrl}`;
      console.log("\nFetching CSS:", fullUrl);
      const cssRes = await fetch(fullUrl);
      if (cssRes.ok) {
        const css = await cssRes.text();
        console.log("CSS length:", css.length);
        // Find color variables, hex codes, font-family
        const colors = [...css.matchAll(/#[0-9a-fA-F]{3,8}/g)].map(m => m[0]);
        const uniqueColors = [...new Set(colors)];
        console.log("Hex colors sample:", uniqueColors.slice(0, 30));
        
        const fontFamilies = [...css.matchAll(/font-family:[^;}]+/g)].map(m => m[0]);
        console.log("Font families:", [...new Set(fontFamilies)]);

        // Look for custom classes or variables
        const rootVars = [...css.matchAll(/--[a-zA-Z0-9-_]+:\s*[^;}]+/g)].map(m => m[0]);
        if (rootVars.length > 0) {
          console.log("Root CSS variables:", rootVars.slice(0, 30));
        }
      }
    }

    // Inspect first 2000 chars of HTML
    console.log("\nHTML Preview (first 1500 chars):\n", html.slice(0, 1500));
  } catch (err) {
    console.error("Inspect error:", err);
  }
}

inspectSite();
