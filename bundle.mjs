import fs from "node:fs";
const assets = fs.readdirSync("dist/assets");
const read = (ext) =>
  fs.readFileSync("dist/assets/" + assets.find((x) => x.endsWith(ext)), "utf8");
fs.writeFileSync(
  "dist/Katsuyo.html",
  fs.readFileSync("index.html", "utf8").split("<script")[0] +
    "<style>" +
    read(".css") +
    '</style><script type="module">' +
    read(".js") +
    "</script></html>",
);
