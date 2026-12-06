  // Hidden Planet additions: sperm whale (boxy head, narrow jaw), pulsing jellyfish, polyp
  C.spermwhale = (P, col, t, o) => {
    const [b, , d] = col, sway = Math.sin(t * 2 + (o.phase || 0)) * 10, jaw = o.click ? Math.max(0, Math.sin(t * 9)) * 6 : 0;
    return `<g transform="rotate(${sway} -190 0)"><path ${sty(P, b)} d="M-186,-6 L-236,-46 C-252,-52 -270,-40 -258,-28 L-238,0 L-258,28 C-270,40 -252,52 -236,46 L-186,6 Z"/></g>
    <path ${sty(P, b)} d="M222,-62 C226,-20 224,24 210,44 L40,54 C-40,52 -120,30 -190,6 L-190,-6 C-130,-30 -60,-56 20,-66 C110,-74 190,-74 222,-62 Z"/>
    <path ${sty(P, d)} d="M196,${48 + jaw} L40,${58 + jaw} C70,${70 + jaw} 150,${68 + jaw} 196,${56 + jaw} Z"/>
    <path fill="none" stroke="${d}" stroke-width="3" opacity=".7" d="M-60,-30 C-70,-10 -70,10 -60,30 M-100,-20 C-108,-6 -108,8 -100,22 M-20,-40 C-30,-14 -30,16 -20,40"/>
    <path ${sty(P, b)} d="M-40,-52 C-56,-66 -78,-66 -96,-46 Z"/>
    <path ${sty(P, d)} d="M60,40 L30,84 L14,46 Z"/>
    <circle cx="70" cy="22" r="5" fill="#0b0b0b"/><circle cx="72" cy="20" r="1.6" fill="#fff"/>`;
  };
  C.jelly = (P, col, t, o) => {
    const pulse = 1 + Math.sin(t * 3.2 + (o.phase || 0)) * .08, sq = 1 - Math.sin(t * 3.2 + (o.phase || 0)) * .06;
    const tint = o.mode ? col[0] : '#ffb0cc', stom = o.mode ? col[2] : '#e5383b';
    let tent = '';
    for (let i = 0; i < 9; i++) { const x = -84 + i * 21, w = Math.sin(t * 2.4 + i) * 12;
      tent += `<path fill="none" stroke="${o.mode ? col[1] : '#f4eef0'}" stroke-width="4" stroke-linecap="round" opacity=".85" d="M${x},10 C${x + w},60 ${x - w},110 ${x + w * .6},160"/>`; }
    return `<g transform="scale(${pulse} ${sq})">${tent}
    <path fill="${tint}" fill-opacity=".78" stroke="${P.stroke === 'none' ? '#ffffff' : P.stroke}" stroke-width="${Math.max(3, P.sw)}" d="M-100,14 C-104,-70 -50,-110 0,-110 C50,-110 104,-70 100,14 C60,26 -60,26 -100,14 Z"/>
    <path fill="#ffffff" opacity=".35" d="M-60,-70 C-40,-92 -10,-98 10,-96 C-20,-86 -44,-70 -56,-50 Z"/>
    <path fill="${stom}" stroke="${P.stroke === 'none' ? 'none' : P.stroke}" stroke-width="3" d="M-26,-40 L26,-40 L18,-8 L-18,-8 Z M-6,-58 L6,-58 L6,-40 L-6,-40 Z"/></g>`;
  };
  C.polyp = (P, col, t, o) => {
    let arms = ''; for (let i = 0; i < 8; i++) { const a = -160 + i * 20 + Math.sin(t * 2 + i) * 6, r = a * Math.PI / 180;
      arms += `<path fill="none" stroke="#f4eef0" stroke-width="5" stroke-linecap="round" d="M0,-150 L${Math.cos(r) * 60},${-150 + Math.sin(r) * 60}"/>`; }
    return `<rect x="-90" y="-8" width="180" height="16" rx="8" ${sty(P, '#5b4a3a')}/>
    <path ${sty(P, '#f6c6d6')} fill-opacity=".8" d="M-14,0 C-16,-60 -18,-110 -22,-140 C-10,-160 10,-160 22,-140 C18,-110 16,-60 14,0 Z"/>${arms}
    <ellipse cx="0" cy="-118" rx="8" ry="12" fill="#e5383b"/>`;
  };

