import React from 'react';

// Bespoke studio-grade SVG illustrations for all Food City SKUs & 5 Sri Lankan Recipe Bundles (zero system emojis)
export function ProduceArt({ type, className = 'w-full h-full' }) {
  switch (type) {
    case 'banana-a':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-ba" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEFCE8" />
              <stop offset="100%" stopColor="#DCFCE7" />
            </linearGradient>
            <linearGradient id="ban-y" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="70%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#bg-ba)" />
          <ellipse cx="122" cy="148" rx="68" ry="12" fill="#0F172A" opacity="0.08" />
          <path d="M56 124 C74 142, 134 140, 174 88 C184 74, 186 58, 178 46 C172 68, 136 112, 66 114 Z" fill="url(#ban-y)" stroke="#A16207" strokeWidth="2.2" />
          <path d="M46 108 C68 128, 128 124, 168 72 C178 58, 182 46, 174 38 C166 56, 130 98, 56 98 Z" fill="#FDE047" stroke="#A16207" strokeWidth="2.2" />
          <path d="M68 134 C94 148, 148 138, 182 86 C188 74, 190 58, 182 52 C178 74, 144 118, 82 126 Z" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <path d="M170 40 L185 30 L191 40 L177 52 Z" fill="#65A30D" stroke="#3F6212" strokeWidth="1.8" />
          <path d="M84 106 C114 104, 144 82, 162 56" fill="none" stroke="#FEF9C3" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'banana-b':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-bb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <linearGradient id="ban-b" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FACC15" />
              <stop offset="75%" stopColor="#EAB308" />
              <stop offset="100%" stopColor="#A16207" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#bg-bb)" />
          <ellipse cx="122" cy="148" rx="68" ry="12" fill="#0F172A" opacity="0.1" />
          <path d="M56 124 C74 142, 134 140, 174 88 C184 74, 186 58, 178 46 C172 68, 136 112, 66 114 Z" fill="url(#ban-b)" stroke="#854D0E" strokeWidth="2.2" />
          <path d="M46 108 C68 128, 128 124, 168 72 C178 58, 182 46, 174 38 C166 56, 130 98, 56 98 Z" fill="#EAB308" stroke="#854D0E" strokeWidth="2.2" />
          <path d="M170 40 L185 30 L191 40 L177 52 Z" fill="#78350F" stroke="#451A03" strokeWidth="1.8" />
          <ellipse cx="112" cy="108" rx="14" ry="7" transform="rotate(-18 112 108)" fill="#92400E" opacity="0.45" />
          <circle cx="86" cy="112" r="3" fill="#78350F" opacity="0.7" />
          <circle cx="132" cy="96" r="3.2" fill="#78350F" opacity="0.65" />
          <circle cx="145" cy="84" r="2.5" fill="#78350F" opacity="0.7" />
          <circle cx="122" cy="122" r="2.8" fill="#78350F" opacity="0.65" />
        </svg>
      );

    case 'tomato-a':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <defs>
            <linearGradient id="bg-ta" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF1F2" />
              <stop offset="100%" stopColor="#FFE4E6" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#bg-ta)" />
          <ellipse cx="120" cy="148" rx="64" ry="11" fill="#0F172A" opacity="0.09" />
          <circle cx="96" cy="100" r="38" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
          <circle cx="146" cy="106" r="34" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          <path d="M96 62 L87 50 M96 62 L96 47 M96 62 L106 50 M146 72 L138 61 M146 72 L147 59 M146 72 L155 62" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="83" cy="88" rx="10" ry="5" transform="rotate(-32 83 88)" fill="#FCA5A5" opacity="0.75" />
          <ellipse cx="135" cy="95" rx="8" ry="4" transform="rotate(-30 135 95)" fill="#FCA5A5" opacity="0.65" />
        </svg>
      );

    case 'apple-a':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <defs>
            <linearGradient id="bg-aa" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF1F2" />
              <stop offset="100%" stopColor="#FCE7F3" />
            </linearGradient>
            <radialGradient id="apple-red" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="45%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#9F1239" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="url(#bg-aa)" />
          <ellipse cx="120" cy="148" rx="46" ry="10" fill="#0F172A" opacity="0.09" />
          <path d="M80 96 C76 64, 100 52, 120 62 C140 52, 164 64, 160 96 C156 130, 138 144, 120 140 C102 144, 84 130, 80 96 Z" fill="url(#apple-red)" stroke="#881337" strokeWidth="2" />
          <path d="M120 62 C122 48, 128 41, 133 38" stroke="#78350F" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <ellipse cx="135" cy="46" rx="13" ry="6" transform="rotate(-22 135 46)" fill="#16A34A" />
          <ellipse cx="99" cy="84" rx="8" ry="15" transform="rotate(-18 99 84)" fill="#FFF1F2" opacity="0.5" />
        </svg>
      );

    case 'capsicum-b':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <defs>
            <linearGradient id="bg-cb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ECFDF5" />
              <stop offset="100%" stopColor="#D1FAE5" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#bg-cb)" />
          <ellipse cx="120" cy="148" rx="46" ry="10" fill="#0F172A" opacity="0.09" />
          <rect x="82" y="58" width="32" height="82" rx="16" fill="#16A34A" stroke="#166534" strokeWidth="2" />
          <rect x="126" y="58" width="32" height="82" rx="16" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          <rect x="102" y="54" width="36" height="88" rx="18" fill="#22C55E" stroke="#166534" strokeWidth="2.2" />
          <path d="M120 54 L120 38 C120 34, 127 32, 132 35" stroke="#14532D" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <ellipse cx="113" cy="82" rx="5" ry="16" fill="#BBF7D0" opacity="0.45" />
          <ellipse cx="138" cy="114" rx="8" ry="5" fill="#A16207" opacity="0.45" />
        </svg>
      );

    case 'gourd-a':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#ECFDF5" />
          <ellipse cx="120" cy="148" rx="64" ry="10" fill="#0F172A" opacity="0.08" />
          <path d="M54 114 C72 80, 142 62, 186 74 C178 106, 118 134, 54 114 Z" fill="#15803D" stroke="#14532D" strokeWidth="2.2" />
          <path d="M74 106 C100 94, 138 84, 168 84" stroke="#4ADE80" strokeWidth="4" strokeDasharray="8 6" strokeLinecap="round" fill="none" />
          <path d="M84 114 C108 106, 138 98, 162 96" stroke="#22C55E" strokeWidth="3.5" strokeDasharray="7 6" strokeLinecap="round" fill="none" />
          <path d="M184 74 C194 70, 200 66, 204 60" stroke="#166534" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'orange-a':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <defs>
            <radialGradient id="ora-g" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="50%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#C2410C" />
            </radialGradient>
          </defs>
          <rect width="240" height="180" fill="#FFF7ED" />
          <ellipse cx="120" cy="148" rx="60" ry="10" fill="#0F172A" opacity="0.09" />
          <circle cx="98" cy="100" r="38" fill="url(#ora-g)" stroke="#C2410C" strokeWidth="2" />
          <circle cx="148" cy="108" r="32" fill="#FB923C" stroke="#C2410C" strokeWidth="2" />
          <circle cx="148" cy="108" r="26" fill="#FFEDD5" />
          <circle cx="148" cy="108" r="22" fill="#F97316" />
          <path d="M148 86 L148 130 M126 108 L170 108 M132 92 L164 124 M164 92 L132 124" stroke="#FFEDD5" strokeWidth="2" />
          <ellipse cx="110" cy="58" rx="14" ry="6" transform="rotate(-24 110 58)" fill="#16A34A" />
        </svg>
      );

    case 'onion-a':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#FDF2F8" />
          <ellipse cx="120" cy="148" rx="60" ry="10" fill="#0F172A" opacity="0.09" />
          <path d="M74 106 C74 82, 92 66, 102 52 C112 66, 130 82, 130 106 C130 128, 118 138, 102 138 C86 138, 74 128, 74 106 Z" fill="#BE185D" stroke="#831843" strokeWidth="2" />
          <path d="M116 112 C116 90, 132 76, 142 64 C152 76, 168 90, 168 112 C168 132, 156 140, 142 140 C128 140, 116 132, 116 112 Z" fill="#DB2777" stroke="#831843" strokeWidth="2" />
          <path d="M94 78 C90 96, 92 116, 100 132 M136 86 C133 102, 134 118, 140 134" stroke="#FBCFE8" strokeWidth="2" opacity="0.55" fill="none" />
        </svg>
      );

    case 'milk':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#EFF6FF" />
          <ellipse cx="120" cy="152" rx="46" ry="9" fill="#0F172A" opacity="0.1" />
          <path d="M84 58 L120 34 L156 58 Z" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
          <rect x="84" y="58" width="72" height="90" rx="6" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.2" />
          <rect x="84" y="84" width="72" height="36" fill="#2563EB" />
          <text x="120" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800" fontFamily="sans-serif">FRESH</text>
          <text x="120" y="136" textAnchor="middle" fill="#1E40AF" fontSize="10" fontWeight="800" fontFamily="sans-serif">1 LITRE</text>
          <rect x="108" y="30" width="24" height="8" rx="3" fill="#1D4ED8" />
        </svg>
      );

    case 'curd':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#FFFBEB" />
          <ellipse cx="120" cy="148" rx="58" ry="10" fill="#0F172A" opacity="0.1" />
          <path d="M68 88 C66 128, 88 144, 120 144 C152 144, 174 128, 172 88 Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="2.2" />
          <ellipse cx="120" cy="88" rx="52" ry="15" fill="#FEF3C7" stroke="#9A3412" strokeWidth="2.2" />
          <ellipse cx="120" cy="87" rx="42" ry="10" fill="#FFFBEB" />
          <rect x="74" y="108" width="92" height="19" rx="6" fill="#FFFBEB" opacity="0.96" />
          <text x="120" y="121" textAnchor="middle" fill="#9A3412" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">BUFFALO CURD</text>
        </svg>
      );

    case 'fish':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#ECFEFF" />
          <ellipse cx="120" cy="148" rx="66" ry="11" fill="#0F172A" opacity="0.09" />
          <path d="M62 96 C62 66, 98 54, 140 58 C168 62, 182 80, 178 102 C174 126, 146 138, 108 134 C80 130, 62 118, 62 96 Z" fill="#FB7185" stroke="#BE123C" strokeWidth="2.4" />
          <path d="M74 96 C78 76, 106 66, 138 70 C158 72, 168 86, 164 102 C160 118, 138 126, 110 122 C88 120, 74 110, 74 96 Z" fill="#FDA4AF" />
          <path d="M90 76 L104 118 M112 72 L124 122 M136 74 L144 118" stroke="#FFF1F2" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <circle cx="116" cy="96" r="9" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2" />
        </svg>
      );

    case 'chicken':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#FFF7ED" />
          <ellipse cx="120" cy="148" rx="64" ry="10" fill="#0F172A" opacity="0.09" />
          <rect x="60" y="54" width="120" height="84" rx="16" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.4" />
          <rect x="70" y="64" width="100" height="64" rx="10" fill="#FFEDD5" />
          <ellipse cx="102" cy="96" rx="22" ry="15" transform="rotate(-15 102 96)" fill="#FDBA74" stroke="#C2410C" strokeWidth="2" />
          <ellipse cx="140" cy="98" rx="20" ry="14" transform="rotate(12 140 98)" fill="#FB923C" stroke="#C2410C" strokeWidth="2" />
          <rect x="72" y="114" width="96" height="19" rx="6" fill="#C8102E" />
          <text x="120" y="126.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">CURRY CUT 1KG</text>
        </svg>
      );

    case 'bread':
    case 'kurakkan': {
      const dark = type === 'kurakkan';
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill={dark ? '#F5F5F4' : '#FEF3C7'} />
          <ellipse cx="120" cy="148" rx="66" ry="10" fill="#0F172A" opacity="0.1" />
          <path d="M56 126 L56 96 C56 64, 82 54, 120 54 C158 54, 184 64, 184 96 L184 126 C184 134, 178 138, 170 138 L70 138 C62 138, 56 134, 56 126 Z" fill={dark ? '#78350F' : '#D97706'} stroke={dark ? '#451A03' : '#92400E'} strokeWidth="2.4" />
          <path d="M84 72 L96 86 M114 68 L126 84 M144 72 L156 86" stroke={dark ? '#D6D3D1' : '#FEF3C7'} strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <rect x="68" y="102" width="104" height="22" rx="6" fill="#FFFFFF" opacity="0.96" />
          <text x="120" y="116" textAnchor="middle" fill={dark ? '#451A03' : '#92400E'} fontSize="8.5" fontWeight="900" fontFamily="sans-serif">
            {dark ? 'KURAKKAN LOAF' : 'ROAST PAAN'}
          </text>
        </svg>
      );
    }

    case 'rice':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#FEF2F2" />
          <ellipse cx="120" cy="152" rx="52" ry="9" fill="#0F172A" opacity="0.1" />
          <rect x="70" y="42" width="100" height="106" rx="14" fill="#991B1B" stroke="#7F1D1D" strokeWidth="2.4" />
          <rect x="78" y="54" width="84" height="54" rx="8" fill="#FFFFFF" />
          <text x="120" y="77" textAnchor="middle" fill="#991B1B" fontSize="9.5" fontWeight="900" fontFamily="sans-serif">RED KEKULU</text>
          <text x="120" y="94" textAnchor="middle" fill="#334155" fontSize="8.2" fontWeight="800" fontFamily="sans-serif">POLONNARUWA</text>
          <rect x="96" y="118" width="48" height="18" rx="9" fill="#FDE047" />
          <text x="120" y="130" textAnchor="middle" fill="#7F1D1D" fontSize="10" fontWeight="900" fontFamily="sans-serif">1 KG</text>
        </svg>
      );

    case 'spice':
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#FFF7ED" />
          <ellipse cx="120" cy="152" rx="48" ry="9" fill="#0F172A" opacity="0.1" />
          <path d="M84 44 L156 44 L164 146 L76 146 Z" fill="#C8102E" stroke="#881337" strokeWidth="2.2" />
          <rect x="86" y="64" width="68" height="46" rx="8" fill="#FFFBEB" />
          <text x="120" y="84" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="900" fontFamily="sans-serif">ROASTED</text>
          <text x="120" y="99" textAnchor="middle" fill="#B45309" fontSize="10" fontWeight="800" fontFamily="sans-serif">CURRY 250g</text>
          <circle cx="106" cy="128" r="6" fill="#FDE047" />
          <circle cx="120" cy="128" r="6" fill="#FB923C" />
          <circle cx="134" cy="128" r="6" fill="#FACC15" />
        </svg>
      );

    case 'bundle-fish':
    case 'bundle-kiribath':
    case 'bundle-fruit':
    case 'bundle-dhal':
    case 'bundle-biryani': {
      const themes = {
        'bundle-fish': {
          c1: '#7F1D1D',
          c2: '#C8102E',
          accent: '#FDE047',
          badge: '5 Pre-Weighed Items',
          bowl: '#FB7185',
          title: 'AMBUL THIYAL KIT',
        },
        'bundle-kiribath': {
          c1: '#7C2D12',
          c2: '#EA580C',
          accent: '#FEF3C7',
          badge: '5 Festival Items',
          bowl: '#FFFFFF',
          title: 'KIRIBATH PACK',
        },
        'bundle-fruit': {
          c1: '#14532D',
          c2: '#059669',
          accent: '#BBF7D0',
          badge: 'Grade A Fresh Box',
          bowl: '#FDE047',
          title: 'TROPICAL BOX',
        },
        'bundle-dhal': {
          c1: '#713F12',
          c2: '#D97706',
          accent: '#FEF08A',
          badge: '5 Weekday Staples',
          bowl: '#FACC15',
          title: 'DHAL & SAMBOL',
        },
        'bundle-biryani': {
          c1: '#450A0A',
          c2: '#991B1B',
          accent: '#FDBA74',
          badge: '6-Serving Feast Kit',
          bowl: '#FB923C',
          title: 'BIRYANI PACK',
        },
      };
      const t = themes[type];
      return (
        <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" className={className}>
          <defs>
            <linearGradient id={`bg-${type}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={t.c1} />
              <stop offset="100%" stopColor={t.c2} />
            </linearGradient>
          </defs>
          <rect width="240" height="150" fill={`url(#bg-${type})`} />
          <circle cx="215" cy="22" r="46" fill="#FFFFFF" opacity="0.08" />
          <circle cx="24" cy="136" r="52" fill="#000000" opacity="0.14" />
          {/* Stylized Gourmet Clay Dish / Kit Box Graphic */}
          <ellipse cx="120" cy="84" rx="50" ry="18" fill="#0F172A" opacity="0.22" />
          <path d="M74 72 C74 96, 94 106, 120 106 C146 106, 166 96, 166 72 Z" fill="#FFFFFF" opacity="0.95" />
          <ellipse cx="120" cy="72" rx="46" ry="14" fill={t.bowl} stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="104" cy="70" r="5" fill="#16A34A" />
          <circle cx="124" cy="67" r="4" fill="#DC2626" />
          <circle cx="136" cy="73" r="4.5" fill={t.accent} />
          <rect x="52" y="106" width="136" height="22" rx="11" fill="#000000" opacity="0.34" />
          <text x="120" y="120" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">
            {t.badge}
          </text>
        </svg>
      );
    }

    default:
      return (
        <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={className}>
          <rect width="240" height="180" fill="#F1F5F9" />
          <rect x="82" y="54" width="76" height="72" rx="14" fill="#C8102E" />
          <text x="120" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="sans-serif">FC</text>
        </svg>
      );
  }
}
