'use client';

import React from 'react';
import { GlassCard } from '@/components/woow/GlassCard';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Wifi, Home, Settings, User, Bell, ChevronRight, Power } from 'lucide-react';

export default function MobilePage() {
    return (
        <div className="min-h-screen bg-[#F2F2F7] flex items-center justify-center p-4">
            {/* Mobile Frame Simulation */}
            <div className="w-full max-w-sm bg-white rounded-[40px] overflow-hidden shadow-2xl border-[8px] border-white relative h-[844px]">
                {/* Status Bar Simulation */}
                <div className="h-12 bg-white flex justify-between items-center px-6 text-xs text-black font-semibold absolute top-0 w-full z-50">
                    <span>9:41</span>
                    <div className="flex gap-1.5">
                        <div className="w-4 h-2.5 bg-black rounded-[1px] opacity-100 relative">
                            <div className="absolute right-[-2px] top-[2px] w-[1px] h-[3px] bg-black"></div>
                        </div>
                    </div>
                </div>

                {/* Dynamic Island Area (optional visual cue) */}
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-28 h-7 bg-black rounded-full z-50" />

                {/* App Header */}
                <div className="relative pt-16 px-6 pb-4 bg-white/80 backdrop-blur-xl border-b border-[#EFF1F5] z-40 sticky top-0 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-[#EFF1F5]">
                            <AvatarImage src="https://github.com/shadcn.png" />
                            <AvatarFallback>JD</AvatarFallback>
                        </Avatar>
                        <div>
                            <h2 className="text-sm font-semibold text-[#212121]">Hello, Jane</h2>
                            <div className="flex items-center gap-1 text-xs text-[#6183FC]">
                                <span className="relative flex h-2 w-2 mr-1">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6183FC] opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6183FC]"></span>
                                </span>
                                Connected
                            </div>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full text-[#646262]">
                        <Bell className="h-6 w-6" />
                        <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-[#F97316] rounded-full border-2 border-white"></span>
                    </Button>
                </div>

                {/* Scrollable Content */}
                <div className="h-full overflow-y-auto pb-24 bg-white">

                    {/* Connection Graphic Area */}
                    <div className="relative h-48 w-full flex items-center justify-center overflow-hidden">
                        <svg className="absolute inset-0 w-full h-full text-[#6183FC]/20" viewBox="0 0 375 200">
                            <path d="M 60 40 Q 187 150 315 40" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" className="animate-[dash_20s_linear_infinite]" />
                            <circle cx="187.5" cy="95" r="40" fill="currentColor" opacity="0.1" className="animate-pulse" />
                        </svg>
                        <div className="relative z-10 flex flex-col items-center">
                            <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center border border-[#EFF1F5]">
                                <Wifi className="h-8 w-8 text-[#6183FC]" />
                            </div>
                            <div className="mt-2 px-3 py-1 bg-[#EFF1F5] rounded-full text-xs font-medium text-[#646262]">
                                High Speed • 5G
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions - Pill Buttons */}
                    <div className="px-6 grid grid-cols-2 gap-4 mb-8">
                        <button className="h-32 rounded-[20px] bg-[#6183FC] text-white p-4 flex flex-col justify-between shadow-lg shadow-[#6183FC]/20 active:scale-95 transition-transform cursor-pointer">
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                <Power className="h-5 w-5" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm opacity-80">All Off</div>
                                <div className="font-bold text-lg">Away Mode</div>
                            </div>
                        </button>
                        <button className="h-32 rounded-[20px] bg-[#EFF1F5] text-[#212121] p-4 flex flex-col justify-between hover:bg-[#E5E7EB] active:scale-95 transition-transform cursor-pointer">
                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                                <Home className="h-5 w-5 text-[#646262]" />
                            </div>
                            <div className="text-left">
                                <div className="text-sm text-[#646262]">System</div>
                                <div className="font-bold text-lg">Home</div>
                            </div>
                        </button>
                    </div>

                    {/* Device List */}
                    <div className="px-6 space-y-4">
                        <div className="text-sm font-semibold text-[#646262] uppercase tracking-wider ml-1">Devices</div>

                        {[
                            { name: 'Living Room Lights', state: true, icon: '💡' },
                            { name: 'Thermostat', state: false, sub: '22°C', icon: '🌡️' },
                            { name: 'Smart Lock', state: true, sub: 'Locked', icon: '🔒' }
                        ].map((device, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-white border border-[#EFF1F5] rounded-[20px] shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-[#EFF1F5] flex items-center justify-center text-xl">
                                        {device.icon}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-[#212121]">{device.name}</div>
                                        {device.sub && <div className="text-xs text-[#646262]">{device.sub}</div>}
                                    </div>
                                </div>
                                <Switch checked={device.state} className="data-[state=checked]:bg-[#6183FC]" />
                            </div>
                        ))}
                    </div>

                    {/* Notification Toasts (Mockup) */}
                    <div className="mt-8 px-6 space-y-3">
                        <div className="p-4 bg-[#FFF9C4]/50 border border-[#F59E0B]/20 rounded-[20px] rounded-bl-sm flex gap-3 items-start">
                            <div className="w-2 h-2 rounded-full bg-[#F59E0B] mt-2 shrink-0" />
                            <div>
                                <div className="text-sm font-bold text-[#212121]">Energy Alert</div>
                                <div className="text-xs text-[#646262] mt-0.5">Living room AC running for 8h.</div>
                            </div>
                        </div>
                        <div className="p-4 bg-[#FFEDD5]/50 border border-[#F97316]/20 rounded-[20px] rounded-bl-sm flex gap-3 items-start">
                            <div className="w-2 h-2 rounded-full bg-[#F97316] mt-2 shrink-0" />
                            <div>
                                <div className="text-sm font-bold text-[#212121]">Doorbell</div>
                                <div className="text-xs text-[#646262] mt-0.5">Motion detected at front door.</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Navigation */}
                <div className="absolute bottom-0 w-full h-20 bg-white/90 backdrop-blur-xl border-t border-[#EFF1F5] flex justify-around items-center px-6 pb-2 z-50">
                    <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2 text-[#6183FC]">
                        <Home className="h-6 w-6" />
                        <span className="text-[10px] font-medium">Home</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2 text-[#646262] hover:text-[#6183FC]">
                        <Settings className="h-6 w-6" />
                        <span className="text-[10px] font-medium">Settings</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col items-center gap-1 h-auto py-2 text-[#646262] hover:text-[#6183FC]">
                        <User className="h-6 w-6" />
                        <span className="text-[10px] font-medium">Profile</span>
                    </Button>
                </div>

                {/* Home Indicator */}
                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-black/20 rounded-full z-50" />
            </div>
        </div>
    );
}
