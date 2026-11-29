import { build } from "esbuild";
await build({
  entryPoints: ["src/index.js"],
  bundle: true,
  format: "esm",
  target: "chrome100",
  loader: { ".css": "text" },
  outfile: "dist/Lumen/index.js",
  legalComments: "inline",
  banner: { js: "/**\n * @name Lumen\n * @author justinjd00\n * @description Reactive champ select and a skin Vault with wishlist, deals and shard hints. Client-side only.\n * @link https://github.com/justinjd00/lumen\n */" },
  minify: process.argv.includes("--min"),
});
console.log("built dist/Lumen/index.js");
