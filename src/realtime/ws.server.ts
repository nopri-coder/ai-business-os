import { Server } from "socket.io";

export let io: Server;

export function initWebsocket(
server: any
) {

io = new Server(server, {
cors: {
origin: "*"
}
});

io.on("connection", (socket) => {

console.log(
  "🔌 connected:",
  socket.id
);

socket.on(
  "join-business",
  (businessId: string) => {

    socket.join(businessId);

    console.log(
      "📦 joined:",
      businessId
    );
  }
);

socket.on(
  "disconnect",
  () => {

    console.log(
      "❌ disconnected:",
      socket.id
    );
  }
);

});

return io;
}
