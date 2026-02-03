// Create a label and assign it to meeting room entities
import {
  createLongLivedTokenAuth,
  createConnection,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function createMeetingLabel() {
  console.log("Connecting to Home Assistant...\n");

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });
    console.log("Connected!\n");

    // Step 1: Create "Meeting Room" label
    console.log("=== Creating Label: 會議室 ===");
    const label = await connection.sendMessagePromise({
      type: "config/label_registry/create",
      name: "會議室",
      color: "blue",
      icon: "mdi:presentation",
      description: "Meeting room equipment and devices",
    });
    console.log(`✓ Created label: ${label.name} (ID: ${label.label_id})`);
    console.log(`  Color: ${label.color}, Icon: ${label.icon}`);

    // Step 2: Find entities in 會議區 (meeting area)
    console.log("\n=== Finding Meeting Room Entities ===");
    const entities = await connection.sendMessagePromise({
      type: "config/entity_registry/list",
    });

    // Filter entities in hui_yi_qu (會議區) area
    const meetingEntities = entities.filter(e => e.area_id === "hui_yi_qu");
    console.log(`Found ${meetingEntities.length} entities in 會議區`);

    // Step 3: Assign label to first 5 meeting room entities
    console.log("\n=== Assigning Label to Entities ===");
    const toAssign = meetingEntities.slice(0, 5);

    for (const entity of toAssign) {
      const currentLabels = entity.labels || [];
      await connection.sendMessagePromise({
        type: "config/entity_registry/update",
        entity_id: entity.entity_id,
        labels: [...currentLabels, label.label_id],
      });
      console.log(`✓ Assigned to: ${entity.entity_id}`);
    }

    // Step 4: Create another label for demo
    console.log("\n=== Creating Label: 重要設備 ===");
    const criticalLabel = await connection.sendMessagePromise({
      type: "config/label_registry/create",
      name: "重要設備",
      color: "red",
      icon: "mdi:alert-circle",
      description: "Critical equipment that needs attention",
    });
    console.log(`✓ Created label: ${criticalLabel.name} (ID: ${criticalLabel.label_id})`);

    // Assign critical label to 2 entities
    console.log("\n=== Assigning Critical Label ===");
    for (const entity of toAssign.slice(0, 2)) {
      const currentLabels = entity.labels || [];
      // Add critical label (entity already has meeting label)
      await connection.sendMessagePromise({
        type: "config/entity_registry/update",
        entity_id: entity.entity_id,
        labels: [...currentLabels, label.label_id, criticalLabel.label_id],
      });
      console.log(`✓ Added critical label to: ${entity.entity_id}`);
    }

    // Summary
    console.log("\n=== Summary ===");
    const allLabels = await connection.sendMessagePromise({
      type: "config/label_registry/list",
    });
    console.log(`Total labels: ${allLabels.length}`);
    allLabels.forEach(l => console.log(`  - ${l.name} (${l.color || 'no color'}) ID: ${l.label_id}`));

    const updatedEntities = await connection.sendMessagePromise({
      type: "config/entity_registry/list",
    });
    const withLabels = updatedEntities.filter(e => e.labels && e.labels.length > 0);
    console.log(`\nEntities with labels: ${withLabels.length}`);
    withLabels.slice(0, 10).forEach(e => {
      console.log(`  - ${e.entity_id}: ${JSON.stringify(e.labels)}`);
    });

    console.log("\n=== Done! Refresh browser to see labels ===");
    connection.close();
    process.exit(0);
  } catch (error) {
    console.error("\nError:", error.message);
    process.exit(1);
  }
}

createMeetingLabel();
