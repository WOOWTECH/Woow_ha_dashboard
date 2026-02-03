// Test script to fetch persistent notifications from HA
import {
  createLongLivedTokenAuth,
  createConnection,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function fetchNotifications() {
  console.log("Connecting to Home Assistant...");

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });
    console.log("Connected!\n");

    // Fetch persistent notifications
    const notifications = await connection.sendMessagePromise({
      type: "persistent_notification/get",
    });

    const notifArray = Object.values(notifications || {});

    if (notifArray.length === 0) {
      console.log("No notifications found.");
    } else {
      console.log(`Found ${notifArray.length} notification(s):\n`);

      for (const notif of notifArray) {
        console.log("--------------------------------------------------");
        console.log("ID:", notif.notification_id);
        console.log("Title:", notif.title || "(no title)");
        console.log("Created:", notif.created_at);
        console.log("Message:");
        console.log(notif.message);
        console.log("");
      }
    }

    connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

fetchNotifications();
