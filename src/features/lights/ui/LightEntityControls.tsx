import React from "react";
import { useHomeAssistant } from "@/hooks/useHomeAssistant";
import type { HassEntity } from "home-assistant-js-websocket";
import { useLightLogic } from "../headless/useLightLogic";
import { WoowSlider } from "./WoowSlider";
import { ColorSwatchPicker } from "./ColorSwatchPicker";
import { Power, Sun, Thermometer, Palette } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function LightEntityControls({ entity }: { entity: HassEntity }) {
  const { callService } = useHomeAssistant();
  const { state, supports, actions } = useLightLogic({ entity, callService });

  return (
    <div className="flex flex-col gap-6 p-2">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xl font-medium text-text-primary tracking-tight">
            {entity.attributes.friendly_name}
          </span>
          <span className="text-sm font-medium text-text-secondary">
            {state.isOn ? `${state.brightnessPct}%` : "Off"}
          </span>
        </div>
        
        <button
          onClick={actions.toggle}
          className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300",
            state.isOn 
              ? "bg-[#6183FC] text-white shadow-[0_0_20px_rgba(97,131,252,0.4)] scale-105" 
              : "bg-white/10 text-text-secondary hover:bg-white/20 active:scale-95"
          )}
        >
          <Power className="w-6 h-6" />
        </button>
      </div>

      {supports.brightness && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-text-secondary pl-1">
            <Sun className="w-4 h-4" />
            <span>Brightness</span>
          </div>
          <WoowSlider
            value={state.brightnessPct}
            onChangeEnd={actions.setBrightness}
            renderTrack={(pct) => (
               <div 
                 className="absolute inset-0 bg-gradient-to-r from-white/5 to-[#F59E0B]/80 transition-all duration-100"
                 style={{ width: `${pct * 100}%` }}
               />
            )}
            disabled={!state.isOn}
          />
        </div>
      )}

      {supports.colorTemp && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-text-secondary pl-1">
            <Thermometer className="w-4 h-4" />
            <span>Temperature</span>
          </div>
           <WoowSlider
            value={state.colorTempKelvin || 0}
            min={state.minKelvin}
            max={state.maxKelvin}
            onChangeEnd={actions.setColorTemp}
            renderTrack={() => (
               <div className="absolute inset-0 bg-gradient-to-r from-[#F97316] via-white to-[#6183FC] opacity-80" />
            )}
            disabled={!state.isOn}
          />
        </div>
      )}

      {supports.color && (
         <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-text-secondary pl-1">
            <Palette className="w-4 h-4" />
            <span>Color</span>
          </div>
          <ColorSwatchPicker 
            onSelect={actions.setRgb}
            activeRgb={state.rgbColor}
            disabled={!state.isOn}
          />
        </div>
      )}
    </div>
  );
}
