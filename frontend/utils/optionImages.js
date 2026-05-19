// Map tên option trong proposal → ảnh tương ứng

export const OPTION_IMAGES = {
  // ========== PLAYERS ==========
  "cubarsi": "/images/players/02-cubarsi-1209095013.jpg",
  "pau cubarsi": "/images/players/02-cubarsi-1209095013.jpg",
  "balde": "/images/players/03-balde-1209095818.jpg",
  "alejandro balde": "/images/players/03-balde-1209095818.jpg",
  "araujo": "/images/players/04-araujo-1209095013.jpg",
  "ronald araujo": "/images/players/04-araujo-1209095013.jpg",
  "gavi": "/images/players/06-gavi-1209095014.jpg",
  "ferran torres": "/images/players/07-ferran_torres-1209095014.jpg",
  "ferran": "/images/players/07-ferran_torres-1209095014.jpg",
  "pedri": "/images/players/08-pedri-1209095014.jpg",
  "lewandowski": "/images/players/09-lewandowski-1209095014.jpg",
  "robert lewandowski": "/images/players/09-lewandowski-1209095014.jpg",
  "lamine": "/images/players/10-lamine-1209095015.jpg",
  "lamine yamal": "/images/players/10-lamine-1209095015.jpg",
  "yamal": "/images/players/10-lamine-1209095015.jpg",
  "raphinha": "/images/players/11-raphinha-1209095015.jpg",
  "rashford": "/images/players/14-rashford-1209095015.jpg",
  "christensen": "/images/players/15-christensen-1209095016.jpg",
  "fermin": "/images/players/16-fermin-1209095016.jpg",
  "fermin lopez": "/images/players/16-fermin-1209095016.jpg",
  "casado": "/images/players/17-casado-1209095016.jpg",
  "martin": "/images/players/18-martin-1209095016.jpg",
  "olmo": "/images/players/20-olmo-1209095017.jpg",
  "de jong": "/images/players/21-de_jong-1209095017.jpg",
  "frenkie de jong": "/images/players/21-de_jong-1209095017.jpg",
  "bernal": "/images/players/22-bernal-1209095017.jpg",
  "kounde": "/images/players/23-kounde-1209095017.jpg",
  "jules kounde": "/images/players/23-kounde-1209095017.jpg",
  "eric garcia": "/images/players/24-eric_garcia-1209095017.jpg",
  "szczesny": "/images/players/25-szczesny-1209094824.jpg",
  "bardghji": "/images/players/28-bardghji-120909518.jpg",
  "joan garcia": "/images/players/joan_garcia-1209094825.jpg",

  // ========== JERSEYS ==========
  "home royal blue": "/images/jerseys/Ao-Nike-FC-Barcelona-2023_24-Stadium-Home-Jersey-Deep-Royal-Blue-DX2687-456.jpg",
  "away white": "/images/jerseys/Ao-Nike-FC-Barcelona-Away-Jersey-23_24-White-DX2686-101.jpg",
  "midnight black": "/images/jerseys/Ao-Nike-F.C.-Barcelona-2024_25-Stadium-Away-Black-FN8792-011.jpg",
  "third kit": "/images/jerseys/Ao-Nike-FC-Barcelona-2024_25-Stadium-Third-Mens-Nike-Dri-Fit-Soccer-Replica-Jersey-FQ2022-702.jpg",

  // ========== SHOES (giày Nike — .avif format) ==========
  "phantom 6 low pro": "/images/shoes/PHANTOM+6+LOW+PRO+FG+EH.avif",
  "phantom 6": "/images/shoes/PHANTOM+6+LOW+PRO+FG+EH.avif",
  "phantom": "/images/shoes/PHANTOM+6+LOW+PRO+FG+EH.avif",

  "tiempo maestro elite": "/images/shoes/TIEMPO+MAESTRO+ELITE+FG+LV8.avif",
  "tiempo maestro": "/images/shoes/TIEMPO+MAESTRO+ELITE+FG+LV8.avif",
  "tiempo maestro se": "/images/shoes/TIEMPO+MAESTRO+ELITE+FG+SE.avif",

  "tiempo reactgato": "/images/shoes/TIEMPO+REACTGATO+IC+LE.avif",
  "reactgato": "/images/shoes/TIEMPO+REACTGATO+IC+LE.avif",

  "mercurial superfly 10": "/images/shoes/ZM+SUPERFLY+10+ELITE+FG+LV8.avif",
  "superfly 10": "/images/shoes/ZM+SUPERFLY+10+ELITE+FG+LV8.avif",
  "superfly": "/images/shoes/ZM+SUPERFLY+10+ELITE+FG+LV8.avif",

  "mercurial vapor 16 elite": "/images/shoes/ZM+VAPOR+16+ELITE+FG+LV8.avif",
  "vapor 16 elite": "/images/shoes/ZM+VAPOR+16+ELITE+FG+LV8.avif",
  "vapor 16": "/images/shoes/ZM+VAPOR+16+ELITE+FG+LV8.avif",
  "mercurial": "/images/shoes/ZM+VAPOR+16+ELITE+FG+LV8.avif",

  "mercurial vapor 16 pro": "/images/shoes/ZM+VAPOR+16+PRO+FG.avif",
  "vapor 16 pro": "/images/shoes/ZM+VAPOR+16+PRO+FG.avif",

  "vapor 16 academy": "/images/shoes/ZOOM+VAPOR+16+ACADEMY+TF+VJR.avif",
  "zoom vapor academy": "/images/shoes/ZOOM+VAPOR+16+ACADEMY+TF+VJR.avif",

  "tiempo legend 10": "/images/shoes/LEGEND+10+ACADEMY+FG_MG+NU2.avif",
  "legend 10": "/images/shoes/LEGEND+10+ACADEMY+FG_MG+NU2.avif",
  "tiempo legend": "/images/shoes/LEGEND+10+ACADEMY+FG_MG+NU2.avif",
};

export function getOptionImage(name) {
  if (!name) return null;
  const key = name.toLowerCase().trim();
  return OPTION_IMAGES[key] || null;
}
