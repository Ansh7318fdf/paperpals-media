  // Hidden Planet additions (8 Dec 2026): Greenland shark (blunt, slow), mantis shrimp (o.strikes:[t..] punches the club)
  C.gshark = (P, col, t, o) => {
    const b = o.mode ? col[0] : '#5e6468', belly = o.mode ? col[1] : '#8d9398', d = o.mode ? col[2] : '#383d41', sway = Math.sin(t * 1.6 + (o.phase || 0)) * 7;
    const eye = o.threat ? `<circle cx="168" cy="-14" r="10" fill="#ff2a2a" opacity=".45"/><circle cx="168" cy="-14" r="5" fill="#ff4a3a"/>` : `<circle cx="168" cy="-14" r="6" fill="#bfe3dc"/><circle cx="169" cy="-14" r="2.6" fill="#1a1d1f"/>`;
    let spots = ''; if (!o.mode) for (let i = 0; i < 14; i++) spots += `<circle cx="${-140 + (i * 53) % 300}" cy="${-30 + (i * 37) % 46}" r="${3 + i % 3}" fill="${d}" opacity=".35"/>`;
    return `<g transform="rotate(${sway} -186 0)"><path ${sty(P, b)} d="M-184,-4 L-252,-62 L-236,-2 L-246,30 Z"/></g>
    <path ${sty(P, d)} d="M14,-46 L-14,-80 L-44,-42 Z"/><path ${sty(P, d)} d="M-84,-34 L-106,-58 L-126,-28 Z"/>
    <path ${sty(P, b)} d="M206,0 C206,-34 172,-50 100,-52 C0,-56 -120,-36 -190,-6 L-190,6 C-120,34 0,52 100,48 C172,44 206,32 206,0 Z"/>
    <path fill="${belly}" opacity=".55" d="M202,14 C190,36 150,46 100,46 C0,50 -120,30 -186,6 C-120,22 0,34 100,32 C150,30 186,24 202,14 Z"/>
    ${spots}
    <path fill="none" stroke="${d}" stroke-width="3" d="M124,-18 L122,14 M134,-20 L132,14 M144,-20 L142,14"/>
    <path fill="none" stroke="#1a1d1f" stroke-width="3" stroke-linecap="round" d="M200,16 C186,24 170,26 156,22"/>
    <path ${sty(P, d)} d="M96,34 L60,84 L46,38 Z"/>${eye}`;
  };
  C.mantis = (P, col, t, o) => {
    const S = o.strikes || [], ph = o.phase || 0;
    let k = 0; for (const s of S) { const dt = t - s; if (dt >= 0 && dt < .7) k = Math.max(k, dt < .05 ? dt / .05 : dt < .3 ? 1 : 1 - (dt - .3) / .4); }
    const ang = 75 - 85 * k, cang = -165 + 165 * k;
    const g = o.mode ? col[0] : '#2fa37a', g2 = o.mode ? col[1] : '#7fd6a8', or = o.mode ? col[2] : '#f5a623', rd = o.mode ? col[2] : '#e5383b';
    let seg = ''; for (let i = 0; i < 6; i++) { const x = -150 + i * 36, w = Math.sin(t * 2 + i + ph) * 2;
      seg += `<path ${sty(P, i % 2 ? g : g2)} d="M${x},${-34 + w} C${x + 18},${-44 + w} ${x + 36},${-44 + w} ${x + 40},${-34 + w} L${x + 40},26 L${x},26 Z"/>`;
      seg += `<path fill="none" stroke="${or}" stroke-width="4" stroke-linecap="round" d="M${x + 14},28 L${x + 8 + Math.sin(t * 6 + i) * 4},56"/>`; }
    const fan = Math.sin(t * 2.4 + ph) * 6;
    const eye = (x, y) => `<path fill="none" stroke="${g}" stroke-width="7" stroke-linecap="round" d="M150,-30 L${x},${y + 12}"/><ellipse cx="${x}" cy="${y}" rx="15" ry="19" ${sty(P, o.threat ? '#ff3a2a' : '#b06cff')}/><rect x="${x - 15}" y="${y - 3}" width="30" height="6" fill="${o.threat ? '#ffd0c0' : '#f2e35b'}" opacity=".9"/>`;
    return `<g transform="rotate(${fan} -150 0)"><path ${sty(P, or)} d="M-150,-20 L-214,-48 L-206,0 L-214,40 L-150,20 Z"/><path ${sty(P, '#3b7dd8')} d="M-160,-10 L-200,-14 L-200,12 L-160,10 Z"/></g>
    ${seg}
    <path ${sty(P, g)} d="M64,-36 C130,-46 170,-30 182,-6 C186,14 170,26 140,28 L64,28 Z"/>
    <path fill="none" stroke="${or}" stroke-width="4" stroke-linecap="round" d="M176,-14 C220,-70 250,-80 270,-70 M170,-18 C200,-90 214,-110 236,-118"/>
    <path ${sty(P, '#3b7dd8')} d="M178,-10 L214,-30 L222,-18 L184,0 Z"/>
    ${eye(166, -64)}${eye(186, -56)}
    <g transform="translate(150 22) rotate(${ang})"><rect x="-6" y="-13" width="78" height="26" rx="12" ${sty(P, rd)}/>
      <g transform="translate(70 0) rotate(${cang})"><rect x="-4" y="-11" width="64" height="22" rx="10" ${sty(P, or)}/><circle cx="8" cy="0" r="17" ${sty(P, '#ffd27a')}/></g></g>
    ${k > .3 ? `<path fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="${k * .5}" d="M190,110 C250,100 286,70 296,30"/><circle cx="290" cy="10" r="${26 + 26 * k}" fill="#fff6c0" opacity="${(k - .3) * .9}"/>` : ''}`;
  };
