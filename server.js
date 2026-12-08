// Z-prox v2: Christmas dashboard + Scramjet (service-worker proxy). Requires Node 22+.
import http from "node:http";
import express from "express";
import { bootstrap } from "@mercuryworkshop/proxy-bootstrap";
import { GAME_PAGES } from "./games.js";

const PORT = process.env.PORT || 3000;

// Downloads Scramjet + controller + transport from npm on startup,
// and returns two handlers (the server must be able to reach registry.npmjs.org).
const { routeRequest, routeUpgrade } = await bootstrap();

const app = express();

// 1) Scramjet's own files (/sw.js, /bootstrap-init.js, /scram/*, /wisp/ ...)
app.use((req, res, next) => {
  if (routeRequest(req, res)) return;
  next();
});

// 2) Built-in games, served from your own site
app.get("/games/:name", (req, res) => {
  const page = GAME_PAGES[req.params.name];
  if (!page) return res.status(404).send("No such game");
  res.type("html").send(page);
});

// 3) Your dashboard
app.use(express.static("public"));

const server = http.createServer(app);

// WebSocket upgrades on /wisp/ carry all proxied traffic
server.on("upgrade", routeUpgrade);

server.listen(PORT, () => console.log("Z-prox running on port " + PORT));
