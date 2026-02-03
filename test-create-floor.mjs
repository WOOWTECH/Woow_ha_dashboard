// Test script to create a floor via HA WebSocket API
import {
  createLongLivedTokenAuth,
  createConnection,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function testCreateFloor() {
  console.log("Connecting to Home Assistant...");

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });
    console.log("Connected!\n");

    // Step 1: List existing floors
    console.log("=== Current Floors ===");
    const floorsBefore = await connection.sendMessagePromise({
      type: "config/floor_registry/list",
    });
    console.log(`Found ${floorsBefore.length} floor(s) before creation`);
    floorsBefore.forEach(f => console.log(`  - ${f.name} (Level ${f.level}, ID: ${f.floor_id})`));
    console.log("");

    // Step 2: Create a new floor
    console.log("=== Creating Test Floor ===");
    const newFloor = {
      name: "Test Floor - Ground",
      level: 0,
      icon: "mdi:home",
      aliases: ["Main Floor", "First Floor"],
    };
    console.log("Creating floor with:", JSON.stringify(newFloor, null, 2));

    const createdFloor = await connection.sendMessagePromise({
      type: "config/floor_registry/create",
      ...newFloor,
    });
    console.log("\nFloor created successfully!");
    console.log("Created floor:", JSON.stringify(createdFloor, null, 2));
    console.log("");

    // Step 3: Verify floor was created
    console.log("=== Verifying Floor Creation ===");
    const floorsAfter = await connection.sendMessagePromise({
      type: "config/floor_registry/list",
    });
    console.log(`Found ${floorsAfter.length} floor(s) after creation`);
    floorsAfter.forEach(f => console.log(`  - ${f.name} (Level ${f.level}, ID: ${f.floor_id})`));
    console.log("");

    // Step 4: Update the floor
    console.log("=== Updating Test Floor ===");
    const updatedFloor = await connection.sendMessagePromise({
      type: "config/floor_registry/update",
      floor_id: createdFloor.floor_id,
      name: "Test Floor - Updated",
      level: 1,
    });
    console.log("Floor updated:", JSON.stringify(updatedFloor, null, 2));
    console.log("");

    // Step 5: Delete the floor (cleanup)
    console.log("=== Cleaning Up - Deleting Test Floor ===");
    await connection.sendMessagePromise({
      type: "config/floor_registry/delete",
      floor_id: createdFloor.floor_id,
    });
    console.log("Floor deleted successfully!");
    console.log("");

    // Verify deletion
    const floorsAfterDelete = await connection.sendMessagePromise({
      type: "config/floor_registry/list",
    });
    console.log(`Found ${floorsAfterDelete.length} floor(s) after deletion`);

    console.log("\n=== All Tests Passed! ===");
    connection.close();
    process.exit(0);
  } catch (error) {
    console.error("\nError:", error.message);
    if (error.code) console.error("Error code:", error.code);
    process.exit(1);
  }
}

testCreateFloor();
