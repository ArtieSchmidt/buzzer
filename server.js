const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const buzzers = {}; 
// socketId -> { id, name }

io.on("connection", (socket) => {
  console.log("Verbunden:", socket.id);

  // Neuer Buzzer
  buzzers[socket.id] = {
    id: socket.id,
    name: "Name1"
  };

  // An alle senden
  io.emit("buzzers:update", buzzers);

  // Buzzer gedrückt
  socket.on("buzzer:press", () => {
    io.emit("buzzer:sound");
  });

  // Name ändern (nur Admin)
  socket.on("buzzer:rename", ({ id, name }) => {
    if (buzzers[id]) {
      buzzers[id].name = name;
      io.emit("buzzers:update", buzzers);
    }
  });

  socket.on("disconnect", () => {
    delete buzzers[socket.id];
    io.emit("buzzers:update", buzzers);
  });
});

server.listen(3000, () => {
  console.log("Server läuft auf http://localhost:3000");
});
