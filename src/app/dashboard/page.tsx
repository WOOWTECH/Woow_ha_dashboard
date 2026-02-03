'use client';

import React from 'react';
import { SmartCard } from '@/components/woow/SmartCard';
import { FloatingElement } from '@/components/woow/FloatingElement';
import { CrayonArrow } from '@/components/woow/CrayonArrow';
import { SpeechBubble } from '@/components/woow/SpeechBubble';
import { Button } from '@/components/ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Thermometer, Zap, Lock, Music, Sun, Cloud } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
    return (
        <main className="min-h-screen bg-[#FDFDFD] relative overflow-hidden font-sans selection:bg-[#6183FC] selection:text-white">
            {/* Background Ambience */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-100/50 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-orange-100/40 rounded-full blur-[100px]" />
            </div>

            {/* Header */}
            <header className="relative z-20 max-w-7xl mx-auto px-8 py-8 flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-black text-[#212121] tracking-tight">Smart Space</h1>
                    <p className="text-[#646262] font-medium mt-1">Saturday, January 16</p>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm">
                        <Cloud className="text-[#6183FC] h-5 w-5" />
                        <span className="text-[#212121] font-bold">24°C</span>
                        <span className="text-[#646262] text-sm">Sunny</span>
                    </div>
                    <Avatar className="h-12 w-12 border-2 border-white shadow-md cursor-pointer hover:scale-105 transition-transform">
                        <AvatarImage src="https://github.com/shadcn.png" />
                        <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                </div>
            </header>

            {/* Main Grid Layout */}
            <div className="relative z-10 max-w-7xl mx-auto px-8 pb-12 grid grid-cols-12 gap-8 h-[calc(100vh-140px)]">

                {/* Left Column: Priority Actions */}
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
                    <SmartCard className="flex flex-col justify-between h-[300px]">
                        <div className="flex justify-between items-start">
                            <div className="p-3 bg-[#6183FC]/10 rounded-2xl text-[#6183FC]">
                                <Zap className="h-8 w-8" />
                            </div>
                            <SpeechBubble delay={1} className="right-4 top-4">
                                Energy usage spiked!
                            </SpeechBubble>
                        </div>
                        <div>
                            <h3 className="text-3xl font-bold text-[#212121] mb-2">45.2 kWh</h3>
                            <p className="text-[#646262] font-medium leading-relaxed">
                                Daily energy consumption is <span className="text-[#F97316] font-bold">12% higher</span> than average.
                                Check living room AC.
                            </p>
                        </div>
                    </SmartCard>

                    <SmartCard className="flex-1 bg-gradient-to-br from-[#6183FC] to-[#4F46E5] !border-none text-white relative overflow-hidden group">
                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative z-10 h-full flex flex-col justify-between">
                            <div>
                                <h2 className="text-2xl font-bold mb-2">System Status</h2>
                                <p className="text-white/80">All systems operational</p>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex flex-col items-center bg-white/20 p-4 rounded-xl backdrop-blur-md flex-1">
                                    <Lock className="h-6 w-6 mb-2" />
                                    <span className="text-sm font-bold">Armed</span>
                                </div>
                                <div className="flex flex-col items-center bg-white/20 p-4 rounded-xl backdrop-blur-md flex-1">
                                    <Thermometer className="h-6 w-6 mb-2" />
                                    <span className="text-sm font-bold">Normal</span>
                                </div>
                            </div>
                        </div>
                    </SmartCard>
                </div>

                {/* Center Column: Floating Room Controls */}
                <div className="col-span-12 lg:col-span-5 relative perspective-[2000px]">
                    <FloatingElement duration={8} yOffset={15} className="h-full">
                        <div className="grid grid-cols-2 gap-6 h-full content-center">
                            {[
                                { icon: Sun, label: "Living Room", active: true },
                                { icon: Music, label: "Media", active: false },
                                { icon: Thermometer, label: "Climate", active: true },
                                { icon: Lock, label: "Security", active: true },
                            ].map((item, i) => (
                                <SmartCard
                                    key={i}
                                    active={item.active}
                                    className={cn(
                                        "min-h-[180px] flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white/90",
                                        !item.active && "opacity-60 hover:opacity-100"
                                    )}
                                >
                                    <div className={cn(
                                        "p-4 rounded-full transition-colors",
                                        item.active ? "bg-[#6183FC] text-white shadow-lg shadow-[#6183FC]/30" : "bg-gray-100 text-gray-400"
                                    )}>
                                        <item.icon className="h-8 w-8" />
                                    </div>
                                    <span className="font-bold text-lg text-[#212121]">{item.label}</span>
                                </SmartCard>
                            ))}
                        </div>
                    </FloatingElement>
                </div>

                {/* Right Column: Context & CTA */}
                <div className="col-span-12 lg:col-span-3 flex flex-col justify-center relative">
                    <div className="absolute top-1/4 -left-12 hidden lg:block rotate-12 z-20">
                        <CrayonArrow className="w-32 h-32 text-[#6183FC]" />
                    </div>

                    <div className="space-y-6 text-center lg:text-left">
                        <h2 className="text-4xl font-black text-[#212121] leading-tight">
                            Optimize<br />Your Flow
                        </h2>
                        <p className="text-[#646262] font-medium text-lg">
                            AI suggests turning down the thermostat to save 15% today.
                        </p>
                        <Button className="w-full h-16 rounded-2xl bg-[#6183FC] hover:bg-[#4F46E5] text-white font-bold text-xl shadow-xl shadow-[#6183FC]/20 hover:shadow-[#6183FC]/40 transition-all transform hover:-translate-y-1">
                            Apply Optimization
                        </Button>
                    </div>
                </div>

            </div>
        </main>
    );
}
