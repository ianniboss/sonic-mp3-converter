import React from 'react';
import { Github, Twitter, Linkedin, Heart, Zap } from 'lucide-react';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="w-full mt-8 relative z-10">
            <div className="max-w-6xl mx-auto px-4 py-6">
                <div className="bg-black/70 backdrop-blur-md rounded-2xl border border-white/10 p-6 shadow-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                        {/* Left Section - Branding */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#FFD700] to-[#FFA500] flex items-center justify-center">
                                    <span className="text-lg">💍</span>
                                </div>
                                <span className="font-press-start text-white text-sm">SONIC MP3</span>
                            </div>
                            <p className="font-chakra text-white/60 text-sm leading-relaxed">
                                Your supersonic YouTube to MP3 converter.
                                Converting videos at the speed of sound with a
                                retro gaming twist.
                            </p>
                            {/* Social Icons */}
                            <div className="flex gap-3">
                                <a
                                    href="https://github.com/ianniboss"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                >
                                    <Github size={16} className="text-white/70" />
                                </a>
                                <a
                                    href="https://twitter.com"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                >
                                    <Twitter size={16} className="text-white/70" />
                                </a>
                                <a
                                    href="https://www.linkedin.com/in/ian-hafiz-syahrul-azlan"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                >
                                    <Linkedin size={16} className="text-white/70" />
                                </a>
                            </div>
                        </div>

                        {/* Center Section - Creator */}
                        <div className="flex flex-col items-center space-y-4">
                            {/* Creator Badge */}
                            <div className="flex items-center gap-0 bg-gradient-to-r from-[#0066FF]/30 to-[#FFD700]/30 rounded-full overflow-hidden border border-white/20">
                                <span className="px-4 py-2 font-chakra text-white/60 text-sm">
                                    Created by
                                </span>
                                <span className="px-4 py-2 bg-gradient-to-r from-[#0066FF] to-[#00BFFF] font-chakra text-white text-sm font-semibold">
                                    @Ian Hafiz Syahrul Azlan
                                </span>
                            </div>

                            {/* Made with love */}
                            <p className="font-chakra text-white/50 text-sm flex items-center gap-2">
                                Design with <Heart size={14} className="text-red-400 fill-red-400" /> in Malaysia
                            </p>

                            {/* Powered by badge */}
                            <div className="px-4 py-2 bg-white/5 rounded-full border border-white/10">
                                <span className="font-press-start text-[10px] text-white/50 flex items-center gap-2">
                                    <Zap size={12} className="text-[#FFD700]" />
                                    POWERED BY YOUTUBE OEMBED API
                                </span>
                            </div>
                        </div>

                        {/* Right Section - Status & Links */}
                        <div className="flex flex-col items-end space-y-4">
                            {/* System Status */}
                            <div className="text-right">
                                <p className="font-chakra text-white/40 text-xs mb-1">System Status</p>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                                    <span className="font-chakra text-green-400 text-sm">All Systems Operational</span>
                                </div>
                            </div>

                            {/* Copyright */}
                            <div className="text-right">
                                <p className="font-chakra text-white/40 text-xs">
                                    © {currentYear} Sonic MP3 Converter. All rights reserved.
                                </p>
                            </div>

                            {/* Legal Links */}
                            <div className="flex gap-4">
                                <a href="#" className="font-chakra text-white/40 hover:text-white/70 text-xs transition-colors">
                                    Privacy
                                </a>
                                <a href="#" className="font-chakra text-white/40 hover:text-white/70 text-xs transition-colors">
                                    Terms
                                </a>
                                <a href="#" className="font-chakra text-white/40 hover:text-white/70 text-xs transition-colors">
                                    Cookies
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Zone Label */}
                    <div className="mt-6 pt-4 border-t border-white/10 text-center">
                        <p className="font-press-start text-white/30 text-[8px]">
                            ZONE 1 - ACT 1 • GREEN HILL
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
