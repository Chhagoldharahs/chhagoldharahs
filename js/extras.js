(function () {
  const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
  function toBn(num) {
    return String(num).replace(/[0-9]/g, (d) => bnDigits[+d]);
  }

  const bnWeekday = ['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
  const bnGregMonth = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  const bnMonth = ['বৈশাখ','জ্যৈষ্ঠ','আষাঢ়','শ্রাবণ','ভাদ্র','আশ্বিন','কার্তিক','অগ্রহায়ণ','পৌষ','মাঘ','ফাল্গুন','চৈত্র'];
  const hijriMonth = ['মহররম','সফর','রবিউল আউয়াল','রবিউল আখির','জমাদিউল আউয়াল','জমাদিউল আখির','রজব','শাবান','রমজান','শাওয়াল','জিলকদ','জিলহজ'];
  const hijriWeekday = ['ইয়াওমুল আহাদ','ইয়াওমুল ইছনাইন','ইয়াওমুল ছালাছা','ইয়াওমুল আরবিআ','ইয়াওমুল খামিস','ইয়াওমুল জুমুআহ','ইয়াওমুল সাবত'];

  function getDhakaNow() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short'
    }).formatToParts(new Date());
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    return { y: +map.year, m: +map.month, d: +map.day, weekdayStr: map.weekday };
  }

  function isLeapGregorian(y) {
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }

  function gregorianToJDN(y, m, d) {
    const a = Math.floor((14 - m) / 12);
    const y2 = y + 4800 - a;
    const m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }

  const HIJRI_ADJUST = 1;
  function jdnToIslamic(jdnRaw) {
    const jdn = jdnRaw + HIJRI_ADJUST;
    let l = jdn - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    const m = Math.floor((24 * l) / 709);
    const d = l - Math.floor((709 * m) / 24);
    const y = 30 * n + j - 30;
    return { year: y, month: m, day: d };
  }

  function gregorianToBangla(y, m, d) {

    const newYearGregYear = (m > 4 || (m === 4 && d >= 14)) ? y : y - 1;
    const banglaYear = (m > 4 || (m === 4 && d >= 14)) ? y - 593 : y - 594;

    const newYearJDN = gregorianToJDN(newYearGregYear, 4, 14);
    const targetJDN = gregorianToJDN(y, m, d);
    let days = targetJDN - newYearJDN;

    const febYear = newYearGregYear + 1;
    const falgunDays = isLeapGregorian(febYear) ? 31 : 30;
    const monthLengths = [31, 31, 31, 31, 31, 30, 30, 30, 30, 30, falgunDays, 30];

    let monthIdx = 0;
    let remaining = days;
    for (let i = 0; i < monthLengths.length; i++) {
      if (remaining < monthLengths[i]) { monthIdx = i; break; }
      remaining -= monthLengths[i];
      monthIdx = i + 1;
    }
    if (monthIdx > 11) monthIdx = 11;
    const dayOfMonth = remaining + 1;
    return { year: banglaYear, month: monthIdx, day: dayOfMonth };
  }

  const DT_BURST = 'M19 0L62 0M13.4 13.4L43.7 43.7M0 19L0 62M-13.4 13.4L-43.7 43.7M-19 0L-62 0M-13.4 -13.4L-43.7 -43.7M0 -19L0 -62M13.4 -13.4L43.7 -43.7';
  function dtLantern(x, y, c, g, delay) {
    return `<g class="dt-fl" style="animation-delay:${delay}s"><line x1="${x}" y1="${y - 40}" x2="${x}" y2="${y}" stroke="#c9b26b" stroke-width="2"/><rect x="${x - 17}" y="${y}" width="34" height="48" rx="9" fill="${c}"/><ellipse cx="${x}" cy="${y + 24}" rx="8" ry="15" fill="${g}"/></g>`;
  }
  function dtPetals(colors) {
    const cols = colors || ['#e63946', '#f4a300', '#ff8fa3'];
    let o = '';
    for (let i = 0; i < 12; i++) {
      o += `<ellipse class="dt-pt" cx="${60 + i * 97}" cy="0" rx="10" ry="6" fill="${cols[i % 3]}" style="animation-delay:${(i * 0.55).toFixed(2)}s"/>`;
    }
    return o;
  }
  function dtStars(list) {
    return list.map((s, i) => `<circle class="dt-tw" cx="${s[0]}" cy="${s[1]}" r="${s[2]}" fill="#fff" style="animation-delay:${(i * 0.37).toFixed(2)}s"/>`).join('');
  }

  const DT_OPEN = '<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
  function dtSky(id, c1, c2) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="1200" height="400" fill="url(#${id})"/>`;
  }
  function dtCrescent(id, cx, cy, r, fill) {
    return `<defs><mask id="${id}"><rect x="${cx - r - 4}" y="${cy - r - 4}" width="${2 * r + 8}" height="${2 * r + 8}" fill="#fff"/><circle cx="${cx + r * .42}" cy="${cy - r * .18}" r="${r * .84}" fill="#000"/></mask></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" mask="url(#${id})"/>`;
  }
  function dtMosque(fill, glow) {
    const win = (x, y, i) => `<path class="dt-tw" d="M${x - 6} ${y + 22}V${y + 8}A6 8 0 0 1 ${x + 6} ${y + 8}V${y + 22}Z" fill="${glow}" style="animation-delay:${(i * 0.41).toFixed(2)}s"/>`;
    return `<g fill="${fill}"><rect x="0" y="322" width="1200" height="78"/><rect x="500" y="215" width="200" height="110"/><path d="M508 218A92 104 0 0 1 692 218Z"/><rect x="598" y="98" width="4" height="26"/><circle cx="600" cy="94" r="6"/><path d="M420 262A40 44 0 0 1 500 262V322H420Z"/><path d="M700 262A40 44 0 0 1 780 262V322H700Z"/><rect x="366" y="140" width="30" height="185"/><path d="M361 140L381 96L401 140Z"/><rect x="360" y="176" width="42" height="8"/><rect x="804" y="140" width="30" height="185"/><path d="M799 140L819 96L839 140Z"/><rect x="798" y="176" width="42" height="8"/></g>` +
      win(566, 262, 0) + win(600, 262, 1) + win(634, 262, 2) + win(460, 288, 3) + win(740, 288, 4) + win(381, 208, 5) + win(819, 208, 6);
  }
  function dtLights(y0, amp, phase) {
    const cols = ['#ffd34d', '#ff8fa3', '#7fe3ff', '#b6f28c'];
    const pts = [];
    let dots = '';
    for (let i = 0; i <= 24; i++) {
      const x = i * 50, y = Math.round(y0 + amp * Math.sin(i * .9 + phase));
      pts.push(x + ',' + y);
      dots += `<circle class="dt-tw" cx="${x}" cy="${y + 8}" r="6" fill="${cols[i % 4]}" style="animation-delay:${((i * 0.23) % 1.6).toFixed(2)}s"/>`;
    }
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="#4a5b80" stroke-width="2"/>` + dots;
  }
  function dtCandle(x, h) {
    const top = 250 - h;
    return `<g><circle class="dt-tw" cx="${x}" cy="${top - 14}" r="26" fill="#ffb347" opacity=".22"/><rect x="${x - 11}" y="${top}" width="22" height="${h}" rx="3" fill="#efe6d0"/><ellipse class="dt-fk" cx="${x}" cy="${top - 13}" rx="6" ry="13" fill="#ffd34d"/><ellipse cx="${x}" cy="${top - 9}" rx="3" ry="7" fill="#fff6c8"/></g>`;
  }
  function dtFlag(x, y, dir) {

    const w = 120, h = 74, fx = dir === 'l' ? x - w : x, cx = dir === 'l' ? x - w * .45 : x + w * .45;
    return `<rect x="${x - 3}" y="${y}" width="6" height="250" fill="#d8d8d8"/><g class="${dir === 'l' ? 'dt-wl' : 'dt-wr'}"><rect x="${fx}" y="${y + 4}" width="${w}" height="${h}" fill="#006a4e"/><circle cx="${cx}" cy="${y + 4 + h / 2}" r="${h * .3}" fill="#f42a41"/></g>`;
  }
  function dtMonument() {

    let o = '<g fill="#f4f1e8"><path d="M600 44L586 262H614Z"/>';
    [[46, 96, 64], [92, 138, 60], [138, 178, 56]].forEach(([dx, apex, bw]) => {
      [-1, 1].forEach((sg) => {
        const bx = 600 + sg * dx;
        o += `<path d="M${bx - bw / 2} 262L${600 + sg * (dx - 24)} ${apex}L${bx + bw / 2} 262Z"/>`;
      });
    });
    return o + '</g><rect x="420" y="258" width="360" height="16" fill="#d8d4c8"/><rect x="390" y="272" width="420" height="10" fill="#b9b5a9"/>';
  }
  function dtStar8(cx, cy, r, fill) {
    return `<path d="M${cx} ${cy - r}L${cx + r * .16} ${cy - r * .16}L${cx + r * 1.4} ${cy}L${cx + r * .16} ${cy + r * .16}L${cx} ${cy + r}L${cx - r * .16} ${cy + r * .16}L${cx - r * 1.4} ${cy}L${cx - r * .16} ${cy - r * .16}Z" fill="${fill}"/>`;
  }
  const DT_SVG = {
    victory: () => `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><path id="dtb" d="${DT_BURST}" fill="none" stroke-linecap="round" stroke-width="6"/></defs><rect width="1200" height="400" fill="#0a2a1a"/>${dtStars([[120,60,3],[240,30,2],[1000,40,3],[1120,110,2],[660,30,2]])}<g transform="translate(720 110)"><use href="#dtb" class="dt-fw" stroke="#ffd34d"/></g><g transform="translate(880 190)"><use href="#dtb" class="dt-fw" stroke="#ff5a5f" style="animation-delay:.9s"/></g><g transform="translate(590 80)"><use href="#dtb" class="dt-fw" stroke="#ffffff" style="animation-delay:1.6s"/></g><g transform="translate(1040 90)"><use href="#dtb" class="dt-fw" stroke="#ffd34d" style="animation-delay:.4s"/></g><g transform="translate(150 150)"><use href="#dtb" class="dt-fw" stroke="#ff5a5f" style="animation-delay:1.2s"/></g><rect x="290" y="30" width="8" height="270" fill="#c9c9c9"/><g class="dt-wv"><rect x="298" y="36" width="200" height="120" fill="#006a4e"/><circle cx="388" cy="96" r="36" fill="#f42a41"/></g><rect x="0" y="330" width="1200" height="70" fill="#06180f"/></svg>`,
    eid: () => `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1200" height="400" fill="#10214b"/>${dtStars([[100,50,3],[230,120,2],[560,40,2],[700,150,2],[1020,60,3],[1130,170,2],[400,30,2]])}<circle cx="830" cy="120" r="70" fill="#f5d76e"/><circle cx="852" cy="104" r="60" fill="#10214b"/>${dtLantern(350,60,'#f08a24','#ffd98a',0)}${dtLantern(480,110,'#e8546b','#ffc2cc',1)}${dtLantern(620,50,'#3fbf8f','#b9f0d9',2)}${dtLantern(120,90,'#f08a24','#ffd98a',1.5)}${dtLantern(1080,130,'#e8546b','#ffc2cc',.5)}<path d="M0 400V330H120Q160 250 200 330H250V290H260V330H300V400Z" fill="#0a1533"/><path d="M900 400V340H960Q1050 240 1140 340H1200V400Z" fill="#0a1533"/><rect x="1150" y="250" width="10" height="100" fill="#0a1533"/></svg>`,
    ekushey: () => `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1200" height="400" fill="#23262d"/><circle cx="600" cy="150" r="105" fill="#d62839"/><rect x="582" y="30" width="36" height="210" fill="#f2efe8"/><rect x="524" y="64" width="28" height="176" fill="#f2efe8"/><rect x="648" y="64" width="28" height="176" fill="#f2efe8"/><rect x="474" y="104" width="24" height="136" fill="#f2efe8"/><rect x="702" y="104" width="24" height="136" fill="#f2efe8"/><rect x="440" y="240" width="320" height="28" fill="#d9d5cc"/><rect x="400" y="262" width="400" height="12" fill="#bdb9b0"/>${dtPetals()}</svg>`,
    boishakh: () => `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><g id="dtal" fill="none" stroke="#d7263d" stroke-width="2"><circle r="7" fill="#d7263d"/><circle r="13"/>${[0,45,90,135,180,225,270,315].map(a => `<ellipse cy="-25" rx="7" ry="13" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r="46" stroke-dasharray="2 6" stroke-linecap="round" stroke-width="3"/></g></defs><rect width="1200" height="400" fill="#fff3dc"/><line x1="20" y1="24" x2="1180" y2="24" stroke="#d7263d" stroke-width="7" stroke-dasharray="1 14" stroke-linecap="round"/><line x1="20" y1="376" x2="1180" y2="376" stroke="#d7263d" stroke-width="7" stroke-dasharray="1 14" stroke-linecap="round"/><g transform="translate(600 130) scale(1.9)"><g class="dt-rt"><use href="#dtal"/></g></g><g transform="translate(330 130) scale(1.2)"><use href="#dtal"/></g><g transform="translate(870 130) scale(1.2)"><use href="#dtal"/></g><g transform="translate(110 130) scale(.9)"><use href="#dtal"/></g><g transform="translate(1090 130) scale(.9)"><use href="#dtal"/></g></svg>`,
    independence: () => `${DT_OPEN}${dtSky('dtg2', '#03402f', '#0b8a63')}<circle cx="600" cy="165" r="98" fill="#f42a41"/>${dtMonument()}${dtFlag(420, 40, 'l')}${dtFlag(780, 40, 'r')}${dtPetals(['#f42a41', '#ffffff', '#7fe0b8'])}</svg>`,
    nazrul: () => `${DT_OPEN}${dtSky('dtg3', '#2a1252', '#e0577a')}<circle cx="600" cy="205" r="128" fill="#ffd27a" opacity=".9"/>${dtStars([[330,50,2],[470,90,2],[760,40,3],[880,110,2],[560,30,2]])}<g transform="translate(0 -46)"><path d="M280 262Q440 232 600 262Q760 232 920 262V330H280Z" fill="#f6ecd6"/><path d="M600 262V330" stroke="#c9b48a" stroke-width="3"/></g><g transform="translate(120 22) scale(.8)"><g class="dt-fk"><path d="M600 52C640 108 680 128 664 176C652 210 626 224 600 224C570 224 544 208 540 176C536 140 572 126 586 92C591 80 596 66 600 52Z" fill="#ff6a1a"/><path d="M600 112C620 142 640 154 632 182C626 200 614 208 600 208C584 208 570 198 568 182C566 160 588 150 594 130C596 124 598 118 600 112Z" fill="#ffd23f"/></g></g><g transform="translate(400 140) rotate(-38)"><path d="M0 0C60 -8 150 -14 210 0C150 14 60 8 0 0Z" fill="#f6ecd6"/><path d="M0 0L-26 6" stroke="#f6ecd6" stroke-width="3" stroke-linecap="round"/></g></svg>`,
    intellectuals: () => `${DT_OPEN}${dtSky('dtg4', '#101218', '#262a34')}<circle cx="600" cy="150" r="104" fill="#a51d2d" opacity=".92"/>${dtCandle(330, 62)}${dtCandle(400, 80)}${dtCandle(470, 96)}${dtCandle(540, 108)}${dtCandle(600, 120)}${dtCandle(660, 108)}${dtCandle(730, 96)}${dtCandle(800, 80)}${dtCandle(870, 62)}<rect x="0" y="250" width="1200" height="150" fill="#0a0b0f"/></svg>`,
    'hijri-new-year': () => `${DT_OPEN}${dtSky('dtg5', '#04241a', '#0f5a42')}${dtStars([[330,50,3],[450,90,2],[720,40,3],[860,170,2],[1000,60,2],[540,30,2],[160,120,3],[1100,140,2]])}${dtCrescent('dtc1', 835, 105, 54, '#f5d76e')}<circle class="dt-tw" cx="770" cy="66" r="5" fill="#f5d76e"/>${dtMosque('#02120c', '#f5d76e')}</svg>`,
    ashura: () => `${DT_OPEN}${dtSky('dtg6', '#070b16', '#1f2c47')}${dtStars([[330,60,2],[470,40,3],[720,70,2],[880,50,3],[560,110,2],[1000,120,2]])}${dtCrescent('dtc2', 470, 110, 44, '#dfe6f2')}${dtMosque('#04070e', '#9fb4d8')}</svg>`,
    miladunnabi: () => `${DT_OPEN}${dtSky('dtg7', '#0a5a33', '#2aa564')}<circle cx="600" cy="235" r="150" fill="#fff" opacity=".12"/>${dtStars([[330,50,2],[470,80,2],[760,40,3],[880,120,2]])}${dtCrescent('dtc3', 600, 62, 34, '#f5d76e')}${dtPetals(['#ffffff', '#ffd6e0', '#b7f0c9'])}${dtMosque('#063d22', '#ffe9a8')}</svg>`,
    meraj: () => `${DT_OPEN}${dtSky('dtg8', '#080826', '#2a1a6e')}<defs><linearGradient id="dtbm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff5c2" stop-opacity=".75"/><stop offset="1" stop-color="#fff5c2" stop-opacity="0"/></linearGradient></defs><path class="dt-tw" d="M584 100L500 -10H700L616 100Z" fill="url(#dtbm)"/>${dtStars([[330,40,2],[430,90,3],[780,60,2],[880,30,3],[960,120,2],[520,20,2],[700,20,2],[310,150,2]])}${dtCrescent('dtc4', 870, 96, 44, '#f5d76e')}${dtMosque('#040414', '#ffe08a')}</svg>`,
    barat: () => `${DT_OPEN}${dtSky('dtg9', '#050d24', '#12305a')}${dtLights(44, 16, 0)}${dtLights(98, 14, 1.6)}${dtCrescent('dtc5', 452, 168, 32, '#f5d76e')}${dtMosque('#030818', '#ffd27a')}</svg>`,
    ramadan: () => `${DT_OPEN}${dtSky('dtg10', '#150c3a', '#3a2378')}${dtStars([[330,40,2],[430,140,2],[640,30,3],[900,50,2],[960,150,2]])}${dtCrescent('dtc6', 500, 108, 64, '#f5d76e')}<circle class="dt-tw" cx="578" cy="86" r="7" fill="#f5d76e"/>${dtLantern(335, 60, '#f08a24', '#ffd98a', 0)}${dtLantern(700, 50, '#e8546b', '#ffc2cc', 1)}${dtLantern(780, 42, '#3fbf8f', '#b9f0d9', 2)}${dtLantern(870, 92, '#ffd34d', '#fff2b0', .6)}${dtMosque('#0a0620', '#ffd98a')}</svg>`,
    qadr: () => `${DT_OPEN}${dtSky('dtg11', '#02030d', '#101a4a')}<defs><radialGradient id="dtgl"><stop offset="0" stop-color="#fff8d6" stop-opacity=".85"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></radialGradient></defs>${dtStars([[330,60,2],[430,120,3],[780,50,2],[880,110,3],[960,40,2],[520,150,2],[700,140,2],[310,170,2]])}<g class="dt-tw"><circle cx="600" cy="52" r="86" fill="url(#dtgl)"/>${dtStar8(600, 52, 40, '#fff8d6')}</g>${dtCrescent('dtc7', 880, 190, 32, '#f5d76e')}${dtMosque('#02030c', '#ffe08a')}</svg>`,
    arafah: () => `${DT_OPEN}<defs><linearGradient id="dtg12" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3a7a"/><stop offset=".55" stop-color="#ff9d5c"/><stop offset="1" stop-color="#ffd98a"/></linearGradient></defs><rect width="1200" height="400" fill="url(#dtg12)"/><g class="dt-rt" fill="#fff" opacity=".2">${Array.from({ length: 18 }, (_, i) => `<path d="M600 268L586 -220H614Z" transform="rotate(${i * 20} 600 268)"/>`).join('')}</g><circle cx="600" cy="268" r="118" fill="#fff1b8"/><path d="M0 300Q200 236 420 292T800 272T1200 288V400H0Z" fill="#c98c4d"/><path d="M0 342Q300 292 600 332T1200 322V400H0Z" fill="#a56a34"/><path d="M0 380Q320 350 640 372T1200 366V400H0Z" fill="#7a4a22"/></svg>`
  };

  const HIJRI_OFFSET_DAYS = 1;
  function hijriForTheme(y, m, d) {
    try {
      const dt = new Date(Date.UTC(y, m - 1, d, 12));
      dt.setUTCDate(dt.getUTCDate() - HIJRI_OFFSET_DAYS);
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).formatToParts(dt);
      const get = (t) => Number(parts.find((p) => p.type === t).value);
      const month = get('month'), day = get('day');
      if (month >= 1 && month <= 12 && day >= 1 && day <= 30) return { month, day };
    } catch (e) {  }
    return jdnToIslamic(gregorianToJDN(y, m, d) - HIJRI_OFFSET_DAYS - HIJRI_ADJUST);
  }

  const DT_FIXED = { '02-21': 'ekushey', '03-26': 'independence', '04-14': 'boishakh', '05-25': 'nazrul', '12-14': 'intellectuals', '12-16': 'victory' };
  const DT_LUNAR = [
    [1, 1, 'hijri-new-year'], [1, 10, 'ashura'], [3, 12, 'miladunnabi'], [7, 27, 'meraj'], [8, 15, 'barat'],
    [9, 1, 'ramadan'], [9, 27, 'qadr'], [10, 1, 'eid-fitr'], [12, 9, 'arafah'], [12, 10, 'eid-adha']
  ];

  function detectDayTheme() {
    const now = getDhakaNow();
    const md = String(now.m).padStart(2, '0') + '-' + String(now.d).padStart(2, '0');
    const forced = new URLSearchParams(location.search).get('daytheme');
    const sub = 'ছাগলধরা উচ্চ বিদ্যালয়ের পক্ষ থেকে ';
    const subEn = 'Chhagoldhara High School ';
    const all = {
      'victory': { scene: 'victory', title: 'মহান বিজয় দিবস', en: 'Great Victory Day', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'wishes you a happy Victory Day' },
      'ekushey': { scene: 'ekushey', title: 'শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস', en: 'Language Martyrs\' Day', sub: sub + 'বিনম্র শ্রদ্ধাঞ্জলি', subEn: subEn + 'pays humble tribute' },
      'independence': { scene: 'independence', title: 'স্বাধীনতা ও জাতীয় দিবস', en: 'Independence Day', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'wishes you a happy Independence Day' },
      'boishakh': { scene: 'boishakh', light: true, title: 'শুভ নববর্ষ ' + toBn(now.y - 593), en: 'Happy Pohela Boishakh', sub: sub + 'পহেলা বৈশাখের শুভেচ্ছা', subEn: subEn + 'wishes you a happy new year' },
      'nazrul': { scene: 'nazrul', title: 'নজরুল জয়ন্তী', en: 'Nazrul Jayanti', sub: sub + 'জন্মবার্ষিকীর শুভেচ্ছা', subEn: subEn + 'greets you on the birth anniversary of the National Poet' },
      'intellectuals': { scene: 'intellectuals', title: 'শহীদ বুদ্ধিজীবী দিবস', en: 'Martyred Intellectuals Day', sub: sub + 'বিনম্র শ্রদ্ধাঞ্জলি', subEn: subEn + 'pays humble tribute' },
      'hijri-new-year': { scene: 'hijri-new-year', title: 'হিজরি নববর্ষ', en: 'Islamic New Year', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'wishes you a happy Islamic New Year' },
      'ashura': { scene: 'ashura', title: 'পবিত্র আশুরা', en: 'Holy Ashura', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'extends greetings on Ashura' },
      'miladunnabi': { scene: 'miladunnabi', title: 'ঈদে মিলাদুন্নবী', en: 'Eid-e-Miladunnabi', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'extends greetings on Eid-e-Miladunnabi' },
      'meraj': { scene: 'meraj', title: 'শব-ই-মিরাজ', en: 'Shab-e-Meraj', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'extends greetings on Shab-e-Meraj' },
      'barat': { scene: 'barat', title: 'শব-ই-বরাত', en: 'Shab-e-Barat', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'extends greetings on Shab-e-Barat' },
      'ramadan': { scene: 'ramadan', title: 'পবিত্র রমজান', en: 'Holy Ramadan', sub: sub + 'রমজান মুবারক', subEn: subEn + 'wishes you Ramadan Mubarak' },
      'qadr': { scene: 'qadr', title: 'শব-ই-কদর', en: 'Shab-e-Qadr', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'extends greetings on Shab-e-Qadr' },
      'eid-fitr': { scene: 'eid', title: 'ঈদ মোবারক', en: 'Eid Mubarak', sub: sub + 'ঈদুল ফিতরের শুভেচ্ছা', subEn: subEn + 'wishes you a happy Eid-ul-Fitr' },
      'arafah': { scene: 'arafah', title: 'আরাফাত দিবস', en: 'Day of Arafah', sub: sub + 'শুভেচ্ছা', subEn: subEn + 'extends greetings on the Day of Arafah' },
      'eid-adha': { scene: 'eid', title: 'ঈদ মোবারক', en: 'Eid Mubarak', sub: sub + 'ঈদুল আযহার শুভেচ্ছা', subEn: subEn + 'wishes you a happy Eid-ul-Adha' }
    };
    Object.keys(all).forEach((k) => { all[k].key = k; });
    if (forced && all[forced]) return all[forced];
    if (DT_FIXED[md]) return all[DT_FIXED[md]];
    const h = hijriForTheme(now.y, now.m, now.d);
    const hit = DT_LUNAR.find((x) => x[0] === h.month && x[1] === h.day);
    return hit ? all[hit[2]] : null;
  }

  let dtOverlay = null;
  let dtTimer = null;
  let dtVisible = true;
  let dtIO = null;
  function applyDayTheme() {
    const box = document.getElementById('bannerSlideshow');
    if (!box) return;
    const t = detectDayTheme();
    if (dtOverlay) { dtOverlay.remove(); dtOverlay = null; }
    if (t) {
      const el = document.createElement('div');
      el.className = 'day-theme-overlay' + (t.light ? ' dt-light' : '');
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', t.title);
      el.innerHTML = DT_SVG[t.scene]() +
        `<div class="dt-text"><div class="dt-title" data-en="${t.en}">${t.title}</div><div class="dt-sub" data-en="${t.subEn}">${t.sub}</div></div>`;
      box.appendChild(el);
      dtOverlay = el;
      el.classList.toggle('dt-paused', !dtVisible);
      if (!dtIO && 'IntersectionObserver' in window) {
        dtIO = new IntersectionObserver((es) => {
          dtVisible = es[es.length - 1].isIntersecting;
          if (dtOverlay) dtOverlay.classList.toggle('dt-paused', !dtVisible);
        });
        dtIO.observe(box);
      }
    }

    if (dtTimer) clearTimeout(dtTimer);
    const msIntoDay = (Date.now() + 6 * 3600 * 1000) % 86400000;
    dtTimer = setTimeout(applyDayTheme, 86400000 - msIntoDay + 1000);
  }

  (function () {
    const box = document.getElementById('bannerSlideshow');
    if (!box) return;
    new MutationObserver(() => {
      if (dtOverlay && dtOverlay.parentNode !== box) box.appendChild(dtOverlay);
    }).observe(box, { childList: true });
  })();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) applyDayTheme(); });
  applyDayTheme();

  let widgetLangEn = false;

  function renderDateWidget() {
    const now = getDhakaNow();
    const jdn = gregorianToJDN(now.y, now.m, now.d);
    const jsDate = new Date(Date.UTC(now.y, now.m - 1, now.d));
    const weekdayIdx = jsDate.getUTCDay();

    const hijri = jdnToIslamic(jdn);
    const bangla = gregorianToBangla(now.y, now.m, now.d);

    const hijriEl = document.getElementById('hdwHijri');
    const banglaEl = document.getElementById('hdwBangla');
    const gregEl = document.getElementById('hdwGregorian');
    const isEnglish = widgetLangEn;

    if (hijriEl) {
      hijriEl.textContent = isEnglish
        ? `${hijri.day} ${['Muharram','Safar',"Rabi' al-Awwal","Rabi' al-Thani","Jumada al-Awwal","Jumada al-Thani","Rajab","Sha'ban","Ramadan","Shawwal","Dhu al-Qi'dah","Dhu al-Hijjah"][hijri.month - 1]} ${hijri.year} AH`
        : `${toBn(hijri.day)} ${hijriMonth[hijri.month - 1]} ${toBn(hijri.year)} হি.`;
    }
    if (banglaEl) {
      banglaEl.textContent = isEnglish
        ? `${hijriWeekday[weekdayIdx]}, ${bangla.day} ${bnMonth[bangla.month]} ${bangla.year} BS`
        : `${hijriWeekday[weekdayIdx]}, ${toBn(bangla.day)} ${bnMonth[bangla.month]} ${toBn(bangla.year)}`;
    }
    if (gregEl) {
      gregEl.textContent = isEnglish
        ? `${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][weekdayIdx]} ${now.d} ${['January','February','March','April','May','June','July','August','September','October','November','December'][now.m - 1]}, ${now.y}`
        : `${bnWeekday[weekdayIdx]} ${toBn(now.d)} ${bnGregMonth[now.m - 1]}, ${toBn(now.y)}`;
    }
  }

  renderDateWidget();

  const langBtn = document.getElementById('langToggle');
  if (langBtn) langBtn.addEventListener('click', () => {
    widgetLangEn = !widgetLangEn;
    renderDateWidget();
  });

  setInterval(renderDateWidget, 60 * 1000);
})();
