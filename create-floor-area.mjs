// Create permanent floor and area in Home Assistant
import {
  createLongLivedTokenAuth,
  createConnection,
} from "home-assistant-js-websocket";
import WebSocket from "ws";

global.WebSocket = WebSocket;

const HA_URL = "https://woowtech-ha.woowtech.io";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiI3MWE2ODE4OWZhYzk0ZWE0OWE2NzE0MmVlNzQ4ODAwZiIsImlhdCI6MTc2ODMwMzQ0MSwiZXhwIjoyMDgzNjYzNDQxfQ.VuhuO3q572TTX4p3Jgz3vLlDD66L9nVypcDAjHG087w";

async function createFloorAndArea() {
  console.log("Connecting to Home Assistant...");

  try {
    const auth = createLongLivedTokenAuth(HA_URL, TOKEN);
    const connection = await createConnection({ auth });
    console.log("Connected!\n");

    // Create Floor 1: 一樓 (First Floor)
    console.log("=== Creating Floor: 一樓 ===");
    const floor1 = await connection.sendMessagePromise({
      type: "config/floor_registry/create",
      name: "一樓",
      level: 1,
      icon: "mdi:home-floor-1",
      aliases: ["1F", "First Floor"],
    });
    console.log(`Created: ${floor1.name} (ID: ${floor1.floor_id})`);

    // Create Floor 2: 地下室 (Basement)
    console.log("\n=== Creating Floor: 地下室 ===");
    const floor2 = await connection.sendMessagePromise({
      type: "config/floor_registry/create",
      name: "地下室",
      level: -1,
      icon: "mdi:home-floor-b",
      aliases: ["B1", "Basement"],
    });
    console.log(`Created: ${floor2.name} (ID: ${floor2.floor_id})`);

    // Assign existing areas to floors
    console.log("\n=== Assigning Areas to Floors ===");

    // Get all areas
    const areas = await connection.sendMessagePromise({
      type: "config/area_registry/list",
    });

    // Assign 會議區, 接待區, 展示區, 辦公區, 工作區, 廚房區 to 一樓
    const firstFloorAreas = ["hui_yi_qu", "jie_dai_qu", "zhan_shi_qu", "ban_gong_qu", "gong_zuo_qu", "chu_fang_qu"];
    for (const areaId of firstFloorAreas) {
      const area = areas.find(a => a.area_id === areaId);
      if (area) {
        await connection.sendMessagePromise({
          type: "config/area_registry/update",
          area_id: areaId,
          floor_id: floor1.floor_id,
        });
        console.log(`  Assigned "${area.name}" to 一樓`);
      }
    }

    // Assign 地下區, 倉庫區 to 地下室
    const basementAreas = ["di_xia_qu", "cang_ku_qu"];
    for (const areaId of basementAreas) {
      const area = areas.find(a => a.area_id === areaId);
      if (area) {
        await connection.sendMessagePromise({
          type: "config/area_registry/update",
          area_id: areaId,
          floor_id: floor2.floor_id,
        });
        console.log(`  Assigned "${area.name}" to 地下室`);
      }
    }

    // Verify
    console.log("\n=== Final Result ===");
    const floors = await connection.sendMessagePromise({
      type: "config/floor_registry/list",
    });
    const updatedAreas = await connection.sendMessagePromise({
      type: "config/area_registry/list",
    });

    for (const floor of floors.sort((a, b) => b.level - a.level)) {
      const floorAreas = updatedAreas.filter(a => a.floor_id === floor.floor_id);
      console.log(`\n${floor.name} (Level ${floor.level}):`);
      floorAreas.forEach(a => console.log(`  - ${a.name}`));
    }

    const unassigned = updatedAreas.filter(a => !a.floor_id);
    if (unassigned.length > 0) {
      console.log("\nUnassigned:");
      unassigned.forEach(a => console.log(`  - ${a.name}`));
    }

    console.log("\n=== Done! Floors and areas created in HA ===");
    connection.close();
    process.exit(0);
  } catch (error) {
    console.error("\nError:", error.message);
    if (error.code) console.error("Error code:", error.code);
    process.exit(1);
  }
}

createFloorAndArea();
