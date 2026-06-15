import { io } from "socket.io-client";

const businessId = "YOUR_BUSINESS_ID";

const socket = io("http://localhost:3000");

// join room
socket.emit("join-business", businessId);

// listen update
socket.on("job-update", (data) => {
  console.log("STATUS:", data.status);

  const el = document.getElementById("logs");

  const item = document.createElement("div");
  item.innerText = `${data.jobId} -> ${data.status}`;

  el.appendChild(item);
});
