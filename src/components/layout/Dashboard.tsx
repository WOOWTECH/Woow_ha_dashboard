"use client";

import React from "react";
import { DomainSection } from "./DomainSection";
import { useLights, LightCard } from "@/features/lights";
import { useSwitches, SwitchCard } from "@/features/switches";
import { useSensors, SensorCard } from "@/features/sensors";
import { useBinarySensors, BinarySensorCard } from "@/features/binary-sensors";
import { useClimate, ClimateCard } from "@/features/climate";
import { useMediaPlayer, MediaPlayerCard } from "@/features/media-player";
import {
  Lightbulb,
  ToggleRight,
  Thermometer,
  Speaker,
  Activity,
  Eye,
} from "lucide-react";

export function Dashboard() {
  const { lights } = useLights();
  const { switches } = useSwitches();
  const { climateEntities } = useClimate();
  const { mediaPlayers } = useMediaPlayer();
  const { sensors } = useSensors();
  const { binarySensors } = useBinarySensors();

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Lights */}
      <DomainSection
        title="Lights"
        icon={<Lightbulb className="w-5 h-5" />}
        count={lights.length}
      >
        {lights.map((entity) => (
          <LightCard key={entity.entity_id} entity={entity} />
        ))}
      </DomainSection>

      {/* Switches */}
      <DomainSection
        title="Switches"
        icon={<ToggleRight className="w-5 h-5" />}
        count={switches.length}
      >
        {switches.map((entity) => (
          <SwitchCard key={entity.entity_id} entity={entity} />
        ))}
      </DomainSection>

      {/* Climate */}
      <DomainSection
        title="Climate"
        icon={<Thermometer className="w-5 h-5" />}
        count={climateEntities.length}
      >
        {climateEntities.map((entity) => (
          <ClimateCard key={entity.entity_id} entity={entity} />
        ))}
      </DomainSection>

      {/* Media Players */}
      <DomainSection
        title="Media Players"
        icon={<Speaker className="w-5 h-5" />}
        count={mediaPlayers.length}
      >
        {mediaPlayers.map((entity) => (
          <MediaPlayerCard key={entity.entity_id} entity={entity} />
        ))}
      </DomainSection>

      {/* Sensors */}
      <DomainSection
        title="Sensors"
        icon={<Activity className="w-5 h-5" />}
        count={sensors.length}
      >
        {sensors.map((entity) => (
          <SensorCard key={entity.entity_id} entity={entity} />
        ))}
      </DomainSection>

      {/* Binary Sensors */}
      <DomainSection
        title="Binary Sensors"
        icon={<Eye className="w-5 h-5" />}
        count={binarySensors.length}
      >
        {binarySensors.map((entity) => (
          <BinarySensorCard key={entity.entity_id} entity={entity} />
        ))}
      </DomainSection>

      {/* Empty state */}
      {lights.length === 0 &&
        switches.length === 0 &&
        climateEntities.length === 0 &&
        mediaPlayers.length === 0 &&
        sensors.length === 0 &&
        binarySensors.length === 0 && (
          <div className="text-center py-16">
            <p className="text-text-secondary">No entities found.</p>
            <p className="text-sm text-text-secondary mt-1">
              Make sure your Home Assistant instance has entities configured.
            </p>
          </div>
        )}
    </div>
  );
}
