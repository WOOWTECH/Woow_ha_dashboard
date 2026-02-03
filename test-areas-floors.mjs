// Test script to verify Floor and Area registry APIs
import {
  createLongLivedTokenAuth,
  createConnection,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function testAreasAndFloors() {
  console.log("Connecting to Home Assistant...");

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });
    console.log("Connected!\n");

    // Test 1: Fetch floors
    console.log("=== Fetching Floors ===");
    try {
      const floors = await connection.sendMessagePromise({
        type: "config/floor_registry/list",
      });
      console.log(`Found ${floors.length} floor(s):`);
      for (const floor of floors) {
        console.log(`  - ${floor.name} (Level ${floor.level}, ID: ${floor.floor_id})`);
      }
    } catch (error) {
      console.log("Note: Floors API might not be available:", error.message);
    }
    console.log("");

    // Test 2: Fetch areas
    console.log("=== Fetching Areas ===");
    const areas = await connection.sendMessagePromise({
      type: "config/area_registry/list",
    });
    console.log(`Found ${areas.length} area(s):`);
    for (const area of areas) {
      console.log(`  - ${area.name} (Floor: ${area.floor_id || 'None'}, ID: ${area.area_id})`);
      if (area.icon) console.log(`    Icon: ${area.icon}`);
      if (area.aliases?.length > 0) console.log(`    Aliases: ${area.aliases.join(', ')}`);
    }
    console.log("");

    // Test 3: Fetch devices to see area assignments
    console.log("=== Area-Device Distribution ===");
    const devices = await connection.sendMessagePromise({
      type: "config/device_registry/list",
    });
    const devicesByArea = new Map();
    for (const device of devices) {
      const areaId = device.area_id || "unassigned";
      if (!devicesByArea.has(areaId)) {
        devicesByArea.set(areaId, []);
      }
      devicesByArea.get(areaId).push(device);
    }

    for (const area of areas) {
      const areaDevices = devicesByArea.get(area.area_id) || [];
      console.log(`  ${area.name}: ${areaDevices.length} device(s)`);
    }
    const unassigned = devicesByArea.get("unassigned") || [];
    console.log(`  (No area): ${unassigned.length} device(s)`);

    console.log("\n=== Test Complete ===");
    connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

testAreasAndFloors();
