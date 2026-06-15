import { io } from "socket.io-client";

export const socket = io(
  "http://localhost:3000",
  {
    transports: ["websocket"],
  }
);

export function connectDashboard(
  businessId: string
) {
  socket.emit(
    "join-business",
    businessId
  );

  socket.on(
    "job-update",
    (data) => {
      console.log(
        "📡 LIVE UPDATE:",
        data
      );
    }
  );
}

export function disconnectDashboard() {
  socket.off("job-update");
}