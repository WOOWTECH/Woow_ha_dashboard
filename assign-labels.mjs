// Assign labels to existing entities
import {
  createLongLivedTokenAuth,
  createConnection,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function assignLabels() {
  console.log("Connecting to Home Assistant...\n");

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });
    console.log("Connected!\n");

    // Get current labels
    const labels = await connection.sendMessagePromise({
      type: "config/label_registry/list",
    });
    console.log("Available labels:");
    labels.forEach(l => console.log(`  - ${l.name} (${l.label_id})`));

    const meetingLabelId = "hui_yi_shi";
    const criticalLabelId = "zhong_yao_she_bei";

    // Get entities
    const entities = await connection.sendMessagePromise({
      type: "config/entity_registry/list",
    });

    // Find some lights and climate entities to label
    const lights = entities.filter(e => e.entity_id.startsWith("light.")).slice(0, 3);
    const climates = entities.filter(e => e.entity_id.startsWith("climate.")).slice(0, 2);
    const switches = entities.filter(e => e.entity_id.startsWith("switch.")).slice(0, 2);

    console.log("\n=== Assigning 會議室 label to lights ===");
    for (const entity of lights) {
      const currentLabels = entity.labels || [];
      if (!currentLabels.includes(meetingLabelId)) {
        await connection.sendMessagePromise({
          type: "config/entity_registry/update",
          entity_id: entity.entity_id,
          labels: [...currentLabels, meetingLabelId],
        });
        console.log(`✓ ${entity.entity_id}`);
      }
    }

    console.log("\n=== Assigning 重要設備 label to climate ===");
    for (const entity of climates) {
      const currentLabels = entity.labels || [];
      if (!currentLabels.includes(criticalLabelId)) {
        await connection.sendMessagePromise({
          type: "config/entity_registry/update",
          entity_id: entity.entity_id,
          labels: [...currentLabels, criticalLabelId],
        });
        console.log(`✓ ${entity.entity_id}`);
      }
    }

    console.log("\n=== Assigning BOTH labels to switches ===");
    for (const entity of switches) {
      const currentLabels = entity.labels || [];
      const newLabels = [...new Set([...currentLabels, meetingLabelId, criticalLabelId])];
      await connection.sendMessagePromise({
        type: "config/entity_registry/update",
        entity_id: entity.entity_id,
        labels: newLabels,
      });
      console.log(`✓ ${entity.entity_id} -> [會議室, 重要設備]`);
    }

    // Final summary
    console.log("\n=== Final Summary ===");
    const updatedEntities = await connection.sendMessagePromise({
      type: "config/entity_registry/list",
    });

    const withMeeting = updatedEntities.filter(e => e.labels?.includes(meetingLabelId));
    const withCritical = updatedEntities.filter(e => e.labels?.includes(criticalLabelId));
    const withBoth = updatedEntities.filter(e =>
      e.labels?.includes(meetingLabelId) && e.labels?.includes(criticalLabelId)
    );

    console.log(`會議室 label: ${withMeeting.length} entities`);
    withMeeting.forEach(e => console.log(`  - ${e.entity_id}`));

    console.log(`\n重要設備 label: ${withCritical.length} entities`);
    withCritical.forEach(e => console.log(`  - ${e.entity_id}`));

    console.log(`\nBoth labels: ${withBoth.length} entities`);

    console.log("\n=== Done! Refresh browser at http://localhost:3000 ===");
    connection.close();
    process.exit(0);
  } catch (error) {
    console.error("\nError:", error.message);
    process.exit(1);
  }
}

assignLabels();
