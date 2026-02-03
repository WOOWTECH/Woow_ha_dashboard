// Quick test script to verify HA connection
import {
  createLongLivedTokenAuth,
  createConnection,
  subscribeEntities,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

// Polyfill WebSocket for Node.js
global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function testConnection() {
  console.log("Connecting to Home Assistant...");
  console.log(`URL: ${HA_URL}`);

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });

    console.log("✓ Connected successfully!");

    // Subscribe to entities and get first update
    let entityCount = 0;
    const unsubscribe = subscribeEntities(connection, (entities) => {
      entityCount = Object.keys(entities).length;
      console.log(`✓ Received ${entityCount} entities`);

      // Show breakdown by domain
      const domains = {};
      for (const entityId of Object.keys(entities)) {
        const domain = entityId.split(".")[0];
        domains[domain] = (domains[domain] || 0) + 1;
      }

      console.log("\nEntity breakdown:");
      for (const [domain, count] of Object.entries(domains).sort((a, b) => b[1] - a[1])) {
        console.log(`  ${domain}: ${count}`);
      }

      // Disconnect after getting entities
      unsubscribe();
      connection.close();
      console.log("\n✓ Connection test passed!");
      process.exit(0);
    });

    // Timeout after 10 seconds
    setTimeout(() => {
      console.log("✗ Timeout waiting for entities");
      process.exit(1);
    }, 10000);

  } catch (error) {
    console.error("✗ Connection failed:", error);
    process.exit(1);
  }
}

testConnection();
