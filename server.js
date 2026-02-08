const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const ADMIN_PASSWORD = "secret123"; // ändern!

const buzzers = {};
let locked = false;
let winnerId = null;
let adminSocketId = null;

io.on("connection", (socket) => {
  buzzers[socket.id] = {
    id: socket.id,
    name: "Name1",
  };

  io.emit("state:update", {
    buzzers,
    locked,
    winnerId,
  });

  socket.on("buzzer:press", () => {
    if (locked) return;

    locked = true;
    winnerId = socket.id;

    io.emit("buzzer:sound", { winnerId });
    io.emit("state:update", {
      buzzers,
      locked,
      winnerId,
    });
  });

  socket.on("admin:login", (password) => {
    if (password === ADMIN_PASSWORD) {
      adminSocketId = socket.id;
      socket.emit("admin:ok");
    } else {
      socket.emit("admin:fail");
    }
  });

  socket.on("buzzer:rename", ({ id, name }) => {
    if (socket.id !== adminSocketId) return;
    if (!buzzers[id]) return;

    buzzers[id].name = name;
    io.emit("state:update", {
      buzzers,
      locked,
      winnerId,
    });
  });

  socket.on("lock:reset", () => {
    if (socket.id !== adminSocketId) return;

    locked = false;
    winnerId = null;

    io.emit("state:update", {
      buzzers,
      locked,
      winnerId,
    });
  });

  socket.on("disconnect", () => {
    delete buzzers[socket.id];
    if (socket.id === adminSocketId) adminSocketId = null;

    io.emit("state:update", {
      buzzers,
      locked,
      winnerId,
    });
  });
});

server.listen(3000, () => {
  console.log("Server läuft auf http://localhost:3000");
});
