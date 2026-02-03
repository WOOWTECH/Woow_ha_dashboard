// Test the full floor + area flow like the UI would use
import {
  createLongLivedTokenAuth,
  createConnection,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function testFloorAreaFlow() {
  console.log("Connecting to Home Assistant...");

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });
    console.log("Connected!\n");

    // Step 1: Create a floor
    console.log("=== Step 1: Create Floor ===");
    const floor = await connection.sendMessagePromise({
      type: "config/floor_registry/create",
      name: "Test Office Floor",
      level: 2,
      icon: "mdi:office-building",
      aliases: ["Second Floor"],
    });
    console.log(`Created floor: ${floor.name} (ID: ${floor.floor_id})`);

    // Step 2: Create an area assigned to the floor
    console.log("\n=== Step 2: Create Area on Floor ===");
    const area = await connection.sendMessagePromise({
      type: "config/area_registry/create",
      name: "Test Meeting Room",
      floor_id: floor.floor_id,
      icon: "mdi:presentation",
      aliases: ["Conference Room"],
    });
    console.log(`Created area: ${area.name} (ID: ${area.area_id}, Floor: ${area.floor_id})`);

    // Step 3: Verify the relationship
    console.log("\n=== Step 3: Verify Floor-Area Relationship ===");
    const allAreas = await connection.sendMessagePromise({
      type: "config/area_registry/list",
    });
    const areasOnFloor = allAreas.filter(a => a.floor_id === floor.floor_id);
    console.log(`Areas on "${floor.name}": ${areasOnFloor.length}`);
    areasOnFloor.forEach(a => console.log(`  - ${a.name}`));

    // Step 4: Update area to move to different floor (or no floor)
    console.log("\n=== Step 4: Update Area - Remove from Floor ===");
    const updatedArea = await connection.sendMessagePromise({
      type: "config/area_registry/update",
      area_id: area.area_id,
      floor_id: null,
    });
    console.log(`Area floor_id after update: ${updatedArea.floor_id || "null (unassigned)"}`);

    // Step 5: Move area back to floor
    console.log("\n=== Step 5: Update Area - Assign Back to Floor ===");
    const reassignedArea = await connection.sendMessagePromise({
      type: "config/area_registry/update",
      area_id: area.area_id,
      floor_id: floor.floor_id,
    });
    console.log(`Area floor_id after reassign: ${reassignedArea.floor_id}`);

    // Cleanup
    console.log("\n=== Cleanup ===");

    // Delete area first (must remove areas before floor)
    await connection.sendMessagePromise({
      type: "config/area_registry/delete",
      area_id: area.area_id,
    });
    console.log("Deleted area: Test Meeting Room");

    // Now delete floor
    await connection.sendMessagePromise({
      type: "config/floor_registry/delete",
      floor_id: floor.floor_id,
    });
    console.log("Deleted floor: Test Office Floor");

    console.log("\n=== All Tests Passed! ===");
    connection.close();
    process.exit(0);
  } catch (error) {
    console.error("\nError:", error.message);
    if (error.code) console.error("Error code:", error.code);
    process.exit(1);
  }
}

testFloorAreaFlow();
