const { WebSocketServer } = require("ws");
const rooms = new Map(),
  server = new WebSocketServer({
    port: Number(process.env.PORT || 8080),
    maxPayload: 100000,
  });
server.on("connection", (ws) => {
  let room,
    clients,
    count = 0;
  let timer = setTimeout(() => ws.close(), 180000);
  ws.on("message", (message, binary) => {
    if (binary || ++count > 5) return ws.close();
    try {
      if (!room) {
        room = JSON.parse(String(message)).room;
        if (typeof room !== "string" || !/^[a-z0-9]{8,64}$/i.test(room))
          return ws.close();
        clients = rooms.get(room) || new Set();
        if (clients.size >= 2) return ws.close();
        clients.add(ws);
        rooms.set(room, clients);
        if (clients.size === 2) for (let s of clients) s.send("ready");
      } else if (/^[A-Za-z0-9+/=]+$/.test(String(message)))
        for (let s of clients) if (s !== ws) s.send(String(message));
    } catch {
      ws.close();
    }
  });
  ws.on("close", () => {
    clearTimeout(timer);
    clients?.delete(ws);
    if (!clients?.size && rooms.get(room) === clients) rooms.delete(room);
  });
});
