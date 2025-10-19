"use client";
import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";
import { useEffect, useState } from "react";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const [currentTime, setCurrentTime] = useState(new Date());
	useEffect(() => {
		const timer = setInterval(() => setCurrentTime(new Date()), 1000);
		return () => clearInterval(timer);
	}, []);
	return (
		<html lang="en">
			<body
				className={`${geistSans.variable} ${geistMono.variable} antialiased`}
			>
				<div className="bg-orange-500 text-black px-4 py-1 flex items-center justify-between text-xs font-bold">
					<div className="flex items-center space-x-4">
						<span className="bg-black text-orange-400 px-2 py-1">SKYBLOCK ARBITRAGE TERMINAL</span>
						<span>HYPIXEL EXCHANGE</span>
					</div>
					<div className="flex items-center space-x-4">
						<span>USER: TRADER_001</span>
						<span>{currentTime.toLocaleDateString()} {currentTime.toLocaleTimeString()}</span>
					</div>
				</div>
				{children}
			</body>
		</html>
	);
}
