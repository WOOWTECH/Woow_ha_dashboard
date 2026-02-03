'use client';

import React from 'react';
import { GlassCard } from '@/components/woow/GlassCard';
import { FloatingElement } from '@/components/woow/FloatingElement';
import { CrayonArrow } from '@/components/woow/CrayonArrow';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function LandingPage() {
    return (
        <main className="relative min-h-screen overflow-hidden bg-[#EFF1F5] font-sans selection:bg-[#6183FC] selection:text-white">
            {/* Background Ambience */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-[#6183FC]/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-[#F97316]/10 rounded-full blur-[100px]" />
                {/* Simulated bright room background */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1558002038-10912cba39bd?q=80&w=2940&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay" />
            </div>

            {/* Navigation */}
            <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
                <div className="text-2xl font-bold tracking-tight text-[#212121]">Woowtech</div>
                <div className="flex gap-4">
                    {['Landing', 'Mobile', 'About', 'Login'].map((item) => (
                        <Link key={item} href={`/${item.toLowerCase()}`} className="text-[#646262] hover:text-[#212121] px-4 py-2 rounded-full hover:bg-white/50 transition-colors">
                            {item}
                        </Link>
                    ))}
                </div>
            </nav>

            {/* Hero Content */}
            <div className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-24 grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-100px)]">

                {/* Left Column: Typography */}
                <div className="space-y-8 relative">
                    <div className="relative overflow-hidden p-2">
                        <h1 className="text-7xl md:text-8xl font-black text-[#212121] leading-[0.9] tracking-tighter">
                            SMART<br />
                            SPACE<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6183FC] to-[#4F46E5] inline-block transform translate-x-2">SOLUTION</span>
                        </h1>
                        {/* Edge Crop Overlay */}
                        <div className="absolute bottom-0 left-0 w-full h-4 bg-gradient-to-t from-[#EFF1F5] to-transparent" />
                    </div>

                    <p className="text-xl text-[#646262] max-w-md font-medium">
                        Experience the future of living with our airy, intelligent interface designed for humans, not just devices.
                    </p>

                    <div className="relative inline-block pt-4">
                        <Button className="bg-[#6183FC] hover:bg-[#4F46E5] text-white rounded-full h-14 px-8 text-lg shadow-lg shadow-[#6183FC]/30 transition-shadow hover:shadow-xl hover:shadow-[#6183FC]/40 cursor-pointer">
                            Explore Dashboard
                        </Button>
                        {/* Crayon Arrow */}
                        <div className="absolute -right-32 top-1 w-24 h-24 transform rotate-12 pointer-events-none">
                            <CrayonArrow className="w-full h-full text-[#6183FC]" />
                        </div>
                    </div>
                </div>

                {/* Right Column: 3D Composition */}
                <div className="relative h-[600px] w-full perspective-[1000px]">
                    {/* Main Card */}
                    <FloatingElement delay={0} duration={8} yOffset={30} className="absolute top-[10%] left-[10%] z-20 w-[60%]">
                        <GlassCard className="p-6 h-[200px] flex items-center justify-center">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-[#212121]">24°C</div>
                                <div className="text-[#646262]">Living Room Temperature</div>
                            </div>
                        </GlassCard>
                    </FloatingElement>

                    {/* Secondary Card (Behind) */}
                    <FloatingElement delay={1} duration={7} yOffset={-20} className="absolute top-[40%] right-[5%] z-10 w-[50%]">
                        <GlassCard variant="light" className="p-6 h-[180px] flex flex-col items-start justify-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#6183FC]/20 flex items-center justify-center text-[#6183FC]">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M2 12h20" /></svg>
                            </div>
                            <div>
                                <div className="font-bold text-[#212121]">Lighting</div>
                                <div className="text-sm text-[#646262]">Active in 3 rooms</div>
                            </div>
                        </GlassCard>
                    </FloatingElement>

                    {/* Third Card (Bottom Left) */}
                    <FloatingElement delay={2} duration={9} yOffset={25} className="absolute bottom-[10%] left-[20%] z-30 w-[45%]">
                        <GlassCard variant="dark" className="p-6 h-[160px] text-white !bg-[#212121]/80 !border-white/5 backdrop-blur-2xl">
                            <div className="h-full flex flex-col justify-between">
                                <span className="text-xs uppercase tracking-widest opacity-60">Security</span>
                                <span className="text-xl font-bold">System Armed</span>
                            </div>
                        </GlassCard>
                    </FloatingElement>

                    {/* Decorative Elements */}
                    <div className="absolute top-[30%] left-[40%] w-32 h-32 bg-[#6183FC] rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse" />
                </div>

            </div>
        </main>
    );
}
