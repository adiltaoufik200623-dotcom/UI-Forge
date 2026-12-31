import { viteSingleFile } from "vite-plugin-singlefile";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
// Keep the portable build intact. PHP serves the same app with cacheable, shared images.
function serverEdition() {
  let dist;
  return {
    name: "server-edition",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      dist = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const standalone = readFileSync(resolve(dist, "index.html"), "utf8");
      mkdirSync(resolve(dist, "media"), { recursive: true });
      const html = standalone.replace(
        /data:image\/webp;base64,([a-zA-Z0-9+/=]+)/g,
        (_, encoded) => {
          const bytes = Buffer.from(encoded, "base64");
          const name =
            createHash("sha256").update(bytes).digest("hex").slice(0, 32) +
            ".webp";
          writeFileSync(resolve(dist, "media", name), bytes);
          return "/media/" + name;
        },
      );
      // Cache the public module and font stylesheet across navigations.
      // The standalone and the entire private build stay self-contained.
      function asset(text,ext) {
        const name=createHash("sha256").update(text).digest("hex").slice(0,32)+"."+ext;
        const path=resolve(dist,"media",name);
        writeFileSync(path,text);
        writeFileSync(path+".gz",gzipSync(text,{level:9}));
        return "/media/"+name;
      }
      const shell=html.replace(/<script type="module"[^>]*>([\s\S]*?)<\/script>/,
        (_,code)=>'<script type="module" src="'+asset(code,"js")+'"></script>')
        .replace(/<style[^>]*>([\s\S]*?)<\/style>/,
        (_,css)=>'<link rel="stylesheet" href="'+asset(css,"css")+'">');
      if(!shell.includes('.js"') || shell.length>16000)throw Error("Unexpected page shell");
      writeFileSync(resolve(dist, "server.html"), shell);
    },
  };
}
export default {
  plugins: [viteSingleFile(), serverEdition()],
  server: { proxy: { "/api": "http://127.0.0.1:3000" } },
};
