import { WebSocket, WebSocketServer } from "ws";
import User from "./models/t_user.js";
import jwt from "jsonwebtoken";

const userConnections = new Map();
let wss;

export const connections = () => {
  return userConnections;
};
export const initWebSocketServer = (server) => {
  if (wss) {
    console.warn("WebSocket server is already initialized.");
    return;
  }
  wss = new WebSocketServer({ server });

  wss.on("connection", (ws) => {
    console.log("Yeni WebSocket bağlantısı");

    ws.on("message", async (message) => {
      let parsedMessage;
      try { parsedMessage = JSON.parse(message); } catch (_) { ws.close(1003); return; }

      if (parsedMessage?.type === "AUTH" && !ws.authenticated) {
        try {
          const decoded = jwt.verify(
            parsedMessage.token,
            process.env.JWT_SECRET
          );
          const username = decoded.username;
          if (!username || userConnections.has(username)) { ws.close(1008); return; }
          userConnections.set(username, ws);
          ws.authenticated = true;

          await User.update(
            { isConnected: true },
            { where: { username: username } }
          );
          broadcastMessage(
            JSON.stringify({
              type: "AUTH",
              username: username,
              isConnected: true,
            })
          );

          console.log(`User ${username} connected`);
        } catch (err) {
          console.error("Authentication error:", err);
          ws.close();
        }
      } else {
        ws.close(1008);
      }
    });

    ws.on("close", async () => {
      console.log("WebSocket bağlantısı kapandı");

      // Update isConnected status
      for (const [username, connection] of userConnections) {
        console.log("username -------->", username);
        if (connection === ws) {
          await User.update({ isConnected: false }, { where: { username } });
          broadcastMessage(
            JSON.stringify({
              type: "AUTH",
              username: username,
              isConnected: false,
            })
          );
          userConnections.delete(username);
          console.log(`User ${username} disconnected`);
          break;
        }
      }
    });
  });
};

// Function to broadcast messages to all connected clients
export function broadcastMessage(message) {
  wss.clients.forEach((client) => {
    if (client.authenticated && client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}
