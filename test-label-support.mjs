// Test which HA registries support labels
import {
  createLongLivedTokenAuth,
  createConnection,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function testLabelSupport() {
  console.log("Connecting to Home Assistant...\n");

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });
    console.log("Connected!\n");

    // 1. Test Label Registry
    console.log("=== 1. Label Registry ===");
    try {
      const labels = await connection.sendMessagePromise({
        type: "config/label_registry/list",
      });
      console.log(`✓ Labels supported - Found ${labels.length} label(s)`);
      if (labels.length > 0) {
        console.log("  Sample:", JSON.stringify(labels[0], null, 2));
      }
    } catch (e) {
      console.log(`✗ Labels NOT supported: ${e.message}`);
    }

    // 2. Test Entity Registry - check if entities have labels field
    console.log("\n=== 2. Entity Registry (labels field) ===");
    try {
      const entities = await connection.sendMessagePromise({
        type: "config/entity_registry/list",
      });
      const sampleEntity = entities[0];
      if ('labels' in sampleEntity) {
        console.log(`✓ Entities have 'labels' field`);
        const withLabels = entities.filter(e => e.labels && e.labels.length > 0);
        console.log(`  ${withLabels.length} entities have labels assigned`);
        if (withLabels.length > 0) {
          console.log(`  Sample: ${withLabels[0].entity_id} -> labels: ${JSON.stringify(withLabels[0].labels)}`);
        }
      } else {
        console.log(`✗ Entities do NOT have 'labels' field`);
      }
    } catch (e) {
      console.log(`✗ Error: ${e.message}`);
    }

    // 3. Test Device Registry - check if devices have labels field
    console.log("\n=== 3. Device Registry (labels field) ===");
    try {
      const devices = await connection.sendMessagePromise({
        type: "config/device_registry/list",
      });
      const sampleDevice = devices[0];
      if ('labels' in sampleDevice) {
        console.log(`✓ Devices have 'labels' field`);
        const withLabels = devices.filter(d => d.labels && d.labels.length > 0);
        console.log(`  ${withLabels.length} devices have labels assigned`);
      } else {
        console.log(`✗ Devices do NOT have 'labels' field`);
        console.log(`  Available fields: ${Object.keys(sampleDevice).join(', ')}`);
      }
    } catch (e) {
      console.log(`✗ Error: ${e.message}`);
    }

    // 4. Test Area Registry - check if areas have labels field
    console.log("\n=== 4. Area Registry (labels field) ===");
    try {
      const areas = await connection.sendMessagePromise({
        type: "config/area_registry/list",
      });
      const sampleArea = areas[0];
      if ('labels' in sampleArea) {
        console.log(`✓ Areas have 'labels' field`);
        const withLabels = areas.filter(a => a.labels && a.labels.length > 0);
        console.log(`  ${withLabels.length} areas have labels assigned`);
      } else {
        console.log(`✗ Areas do NOT have 'labels' field`);
        console.log(`  Available fields: ${Object.keys(sampleArea).join(', ')}`);
      }
    } catch (e) {
      console.log(`✗ Error: ${e.message}`);
    }

    // 5. Test Label CRUD operations
    console.log("\n=== 5. Label CRUD Operations ===");

    // Create
    console.log("\n  Testing CREATE...");
    let testLabel;
    try {
      testLabel = await connection.sendMessagePromise({
        type: "config/label_registry/create",
        name: "Test Label",
        color: "red",
        icon: "mdi:test-tube",
        description: "Test label for API verification",
      });
      console.log(`  ✓ CREATE works - ID: ${testLabel.label_id}`);
    } catch (e) {
      console.log(`  ✗ CREATE failed: ${e.message}`);
    }

    // Update
    if (testLabel) {
      console.log("\n  Testing UPDATE...");
      try {
        const updated = await connection.sendMessagePromise({
          type: "config/label_registry/update",
          label_id: testLabel.label_id,
          name: "Test Label Updated",
          color: "blue",
        });
        console.log(`  ✓ UPDATE works - New name: ${updated.name}, color: ${updated.color}`);
      } catch (e) {
        console.log(`  ✗ UPDATE failed: ${e.message}`);
      }

      // Delete
      console.log("\n  Testing DELETE...");
      try {
        await connection.sendMessagePromise({
          type: "config/label_registry/delete",
          label_id: testLabel.label_id,
        });
        console.log(`  ✓ DELETE works`);
      } catch (e) {
        console.log(`  ✗ DELETE failed: ${e.message}`);
      }
    }

    // 6. Test assigning labels to entity
    console.log("\n=== 6. Assign Label to Entity ===");
    try {
      // Create a test label first
      const label = await connection.sendMessagePromise({
        type: "config/label_registry/create",
        name: "API Test",
        color: "green",
      });

      // Get an entity to test with
      const entities = await connection.sendMessagePromise({
        type: "config/entity_registry/list",
      });
      const testEntity = entities.find(e => !e.disabled_by);

      if (testEntity) {
        const originalLabels = testEntity.labels || [];

        // Add label
        await connection.sendMessagePromise({
          type: "config/entity_registry/update",
          entity_id: testEntity.entity_id,
          labels: [...originalLabels, label.label_id],
        });
        console.log(`  ✓ Assigned label to ${testEntity.entity_id}`);

        // Restore original
        await connection.sendMessagePromise({
          type: "config/entity_registry/update",
          entity_id: testEntity.entity_id,
          labels: originalLabels,
        });
        console.log(`  ✓ Restored original labels`);
      }

      // Cleanup
      await connection.sendMessagePromise({
        type: "config/label_registry/delete",
        label_id: label.label_id,
      });
      console.log(`  ✓ Cleanup complete`);
    } catch (e) {
      console.log(`  ✗ Error: ${e.message}`);
    }

    console.log("\n=== Test Complete ===");
    connection.close();
    process.exit(0);
  } catch (error) {
    console.error("\nConnection Error:", error.message);
    process.exit(1);
  }
}

testLabelSupport();
