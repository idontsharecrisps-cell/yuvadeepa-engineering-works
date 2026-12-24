import { motion } from 'framer-motion';

export function RailingBlueprintSvg({ kind }: { kind: 'staircase' | 'safety' }) {
  if (kind === 'staircase') {
    return (
      <div className="aspect-[4/3] w-full bg-ink-900 text-white relative overflow-hidden flex items-center justify-center p-6">
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-label="Staircase railing elevation schematic">
          {/* Grid */}
          <defs>
            <pattern id="stair-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill="url(#stair-grid)" />

          {/* Concrete Stair Flight */}
          <motion.path
            initial={{ pathLength: 0, opacity: 0.4 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            d="M 35 250 L 95 250 L 95 215 L 155 215 L 155 180 L 215 180 L 215 145 L 275 145 L 275 110 L 365 110"
            fill="none"
            stroke="rgba(226,232,240,0.45)"
            strokeWidth="2.5"
          />

          {/* Vertical Baluster Posts */}
          {[
            [68, 250, 166],
            [128, 215, 131],
            [188, 180, 96],
            [248, 145, 61],
            [308, 110, 34],
            [355, 110, 34],
          ].map(([x, y1, y2], idx) => (
            <motion.g
              key={x}
              initial={{ scaleY: 0, opacity: 0 }}
              whileInView={{ scaleY: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 + idx * 0.08, duration: 0.45 }}
              style={{ transformOrigin: `${x}px ${y1}px` }}
            >
              <line x1={x} y1={y1} x2={x} y2={y2} stroke="#e2e8f0" strokeWidth="4" />
              <rect x={x - 7} y={y1 - 4} width="14" height="5" fill="#e0ad29" />
            </motion.g>
          ))}

          {/* Mid Rails */}
          <motion.path
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, duration: 0.8 }}
            d="M 68 205 L 308 65 L 355 65"
            fill="none"
            stroke="rgba(226,232,240,0.65)"
            strokeWidth="2"
          />
          <motion.path
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.72, duration: 0.8 }}
            d="M 68 228 L 308 88 L 355 88"
            fill="none"
            stroke="rgba(226,232,240,0.65)"
            strokeWidth="2"
          />

          {/* Top Golden Handrail */}
          <motion.path
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.85, duration: 0.85 }}
            d="M 55 174 L 308 32 L 368 32"
            fill="none"
            stroke="#e0ad29"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Dimension indicator */}
          <g stroke="rgba(224,173,41,0.5)" strokeWidth="1" fill="#e0ad29" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            <line x1="35" y1="274" x2="365" y2="274" strokeDasharray="3 3" />
            <text x="148" y="288" stroke="none">ELEVATION · STAIR FLIGHT</text>
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full bg-ink-900 text-white relative overflow-hidden flex items-center justify-center p-6">
      <svg viewBox="0 0 400 300" className="w-full h-full" aria-label="Safety railing and balustrade elevation schematic">
        <defs>
          <pattern id="safety-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#safety-grid)" />

        {/* Platform Deck */}
        <rect x="28" y="220" width="344" height="18" fill="rgba(226,232,240,0.22)" stroke="rgba(226,232,240,0.45)" strokeWidth="1.5" />

        {/* Kickplate */}
        <motion.rect
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ transformOrigin: '36px 210px' }}
          x="36"
          y="200"
          width="328"
          height="20"
          fill="rgba(224,173,41,0.28)"
          stroke="#e0ad29"
          strokeWidth="1.5"
        />

        {/* Vertical Posts */}
        {[46, 122, 200, 278, 354].map((x, idx) => (
          <motion.g
            key={x}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + idx * 0.08, duration: 0.4 }}
            style={{ transformOrigin: `${x}px 220px` }}
          >
            <line x1={x} y1="220" x2={x} y2="74" stroke="#e2e8f0" strokeWidth="5" />
            <rect x={x - 9} y="216" width="18" height="5" fill="#e0ad29" />
          </motion.g>
        ))}

        {/* Horizontal Guard Rails */}
        {[120, 160].map((y, idx) => (
          <motion.line
            key={y}
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 + idx * 0.12, duration: 0.65 }}
            x1="46"
            y1={y}
            x2="354"
            y2={y}
            stroke="rgba(226,232,240,0.8)"
            strokeWidth="3.2"
          />
        ))}

        {/* Top Rail */}
        <motion.line
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8, duration: 0.7 }}
          x1="36"
          y1="74"
          x2="364"
          y2="74"
          stroke="#e0ad29"
          strokeWidth="6"
          strokeLinecap="round"
        />

        <g fill="#e0ad29" fontSize="10" fontFamily="IBM Plex Mono, monospace">
          <text x="108" y="274">INDUSTRIAL SAFETY BALUSTRADE · KICKPLATE</text>
        </g>
      </svg>
    </div>
  );
}
