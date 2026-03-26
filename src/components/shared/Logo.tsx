import React from 'react';

interface LogoProps {
    className?: string;
}

export default function Logo({ className = "h-12" }: LogoProps) {
    return (
        <svg 
            viewBox="0 0 440 100" 
            className={className || "h-12"} 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            style={{ filter: 'drop-shadow(0px 4px 12px rgba(0,0,0,0.25))' }}
        >
            {/* White background bounded strictly strictly to the border so it perfectly matches the user's logo even on a dark background */}
            <rect x="5" y="5" width="430" height="90" fill="white" />
            
            {/* Outer Border */}
            <rect x="5" y="5" width="430" height="90" stroke="black" strokeWidth="6" />
            
            {/* Black Box (THINK) */}
            <rect x="15" y="15" width="200" height="70" fill="black" />
            
            {/* THINK text */}
            <text x="115" y="60" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="30" fill="white" letterSpacing="0.08em" textAnchor="middle">THINK</text>
            
            {/* OUTSOURCE text */}
            <text x="325" y="60" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="30" fill="black" letterSpacing="0.05em" textAnchor="middle">OUTSOURCE</text>
        </svg>
    );
}
