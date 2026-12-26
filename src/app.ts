import {
  House,
  Bomb,
  Route,
  Map as MapIcon,
  MapPin,
  BookOpen,
  History,
  Ellipsis,
  Users,
  Shield,
  Star,
  CloudDownload,
  Search,
  Eye,
  EyeOff,
  X,
  Hash,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  RotateCcw,
  Check,
  Cloud,
  Sun,
  Flame,
  Zap,
  Clock3,
  Maximize2,
  Share2,
  WifiOff,
  CircleCheck,
  Download,
  Swords,
  Layers,
  ArrowUpRight,
  ScanLine,
  SlidersHorizontal,
  Pin,
  CircleHelp,
  Trash2,
  Grid2x2,
  type IconNode,
} from "lucide";
import maps from "./content/maps.json";
import tools from "./content/utilities.json";
import plans from "./content/tactics.json";
type Utility = (typeof tools)[number];
type Plan = (typeof plans)[number];
type Gear = string | { type: string; name: string };
type Role = Plan["roles"][number];
const extraGear = (r: Role): Gear[] =>
  ("optionalGear" in r && r.optionalGear) || [];
const gearInfo = (entry: Gear) =>
  typeof entry === "string" ? getU(entry) : entry;
const icons: Record<string, IconNode> = {
  House,
  Bomb,
  Route,
  MapIcon,
  MapPin,
  BookOpen,
  History,
  Ellipsis,
  Users,
  Shield,
  Star,
  CloudDownload,
  Search,
  Eye,
  EyeOff,
  X,
  Hash,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  RotateCcw,
  Check,
  Cloud,
  Sun,
  Flame,
  Zap,
  Clock3,
  Maximize2,
  Share2,
  WifiOff,
  CircleCheck,
  Download,
  Swords,
  Layers,
  ArrowUpRight,
  ScanLine,
  SlidersHorizontal,
  Pin,
  CircleHelp,
  Trash2,
  Grid2x2,
};
function ic(name: string, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[
    name
  ]
    .map(
      ([tag, a]) =>
        `<${tag} ${Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ")}/>`,
    )
    .join("")}</svg>`;
}
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const app = $("#app"),
  sheet = $<HTMLDialogElement>("#sheet"),
  zoom = $<HTMLDialogElement>("#zoom");
const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
const mapOf = (id: string) =>
  maps.find((m) => m.code === id.slice(0, 3)) || maps[0];
const photo = (id: string, n: number | string) =>
  base + mapOf(id).key + n + ".webp";
const getU = (id: string): Utility => tools.find((x) => x.id === id)!;
const all = [...tools, ...plans];
const read = <T>(k: string, d: T): T => {
  try {
    return JSON.parse(localStorage.getItem("rk." + k) || "null") ?? d;
  } catch {
    return d;
  }
};
const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem("rk." + k, JSON.stringify(v));
  } catch {
    toast("浏览器未允许保存设置");
  }
};
const defaults = { map: "", count: "", side: "" };
let ctx = read("ctx", { ...defaults }),
  favs = read<string[]>("favs", []),
  recent = read<string[]>("recent", []);
let page = "",
  q = "",
  mode = "推荐",
  category = "",
  kind = "",
  from = "",
  to = "",
  exact = false,
  eco = "",
  point = "",
  localMap = "",
  advanced = false;
let timer = 0,
  cacheState = "准备离线",
  cacheOK = false;
function toast(s: string) {
  const el = $("#notice");
  el.textContent = s;
  el.className = "show";
  clearTimeout(timer);
  timer = window.setTimeout(() => (el.className = ""), 1900);
}
const nav = [
  ["home", "首页", "House"],
  ["utility", "道具库", "Bomb"],
  ["tactics", "战术本", "Route"],
  ["maps", "地图报点", "MapIcon"],
  ["spots", "点位推荐", "MapPin"],
  ["guide", "CS 知识", "BookOpen"],
  ["review", "复盘记录", "History"],
];
const title = (s: string, after = "", label = "") =>
  `<div class="heading"><h2>${s}</h2>${label ? `<small>${label}</small>` : ""}${after}</div>`;
const btn = (a: string, t: string, c = "", label = "") =>
  `<button type="button" data-a="${a}" class="${c}" ${label ? `aria-label="${label}" title="${label}"` : ""}>${t}</button>`;
const empty = (s: string) =>
  `<div class="empty">${ic("ScanLine", 27)}${s}</div>`;
const navlink = ([id, name, i]: string[], mobile = false) =>
  `<a href="#${id}" class="${page === id || (id === "more" && ["spots", "guide", "review"].includes(page)) ? "active" : ""}">${mobile ? ic(i, 22) : ""}${mobile && id === "maps" ? "报点" : name}</a>`;
function header() {
  $("#desk").innerHTML = nav.map((n) => navlink(n)).join("");
  $("#tabbar").innerHTML = [...nav.slice(0, 4), ["more", "更多", "Grid2x2"]]
    .map((n) => navlink(n, true))
    .join("");
  $("#headActions").innerHTML =
    btn(
      "cache",
      ic(cacheOK ? "CircleCheck" : "CloudDownload", 17) + cacheState,
      "cache " + (cacheOK ? "ok" : ""),
    ) +
    `<a class="bookmark ${page === "saved" ? "active" : ""}" href="#saved" aria-label="我的收藏">${ic("Star", 20)}<span>收藏</span></a>`;
}
const segment = (key: string, options: string[][], value: string) =>
  `<div class="segment">${options.map(([v, name]) => btn(key + ":" + v, name, v === value ? "selected " + v : "")).join("")}</div>`;
const counts = [
  ["", "全部"],
  ...["1", "2", "3", "4", "5"].map((n) => [n, n + " 人"]),
];
const sides = [
  ["", "全部"],
  ["T", "T"],
  ["CT", "CT"],
];
const matchMaps = maps.filter((m) => all.some((x) => x.map === m.code));
const mapOptions = [
  ["", "全部地图"],
  ...matchMaps.map((m) => [m.code, m.name]),
];
function setup() {
  return (
    title(
      "本局设置",
      btn("reset", ic("RotateCcw", 15) + "重置", "muted push"),
      "MATCH SETUP",
    ) +
    `<div class="setup">${matchMaps.map((m) => btn("map:" + m.code, `<img class="scene" src="${photo(m.code, m.cover)}" alt=""/><span class="mapnum">${m.code}</span><span class="tick">${ctx.map === m.code ? ic("Check", 16) : ""}</span><span class="mapcaption"><img src="${photo(m.code, "badge")}" alt=""><span><strong>${m.name.toUpperCase()}</strong>${m.cn}</span></span>`, "mapcard " + (ctx.map === m.code ? "picked" : ""))).join("")}
 <div class="options"><div><h4>${ic("Users", 17)}组排人数</h4>${segment("count", counts, ctx.count)}</div>
 <div><h4>${ic("Shield", 17)}阵营</h4>${segment("side", sides, ctx.side)}</div></div></div>`
  );
}
const select = (key: string, opts: string[][], value: string, label: string) =>
  `<label class="select"><select data-k="${key}" aria-label="${label}">${opts.map(([v, name]) => `<option value="${v}" ${v === value ? "selected" : ""}>${name}</option>`).join("")}</select>${ic("ChevronDown", 15)}</label>`;
const compact = () =>
  `<div class="compact">${select("map", mapOptions, ctx.map, "地图")}${select("count", [["", "全部人数"], ...counts.slice(1)], ctx.count, "人数")}${segment("side", sides, ctx.side)}</div>`;
const searchBar = () =>
  `<div class="searchrow"><label class="search">${ic("Search", 22)}<input id="search" type="search" autocomplete="off" placeholder="搜索道具、战术编号、报点…" aria-label="搜索" value="${esc(q)}"/><kbd>Ctrl K</kbd></label>${btn("quick", ic("Hash", 21) + "战术快查", "primary")}</div>`;
const types: Record<string, string[]> = {
  烟: ["Cloud", "smoke"],
  闪: ["Sun", "flash"],
  火: ["Flame", "fire"],
  雷: ["Bomb", "he"],
};
const badge = (k: string) =>
  `<span class="grenade ${types[k][1]}">${ic(types[k][0], 15)}${k}</span>`;
const star = (id: string) =>
  btn(
    "star:" + id,
    ic("Star", 18),
    "star " + (favs.includes(id) ? "saved" : ""),
    favs.includes(id) ? "取消收藏" : "添加收藏",
  );
const team = (s: string) => `<b class="team ${s}">${s}</b>`;
function ucard(u: Utility) {
  return `<article class="ucard">${btn("open:" + u.id, `<div class="preview"><img src="${base + u.images.aim[u.defaults.aim].src}" alt=""/>${badge(u.type)}</div><div class="caption"><h3>${u.name}</h3><div>${team(u.side)}${mapOf(u.map).name}<i></i>${u.position}</div></div>`, "full")}${star(u.id)}</article>`;
}
const countKit = (entries: Gear[]) =>
  Object.keys(types)
    .map((k) => {
      const n = entries.filter((id) => gearInfo(id).type === k).length;
      return n ? `<span>${badge(k)} ×${n}</span>` : "";
    })
    .join("");
function kit(p: Plan) {
  const required = countKit(p.roles.flatMap<Gear>((r) => r.gear));
  const extra = countKit(p.roles.flatMap(extraGear));
  return (
    required +
    (extra ? `<span class="extra-kit"><small>加配</small>${extra}</span>` : "")
  );
}
function tcard(p: Plan, detail = false) {
  return `<article class="tcard">${btn("open:" + p.id, `<span class="number">${p.no}</span><span class="tinfo"><h3>${p.name}</h3><span class="meta">${team(p.side)}${mapOf(p.map).name}<i></i>${p.roles.length} 人<i></i>${p.eco}</span></span>${detail ? "" : ic("ChevronRight", 18)}${detail ? `<div class="supplies">${kit(p)}</div><p>${p.when}</p>` : ""}`, "full")}${detail ? star(p.id) : ""}</article>`;
}
const relevant = (x: { map: string; side: string }) =>
  (!ctx.map || x.map === ctx.map) && (!ctx.side || x.side === ctx.side);
function eligible() {
  return plans
    .filter(
      (p) =>
        relevant(p) &&
        (!ctx.count ||
          (page === "tactics" && exact
            ? p.roles.length === +ctx.count
            : p.roles.length <= +ctx.count)),
    )
    .sort((a, b) => (ctx.count ? b.roles.length - a.roles.length : 0));
}
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\s\-_.#]/g, "")
    .replaceAll("Ⅱ", "ii");
function matchPlan(s: string) {
  const term = norm(s);
  const direct = plans.find((p) => norm(p.id) === term);
  if (direct) return [direct];
  return eligible().filter(
    (p) =>
      [
        p.no,
        String(+p.no),
        p.roles.length + p.no,
        p.id.slice(3),
        "no" + p.no,
      ].some((x) => norm(x) === term) ||
      (norm(
        [
          p.name,
          p.id,
          p.eco,
          p.roles.length + "人",
          mapOf(p.map).name,
          mapOf(p.map).alias,
          p.when,
        ].join(" "),
      ).includes(term) &&
        !/^\d+$/.test(term)),
  );
}
function matchTools(s: string) {
  const term = norm(s);
  return tools.filter(
    (u) =>
      norm(u.id) === term ||
      (relevant(u) &&
        norm(
          [
            u.name,
            u.id,
            u.alias,
            u.action,
            u.type,
            u.from,
            u.position,
            u.to,
            ...u.tags,
            mapOf(u.map).name,
            mapOf(u.map).alias,
          ].join(" "),
        ).includes(term)),
  );
}
const grid = (items: Utility[]) =>
  items.length
    ? `<div class="ugrid">${items.map(ucard).join("")}</div>`
    : empty("没有匹配的道具");
const stack = (items: Plan[], detail = false) =>
  items.length
    ? `<div class="tlist">${items.map((p) => tcard(p, detail)).join("")}</div>`
    : empty("暂无适用战术，试试调整人数或阵营");
const more = (id: string) =>
  `<a class="more push" href="#${id}">查看全部 ${ic("ArrowRight", 16)}</a>`;
function dashboard() {
  const selected =
    mode === "推荐"
      ? tools
      : (mode === "收藏" ? favs : recent).map(getU).filter(Boolean);
  const list = selected.filter(relevant).slice(0, 4);
  return (
    setup() +
    `<div class="dashboard"><section>${title(
      "常用道具",
      more("utility") +
        segment(
          "mode",
          ["推荐", "收藏", "最近"].map((x) => [x, x]),
          mode,
        ),
    )}${list.length ? grid(list) : empty(mode === "推荐" ? "当前地图或阵营暂无道具" : mode === "最近" ? "最近打开的道具会出现在这里" : "点击星标收藏本局道具")}</section><section>${title("战术速查", more("tactics"), "TACTICS")}${stack(eligible().slice(0, 4))}</section></div>`
  );
}

const unique = (xs: string[]) => [...new Set(xs)];
function utilityPage() {
  const pool = tools.filter(relevant);
  const positions = (field: "from" | "to", sel: string, text: string) =>
    select(
      field,
      [
        ["", text],
        ...unique(pool.map((x) => x[field])).map((x) => [x, x]),
        ...(field === "from"
          ? unique(pool.map((x) => x.position)).map((x) => [x, x])
          : []),
      ],
      sel,
      text,
    );
  const us = pool.filter(
    (x) =>
      (!kind || kind === x.type) &&
      (!category || x.tags.includes(category)) &&
      (!from || from === x.from || from === x.position) &&
      (!to || to === x.to),
  );
  return (
    title(
      "道具库",
      btn("clear", ic("RotateCcw", 15) + "清除筛选", "push muted"),
      us.length + " UTILITY",
    ) +
    compact() +
    `<div class="filter">${segment("kind", [["", "全部"], ...Object.keys(types).map((k) => [k, ic(types[k][0], 16) + k])], kind)}${btn("advanced", ic("SlidersHorizontal", 16) + "点位", "pill " + (advanced || from || to ? "on" : ""))}</div>
 ${advanced ? `<div class="filter">${positions("from", from, "从哪里扔")}${positions("to", to, "扔到哪里")}</div>` : ""}
 <div class="chips">${["", ...unique(tools.flatMap((x) => x.tags))].map((x) => btn("category:" + x, x || "全部场景", "pill " + (category === x ? "on" : ""))).join("")}</div>` +
    grid(us)
  );
}
function tacticsPage() {
  const list = eligible().filter((x) => !eco || x.eco === eco);
  return (
    title(
      "战术本",
      btn("clear", ic("RotateCcw", 15) + "清除筛选", "push muted"),
      list.length + " TACTICS",
    ) +
    compact() +
    `<div class="chips">${["", ...unique(plans.map((x) => x.eco))].map((x) => btn("eco:" + x, x || "全部经济", "pill " + (x === eco ? "on" : ""))).join("")}${ctx.count ? btn("exact", ic(exact ? "CircleCheck" : "Users", 16) + "仅 " + ctx.count + " 人", "pill " + (exact ? "on" : "")) : ""}</div>` +
    stack(list, true)
  );
}
const locate = (map: string, name: string) =>
  mapOf(map).points.find((x) => x[0] === name)!;
function mapPage() {
  const selected = mapOf(localMap || ctx.map);
  const m = page === "spots" && !selected.spots.length ? maps[0] : selected;
  const pt = locate(m.code, point) || m.points.find((p) => p[0] === "A包点")!;
  const bar = segment(
    "local",
    maps
      .filter((m) => m.spots.length)
      .map((m) => [m.code, m.name + " · " + m.cn]),
    m.code,
  );
  if (page === "spots")
    return (
      title("点位推荐") +
      bar +
      `<div class="spots">${m.spots.map(([name, sub, text]) => `<article><img src="${photo(m.code, locate(m.code, name)[4])}" alt=""/><div><h3>${name} · ${sub}</h3><p>${text}</p>${btn("point:" + m.code + ":" + name, "地图定位" + ic("ArrowUpRight", 16), "link")}</div></article>`).join("")}</div>`
    );
  const lower = pt[5] === "lower";
  const layer = lower ? "lower" : "radar";
  const visible = m.points.filter((p) => (p[5] === "lower") === lower);
  const levels = m.points.some((p) => p[5] === "lower")
    ? segment(
        "floor",
        [
          ["radar", "上层 · A"],
          ["lower", "下层 · B"],
        ],
        layer,
      )
    : "";
  const markers = visible
    .map(([name, , x, y]) => {
      const left = lower ? Number(x) * 1.75 - 52 : x;
      const top = lower ? Number(y) * 1.75 - 44 : y;
      return `<button data-a="loc:${name}" aria-pressed="${name === pt[0]}" class="locator ${name === pt[0] ? "focus" : ""}" style="left:${left}%;top:${top}%">${name}</button>`;
    })
    .join("");
  return (
    title("地图报点", "", "CALLOUTS") +
    `<div class="map-switch">${maps.map((x) => `<a href="#maps/${x.code}" ${m.code === x.code ? 'aria-current="page"' : ""}><strong>${x.cn}</strong><small>${x.name}</small></a>`).join("")}</div>
    <div class="mapview"><div>${levels}<div class="radar ${m.key} ${lower ? "lower" : ""}"><img src="${photo(m.code, layer)}" alt="${m.name} ${lower ? "下层" : levels ? "上层" : ""}雷达图">${markers}</div></div>
    <section><h2>${pt[0]} <small>${pt[1]}</small></h2><img class="region" src="${photo(m.code, pt[4])}" alt="${m.cn}区域参考图">
    ${matchMaps.includes(m) ? `<h4>相关道具</h4>${toolLinks(tools.filter((x) => x.map === m.code && (x.from === pt[0] || x.to === pt[0]))) || empty("该点位暂未收录道具")}` : `<h4>${m.cn} · ${lower ? "下层" : levels ? "上层" : "全部报点"}</h4><div class="chips">${visible.map(([name]) => btn("loc:" + name, String(name), "pill " + (name === pt[0] ? "on" : ""))).join("")}</div>`}</section></div>`
  );
}
const toolLinks = (arr: Utility[]) =>
  arr
    .map((x) =>
      btn(
        "open:" + x.id,
        badge(x.type) + x.name + " " + ic("ChevronRight", 16),
        "toolLink",
      ),
    )
    .join("");
function collection(ids: string[]) {
  const items = ids
    .map((id) => all.find((x) => x.id === id))
    .filter((x) => !!x);
  return items.length
    ? `<div class="savedlist">${items.map((x) => ("no" in x ? tcard(x, true) : `<article class="tcard">${btn("open:" + x.id, badge(x.type) + `<span class="tinfo"><h3>${x.name}</h3><span class="meta">${mapOf(x.map).name} · ${x.from} → ${x.to}</span></span>`, "full")}${star(x.id)}</article>`)).join("")}</div>`
    : empty("这里暂时没有记录");
}
function searchResults() {
  const ts = matchPlan(q),
    us = matchTools(q);
  const pts = maps.flatMap((m) =>
    m.points
      .filter(
        (p) =>
          ((!ctx.map || ctx.map === m.code) &&
            norm(p[0] + " " + p[1]).includes(norm(q))) ||
          [m.name, m.cn, m.code, ...m.alias.split(" ")].some((prefix) => {
            const term = norm(q);
            return (
              term.startsWith(norm(prefix)) &&
              norm(p[0] + " " + p[1]).includes(term.slice(norm(prefix).length))
            );
          }),
      )
      .map((p) =>
        btn(
          "point:" + m.code + ":" + p[0],
          m.name + " · " + p[0] + " " + p[1] + ic("ArrowUpRight", 16),
          "pill",
        ),
      ),
  );
  return (
    title(
      "搜索结果",
      btn("endsearch", ic("X", 16) + "退出搜索", "push muted"),
    ) +
    compact() +
    (!ts.length && !us.length && !pts.length
      ? empty("没有命中，试试重置本局筛选或输入完整编号") +
        btn("reset", ic("RotateCcw", 15) + "重置本局", "pill")
      : (ts.length ? title("战术") + stack(ts) : "") +
        (us.length ? title("道具") + grid(us) : "") +
        (pts.length
          ? title("报点") + '<div class="chips">' + pts.join("") + "</div>"
          : ""))
  );
}
function body() {
  if (q.trim()) return searchResults();
  switch (page) {
    case "home":
      return dashboard();
    case "utility":
      return utilityPage();
    case "tactics":
      return tacticsPage();
    case "maps":
    case "spots":
      return mapPage();
    case "saved":
      return (
        title("我的收藏") +
        collection(favs) +
        title(
          "最近查看",
          recent.length
            ? btn("clearhistory", ic("Trash2", 15) + "清空记录", "push muted")
            : "",
        ) +
        collection(recent)
      );
    case "guide":
      return (
        title("CS 知识", "", "FIELD NOTES") +
        '<article class="guide">' +
        $("#knowledge").innerHTML +
        "</article>"
      );
    case "review":
      return (
        title("复盘记录", "", "REVIEW") +
        empty("暂无复盘记录，留给小队赛后整理。")
      );
    default:
      return (
        title("更多") +
        '<div class="menu">' +
        [...nav.slice(4), ["saved", "收藏与历史", "Star"]]
          .map((n) => navlink(n, true))
          .join("") +
        btn("cache", ic("CloudDownload") + "离线缓存") +
        btn("about", ic("CircleHelp") + "关于与素材来源") +
        "</div>"
      );
  }
}
function render(keepInput = false) {
  header();
  if (!keepInput)
    app.innerHTML =
      searchBar() +
      '<div id="body"></div><footer><span>ROUNDKIT &nbsp; / &nbsp; CS2</span>' +
      btn("about", "关于与素材来源 " + ic("CircleHelp", 14)) +
      "</footer>";
  $("#body").innerHTML = body();
}
const photoTabs = [
  ["stand", "站位"],
  ["aim", "瞄点"],
  ["effect", "效果"],
] as const;
type PhotoTab = (typeof photoTabs)[number][0];
function gallery(
  u: Utility,
  tab: PhotoTab = "aim",
  index = u.defaults[tab],
  plain = false,
) {
  const frames = u.images[tab],
    f = frames[index];
  const image = `<div class="figure">
    <img src="${base + f.src}" alt="${u.name} · ${f.title}" draggable="false"/>
    ${!plain && f.overlay ? `<img class="annotation" src="${base + f.overlay}" alt="" draggable="false"/>${"lens" in f && f.lens ? `<span class="lens" style="background-image:url('${base + f.src}')"></span>` : ""}` : ""}
  </div>`;
  const steps =
    frames.length > 1
      ? `<div class="step-tabs">${frames.map((shot, n) => btn("step:" + n, `<span>${n + 1}</span>${shot.title}`, index === n ? "current" : "")).join("")}</div>`
      : "";
  const tabs = photoTabs.map(([id, text]) => [
    id,
    text + (u.images[id].length > 1 ? " · " + u.images[id].length : ""),
  ]);
  return `<div class="gallery" data-id="${u.id}" data-tab="${tab}" data-index="${index}" data-plain="${plain}">
    ${segment("photo", tabs, tab)}
    ${btn("zoom", image + ic("Maximize2", 18), "expand", "放大图片")}
    ${steps}
    <div class="explain"><p aria-live="polite">${f.caption}</p></div>
    <div class="frame-tools">
    ${u.source ? `<a target="_blank" rel="noreferrer" href="${u.source.url}?t=${Math.floor(Number(f.t))}">${u.source.author} · 00:${f.t.padStart(5, "0")} ${ic("ArrowUpRight", 14)}</a>` : `<span>${ic("MapPin", 14)} ${u.from} · ${u.position}</span>`}
    ${f.overlay ? btn("plain", ic(plain ? "Eye" : "EyeOff", 16) + (plain ? "显示标注" : "隐藏标注"), "push") : ""}
    </div>
  </div>`;
}
function samePosition(u: Utility) {
  const siblings = tools.filter(
    (x) =>
      x.map === u.map &&
      x.side === u.side &&
      x.from === u.from &&
      x.position === u.position,
  );
  if (siblings.length < 2) return "";
  return `<div class="neighbors" role="group" aria-label="${u.position}同站位道具">
    <span>同站位</span>
    ${siblings.map((x) => `<button data-a="sibling:${x.id}" aria-pressed="${x.id === u.id}">${x.name}</button>`).join("")}
  </div>`;
}
function utilityDetail(u: Utility, view: string) {
  const startTab = photoTabs.find(([tab]) => tab === view)?.[0] ?? "aim";
  const related = plans.filter((p) =>
    p.roles.some((r) => [...r.gear, ...extraGear(r)].some((g) => g === u.id)),
  );
  return `<div class="route utility-route">${badge(u.type)}${team(u.side)}${u.position} ${ic("ArrowRight", 15)} ${u.to}<b class="push">${u.action}</b></div>
    ${samePosition(u)}
    ${gallery(u, startTab)}<div class="notes"><h4>什么时候丢</h4><p>${u.when}</p><h4>道具效果</h4><p>${u.effect}</p>
    <div class="chips">${u.tags.map((t) => `<span class="pill">${t}</span>`).join("")}</div>
    ${related.length ? "<h4>相关战术</h4>" + stack(related) : ""}
    ${u.source ? `<p class="credit">画面与投法来自 <a href="${u.source.url}" target="_blank" rel="noreferrer">${u.source.title} ${ic("ArrowUpRight", 14)}</a>，标注由 ROUNDKIT 整理。</p>` : ""}</div>`;
}
function groupedGear(r: Role) {
  const list: Gear[] = [...r.gear, ...extraGear(r)];
  return [...new Set(list)].map((id) => {
    const count = list.filter((entry) => entry === id).length;
    const name = gearInfo(id).name + (count > 1 ? " ×" + count : "");
    return { id, name, extra: !r.gear.some((entry) => id === entry) };
  });
}
function personalGear(r: Role) {
  return groupedGear(r)
    .map(({ id, name, extra }, i) => {
      if (typeof id !== "string")
        return `<div class="pendingGear">${badge(id.type)} ${name}<small>教学待补</small></div>`;
      const u = getU(id);
      return `<details ${i ? "" : "open"}><summary>${badge(u.type)}<span>${extra ? "加配 · " : ""}${name}</span><span class="push">${u.action}</span>${ic("ChevronDown", 16)}</summary>${gallery(u)}${btn("open:" + id, "完整道具教学 " + ic("ArrowUpRight", 15), "link")}</details>`;
    })
    .join("");
}
function roleLine(r: Role, i: number) {
  const gear = groupedGear(r).map(
    ({ name, extra }) => (extra ? "加配 " : "") + name,
  );
  return btn(
    "role:" + (i + 1),
    `<span class="idx">0${i + 1}</span><span><b>${r.title} · ${r.spawn}</b><small>${[r.gun, ...gear].join(" / ")}</small></span>${ic("ChevronRight", 16)}`,
    "roleline",
  );
}
function planDetail(p: Plan, role: number) {
  const person = p.roles[role - 1];
  const assignment = person
    ? `<section class="personal"><h3>${role} 号 · ${person.title}</h3><p>${person.spawn}　/　${person.gun}</p><b>${person.job}</b>${personalGear(person)}</section>`
    : `<div class="notes"><h4>适合什么时候 call</h4><p>${p.when}</p>${p.buy ? `<h4>开局购买</h4><p>${p.buy}</p>` : ""}</div>${p.roles.map(roleLine).join("")}`;
  const route =
    p.route
      ?.map(
        (f) => `<details><summary>${f.title}${ic("ChevronDown", 16)}</summary>
    ${btn("zoom", `<div class="figure"><img src="${base + f.src}" alt="${f.title}"/><img class="annotation" src="${base + f.overlay}" alt=""/></div>${ic("Maximize2", 18)}`, "expand", "放大图片")}
    <p>${f.caption}</p></details>`,
      )
      .join("") ?? "";
  return `<div class="route plan-route">${team(p.side)}${p.roles.length} 人 · ${p.eco}<span class="supplies push">${kit(p)}</span></div>
  ${segment("role", [["0", "全队"], ...p.roles.map((_, i) => [String(i + 1), i + 1 + " 号"])], person ? String(role) : "0")}
  <div id="roles">${assignment}
  <div class="notes"><h4>全队执行</h4>${p.steps.map((step, i) => `<p><em>0${i + 1}</em>${step}</p>`).join("")}<h4>临场调整</h4><p>${p.backup}</p>${route ? `<h4>路线与下包</h4>${route}` : ""}</div></div>`;
}

const cacheInfo = () =>
  `<div class="notes"><h3>${cacheOK ? "地图与道具已缓存" : "离线资源准备中"}</h3><p>本站会自动下载 六张地图的报点图、道具教学和战术页面。显示「离线就绪」后，可用当前浏览器断网重开。浏览器清理数据后需重新联网缓存。</p><p>${cacheState}</p>${btn("refresh", ic("RotateCcw") + "检查更新", "pill")}</div>`;
function openSheet(key: string, arg = "") {
  const item = all.find((x) => x.id === key);
  const title =
    item?.name ||
    (
      {
        quick: "战术快查",
        cache: "离线缓存",
        about: "关于 ROUNDKIT",
      } as Record<string, string>
    )[key];
  if (!title) return;
  let content = "";
  if (item) {
    recent = [key, ...recent.filter((x) => x !== key)].slice(0, 16);
    save("recent", recent);
    content =
      "roles" in item ? planDetail(item, +arg) : utilityDetail(item, arg);
  } else if (key === "quick") {
    content = `<label class="search">${ic("Hash", 20)}<input id="code" inputmode="numeric" type="search" placeholder="输入短编号，如 01 或 501" aria-label="战术编号" autocomplete="off"></label><div id="quicklist">${stack(eligible())}</div>`;
  } else if (key === "cache") content = cacheInfo();
  else
    content = `<div class="notes"><h3>CS2 小队战术手册 · 第一版</h3><p>同站位道具可在详情里直接切换。点击地图卡选择，再点一次可取消。人数代表最低配合人数。短编号按本局筛选，完整编号可以跨地图查找。</p><p>收藏、最近查看及本局设置仅保存在当前浏览器。分享链接会带上战术编号和当前角色。</p><p>非官方玩家项目。Counter-Strike 2 场景、徽章和雷达素材归 Valve 所有，来自 <a href="https://github.com/MurkyYT/cs2-map-icons">MurkyYT/cs2-map-icons</a>。使用 Lucide 图标及 Barlow、JetBrains Mono 字体。</p></div>`;
  sheet.innerHTML = `<div class="sheethead"><div>${item ? `<small>${mapOf(key).name}　/　${key}</small>` : ""}<h2 tabindex="-1" autofocus>${title}</h2></div>${item ? star(key) + btn("share", ic("Share2", 18), "icon", "复制链接") : ""}${btn("close", ic("X", 22), "icon", "关闭")}</div><div class="sheetbody">${content}</div>`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  if (key === "quick") $("#code").focus();
}
function route() {
  const [target, key, arg] = location.hash.slice(1).split("/");
  const next = [...nav.map((n) => n[0]), "saved", "more"].includes(target)
    ? target
    : "home";
  if (zoom.open) zoom.close();
  if (next === "maps" && maps.some((m) => m.code === key)) {
    localMap = key;
    point = history.state?.callout || (arg === "lower" ? "B包点" : "");
    q = "";
  }
  if (page !== next) {
    page = next;
    q = "";
    resetFilter();
    if (!["maps", "spots"].includes(next)) {
      localMap = "";
      point = "";
    }
    scrollTo(0, 0);
  }
  if (
    key &&
    (["quick", "cache", "about"].includes(key) || all.some((x) => x.id === key))
  )
    openSheet(key, arg);
  else {
    if (sheet.open) {
      sheet.close();
      sheet.innerHTML = "";
    }
    render();
  }
}
function show(key: string) {
  history.pushState({ layer: true }, "", "#" + page + "/" + key);
  route();
}
function close() {
  if (history.state?.layer) history.back();
  else {
    history.replaceState(null, "", "#" + page);
    route();
  }
}
sheet.oncancel = (e) => {
  e.preventDefault();
  close();
};
sheet.onclick = (e) => {
  if (
    e.target === sheet &&
    !(
      e.clientX >= sheet.getBoundingClientRect().left &&
      e.clientX <= sheet.getBoundingClientRect().right &&
      e.clientY >= sheet.getBoundingClientRect().top &&
      e.clientY <= sheet.getBoundingClientRect().bottom
    )
  )
    close();
};
zoom.onclick = (e) => {
  if ((e.target as HTMLElement).closest(".figure")) {
    if (zoom.classList.toggle("enlarged")) {
      zoom.scrollLeft = (zoom.scrollWidth - zoom.clientWidth) / 2;
      zoom.scrollTop = (zoom.scrollHeight - zoom.clientHeight) / 2;
    }
  } else zoom.close();
};
function resetFilter() {
  kind = category = from = to = eco = "";
  advanced = exact = false;
}
function change(k: string, v: string) {
  switch (k) {
    case "map":
    case "count":
    case "side":
      ctx[k] = v;
      save("ctx", ctx);
      if (k !== "count") {
        from = to = point = localMap = "";
      }
      break;
    case "category":
      category = v;
      break;
    case "kind":
      kind = v;
      break;
    case "from":
      from = v;
      break;
    case "to":
      to = v;
      break;
    case "eco":
      eco = v;
      break;
    case "local":
      localMap = v;
      point = "";
      break;
    case "mode":
      mode = v;
      break;
  }
  render();
}
function flipPhoto(
  el: HTMLElement,
  tab: PhotoTab,
  index?: number,
  toggle = false,
) {
  const plain = el.dataset.plain === "true";
  el.outerHTML = gallery(
    getU(el.dataset.id!),
    tab,
    index,
    toggle ? !plain : plain,
  );
}
function stepPhoto(el: HTMLElement, direction: number) {
  const tab = el.dataset.tab as PhotoTab,
    u = getU(el.dataset.id!);
  const frames = photoTabs.flatMap(([id]) =>
    u.images[id].map((_, i) => ({ id, i })),
  );
  const at = frames.findIndex(
    (f) => f.id === tab && f.i === Number(el.dataset.index),
  );
  const next = frames[(at + direction + frames.length) % frames.length];
  flipPhoto(el, next.id, next.i);
}
let touch: Touch | undefined;
sheet.addEventListener(
  "touchstart",
  (e) => {
    touch = e.touches.length === 1 ? e.touches[0] : undefined;
  },
  { passive: true },
);
sheet.addEventListener(
  "touchend",
  (e) => {
    const g = (e.target as HTMLElement).closest<HTMLElement>(".gallery");
    if (!g || !touch) return;
    const dx = touch.clientX - e.changedTouches[0].clientX,
      dy = touch.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4)
      stepPhoto(g, Math.sign(dx));
    touch = undefined;
  },
  { passive: true },
);
document.addEventListener("change", (e) => {
  const el = e.target as HTMLSelectElement;
  if (el.dataset.k) change(el.dataset.k, el.value);
});
document.addEventListener("click", async (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-a]");
  if (!el) return;
  const [k, v, name] = el.dataset.a!.split(":");
  switch (k) {
    case "quick":
    case "cache":
    case "about":
      show(k);
      return;
    case "close":
      close();
      return;
    case "open":
      show(v);
      return;
    case "sibling":
      // Switching targets is one lookup. Back should still close the sheet.
      if (el.getAttribute("aria-pressed") === "true") return;
      history.replaceState(history.state, "", "#" + page + "/" + v);
      route();
      sheet
        .querySelector<HTMLButtonElement>(".neighbors [aria-pressed=true]")
        ?.focus({ preventScroll: true });
      return;
    case "refresh":
      toast("正在检查更新");
      await initCache();
      if (sheet.open) openSheet("cache");
      return;
    case "role":
      history.replaceState(
        history.state,
        "",
        location.hash.split("/").slice(0, 2).join("/") + "/" + v,
      );
      route();
      return;
    case "share":
      try {
        await navigator.clipboard.writeText(location.href);
        el.innerHTML = ic("Check", 20);
        setTimeout(() => (el.innerHTML = ic("Share2", 18)), 1600);
      } catch {
        prompt("复制此链接", location.href);
      }
      return;
    case "star":
      favs = favs.includes(v) ? favs.filter((id) => id !== v) : [v, ...favs];
      save("favs", favs);
      el.outerHTML = star(v);
      if (!sheet.open) render();
      return;
    case "clearhistory":
      recent = [];
      save("recent", recent);
      break;
    case "map":
      change(k, v === ctx.map ? "" : v);
      return;
    case "reset":
      ctx = { ...defaults };
      save("ctx", ctx);
      resetFilter();
      break;
    case "clear":
      resetFilter();
      break;
    case "advanced":
      advanced = !advanced;
      break;
    case "exact":
      exact = !exact;
      break;
    case "endsearch":
      q = "";
      break;
    case "point": {
      const floor = locate(v, name)?.[5] === "lower" ? "/lower" : "";
      history.pushState({ callout: name }, "", "#maps/" + v + floor);
      route();
      return;
    }
    case "floor":
      location.hash =
        "maps/" +
        mapOf(localMap || ctx.map).code +
        (v === "lower" ? "/lower" : "");
      return;
    case "loc":
      point = v;
      break;
    case "photo":
      flipPhoto(el.closest(".gallery")!, v as PhotoTab);
      return;
    case "plain":
    case "step": {
      const g = el.closest<HTMLElement>(".gallery")!;
      flipPhoto(
        g,
        g.dataset.tab as PhotoTab,
        Number(k === "plain" ? g.dataset.index : v),
        k === "plain",
      );
      return;
    }

    case "zoom":
      zoom.className = "";
      zoom.innerHTML =
        btn("unzoom", ic("X", 26), "icon", "关闭大图") +
        el.querySelector(".figure")!.outerHTML;
      zoom.showModal();
      return;
    case "unzoom":
      zoom.close();
      return;
    default:
      change(k, v);
      return;
  }
  render();
});
document.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement;
  if (el.id === "search") {
    q = el.value;
    render(true);
  }
  if (el.id === "code") $("#quicklist").innerHTML = stack(matchPlan(el.value));
});
document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey) && !sheet.open) {
    e.preventDefault();
    $("#search").focus();
  }
  if (sheet.open && !zoom.open && ["ArrowRight", "ArrowLeft"].includes(e.key)) {
    const g = sheet.querySelector<HTMLElement>(
      ".sheetbody>.gallery,details[open] .gallery",
    );
    if (g) stepPhoto(g, e.key === "ArrowRight" ? 1 : -1);
  }
  if (e.key === "Enter" && !e.isComposing) {
    const input = e.target as HTMLInputElement;
    if (!["search", "code"].includes(input.id) || !input.value.trim()) return;
    const list = [
      ...matchPlan(input.value),
      ...(input.id === "search" ? matchTools(input.value) : []),
    ];
    if (list.length === 1) show(list[0].id);
  }
});
async function initCache() {
  if (!("serviceWorker" in navigator) || !import.meta.env.PROD) {
    cacheState = "仅在线";
    header();
    return;
  }
  try {
    const r = await navigator.serviceWorker.register(base + "sw.js", {
      scope: base,
    });
    if (r.active && navigator.onLine) await r.update().catch(() => {});
    const w = (await navigator.serviceWorker.ready).active!;
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => {
      cacheOK = e.data;
      cacheState = cacheOK ? "离线就绪" : "缓存不全";
      header();
    };
    w.postMessage("check", [ch.port2]);
  } catch {
    cacheState = "缓存不可用";
    header();
  }
}
window.addEventListener("hashchange", route);
if ("serviceWorker" in navigator)
  navigator.serviceWorker.addEventListener("controllerchange", () =>
    initCache(),
  );
route();
if (!app.innerHTML) render();
initCache();
