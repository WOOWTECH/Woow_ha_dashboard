'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TextureStroke } from '@/components/woow/TextureStroke';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const FadeIn = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

export default function AboutPage() {
    return (
        <main className="min-h-screen bg-[#EFF1F5] text-[#212121] overflow-x-hidden">
            {/* Header */}
            <div className="w-full bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <span className="text-xl font-bold tracking-tight">Woowtech</span>
                    <Button variant="ghost" className="rounded-full">Menu</Button>
                </div>
            </div>

            {/* Hero Section */}
            <section className="min-h-[80vh] flex flex-col justify-center items-start max-w-7xl mx-auto px-6 relative">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/50 to-transparent pointer-events-none" />

                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1 }}
                    className="relative z-10"
                >
                    <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight tracking-tight text-[#212121]">
                        HUMAN<br />
                        CENTERED<br />
                        <span className="relative inline-block">
                            INNOVATION
                            <TextureStroke className="absolute -bottom-4 left-0 w-full h-12 text-[#6183FC] -z-10" />
                        </span>
                    </h1>
                    <p className="text-2xl text-[#646262] max-w-xl font-light">
                        We build technology that disappears into the background, leaving only experience.
                    </p>
                </motion.div>
            </section>

            {/* Asymmetric Grid Section */}
            <section className="py-24 max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 auto-rows-[300px]">

                    {/* Text Block 1 */}
                    <FadeIn className="md:col-span-5 md:row-span-2 relative flex items-center">
                        <div className="bg-white p-12 rounded-[20px] shadow-sm relative z-10 h-full flex flex-col justify-center">
                            <h3 className="text-3xl font-bold mb-6 text-[#212121]">Designed for Life</h3>
                            <p className="text-[#646262] text-lg leading-relaxed">
                                Our products are crafted with the belief that technology should adapt to humans, not the other way around. Every curve, every interaction is considered.
                            </p>
                            <div className="mt-8">
                                <Button variant="link" className="text-[#6183FC] hover:text-[#4F46E5] p-0 text-lg">Our Philosophy &rarr;</Button>
                            </div>
                        </div>
                        {/* Decorative Stroke */}
                        <TextureStroke className="absolute -top-12 -left-12 w-64 h-32 text-[#6183FC]/30 transform rotate-12" />
                    </FadeIn>

                    {/* Image 1 */}
                    <FadeIn className="md:col-span-7 md:row-span-2 relative group overflow-hidden rounded-[20px]">
                        <img
                            src="https://images.unsplash.com/photo-1593640408189-91882f886f3b?q=80&w=2670&auto=format&fit=crop"
                            alt="Workspace"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                    </FadeIn>

                    {/* Image 2 */}
                    <FadeIn className="md:col-span-4 md:row-span-1 relative group overflow-hidden rounded-[20px]">
                        <img
                            src="https://images.unsplash.com/photo-1517404215738-15263e9f9178?q=80&w=2669&auto=format&fit=crop"
                            alt="Meeting"
                            className="w-full h-full object-cover"
                        />
                    </FadeIn>

                    {/* Text Block 2 */}
                    <FadeIn className="md:col-span-4 md:row-span-1 bg-white p-8 rounded-[20px] shadow-sm flex flex-col justify-center">
                        <h4 className="text-xl font-bold mb-2">Sustainable Core</h4>
                        <p className="text-[#646262]">
                            Building responsibly for a future we all share.
                        </p>
                    </FadeIn>

                    {/* Image 3 */}
                    <FadeIn className="md:col-span-4 md:row-span-2 relative group overflow-hidden rounded-[20px]">
                        <img
                            src="https://images.unsplash.com/photo-1510074377623-8cf13fb86c08?q=80&w=2672&auto=format&fit=crop"
                            alt="Design Thinking"
                            className="w-full h-full object-cover"
                        />
                    </FadeIn>

                    {/* Text Block 3 */}
                    <FadeIn className="md:col-span-8 md:row-span-1 bg-[#212121] p-10 rounded-[20px] text-white flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl font-bold mb-2">Join the Revolution</h3>
                            <p className="text-white/70">Be part of the changing landscape of smart living.</p>
                        </div>
                        <Button className="bg-[#6183FC] hover:bg-white hover:text-[#6183FC] rounded-full px-8 py-6 text-lg transition-colors">
                            Careers at Woowtech
                        </Button>
                    </FadeIn>

                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white py-24 mt-24">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <h2 className="text-[12vw] font-black text-[#EFF1F5] leading-none select-none">
                        WOOWTECH
                    </h2>
                </div>
            </footer>
        </main>
    );
}
