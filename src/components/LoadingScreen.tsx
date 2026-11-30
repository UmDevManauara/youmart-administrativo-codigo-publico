export function YoumartLoader({ className = "size-40" }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      role="img"
      aria-labelledby="ym-load-title"
    >
      <title id="ym-load-title">Carregando Youmart</title>
      <defs>
        <filter id="ym-shadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#6c5dd3" floodOpacity=".18" />
        </filter>
        <path id="ym-route-top" pathLength="1" d="M22 100V55Q22 22 55 22H145Q178 22 178 55V100" />
        <path
          id="ym-route-bottom"
          pathLength="1"
          d="M178 100V145Q178 178 145 178H55Q22 178 22 145V100"
        />
      </defs>

      <g
        filter="url(#ym-shadow)"
        fontFamily="Poppins, Arial, sans-serif"
        fontWeight="800"
        textAnchor="middle"
      >
        <text x="98" y="91" fill="#a800c8" fontSize="43" letterSpacing="-4">
          You
        </text>
        <text x="100" y="128" fill="#18c7ad" fontSize="49" letterSpacing="-4">
          Mart
        </text>
      </g>

      {["#ym-route-top", "#ym-route-bottom"].map((href) => (
        <use
          key={href}
          href={href}
          fill="none"
          stroke="#18c7ad"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="1"
          strokeDashoffset="1"
        >
          <animate
            attributeName="stroke-dashoffset"
            values="1;0;0;-1"
            keyTimes="0;.48;.5;1"
            dur="3.2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="opacity"
            values=".25;1;1;1;.25"
            keyTimes="0;.06;.48;.94;1"
            dur="3.2s"
            repeatCount="indefinite"
          />
        </use>
      ))}

      {["#ym-route-top", "#ym-route-bottom"].map((href) => (
        <g
          key={href}
          fill="none"
          stroke="#a800c8"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M-11-10L0 0L-11 10" />
          <animateMotion
            keyPoints="0;1;0;1"
            keyTimes="0;.48;.5;1"
            dur="3.2s"
            repeatCount="indefinite"
            rotate="auto"
          >
            <mpath href={href} />
          </animateMotion>
          <animate
            attributeName="opacity"
            values="1;1;0;0;1;1"
            keyTimes="0;.46;.48;.5;.52;1"
            dur="3.2s"
            repeatCount="indefinite"
          />
        </g>
      ))}
    </svg>
  );
}

export function LoadingScreen({ label = "Carregando…" }: { label?: string }) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-background">
      <YoumartLoader />
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
    </div>
  );
}
