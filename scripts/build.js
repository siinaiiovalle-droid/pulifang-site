/**
 * 铺立方站点生成器：把 data/site.js 渲染为静态 HTML。
 * 运行："C:\Program Files\nodejs\node.exe" scripts/build.js
 */
const fs = require('fs');
const path = require('path');
const d = require('../data/site.js');
const bizBrands = require('../data/biz-brands.js');

const ROOT = path.join(__dirname, '..');
const { brand, tiers, categories, businesses, rotation, franchise } = d;
const ASSET_VER = Date.now().toString(36).slice(-6); // 整站统一的资源版本号

/* ---------------- 图标库（纯内联 SVG，零依赖） ---------------- */
const P = {
  store:   '<path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
  food:    '<path d="M4 3v7a3 3 0 006 0V3M7 3v18M17 3c-2 2-2 5-2 8h4V3M19 11v10"/>',
  drink:   '<path d="M5 4h14l-2 16H7L5 4zM8 9h8"/>',
  beauty:  '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z"/>',
  service: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L4 17v3h3l7.3-7.3a4 4 0 002.4-6.4z"/>',
  tech:    '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M9 18h6"/>',
  home:    '<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
  health:  '<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z"/>',
  pet:     '<circle cx="8" cy="8" r="2"/><circle cx="16" cy="8" r="2"/><circle cx="6" cy="14" r="2"/><circle cx="18" cy="14" r="2"/><path d="M12 12c-2 0-4 2-4 4s2 3 4 3 4-1 4-3-2-4-4-4z"/>',
  kids:    '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.5 2.5 2 4 2s3-.5 4-2M9 9h.01M15 9h.01"/>',
  book:    '<path d="M4 4h7a3 3 0 013 3v13a3 3 0 00-3-3H4V4zM20 4h-3a3 3 0 00-3 3v13a3 3 0 013-3h3V4z"/>',
  flower:  '<circle cx="12" cy="12" r="2"/><path d="M12 10c-2-3-5-3-6-1s0 4 2 4M14 12c3-2 3-5 1-6s-4 0-4 2M12 14c2 3 5 3 6 1s0-4-2-4M10 12c-3 2-3 5-1 6s4 0 4-2"/>',
  target:  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  cube:    '<path d="M12 2l9 5-9 5-9-5 9-5zM3 7v10l9 5 9-5V7M12 12v10"/>',
  refresh: '<path d="M20 6v5h-5M4 18v-5h5M19 12a7 7 0 01-12 4M5 12a7 7 0 0112-4"/>',
  shield:  '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3zM9 12l2 2 4-4"/>',
  copy:    '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
  growth:  '<path d="M3 20h18M6 16v-4M11 16V8M16 16v-6M21 16V4"/>',
  chart:   '<path d="M3 20h18M6 16v-4M11 16V8M16 16v-6M21 16V4"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  layers:  '<path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5"/>',
  link:    '<path d="M10 13a5 5 0 007.5.5l2-2a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7.5-.5l-2 2a5 5 0 007 7l1-1"/>',
  box:     '<path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10"/>',
  users:   '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 010 6M18 15c2 1 3 2 3 5"/>',
  rarrow:  '<path d="M5 12h14M13 6l6 6-6 6"/>',
  larrow:  '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  phone:   '<path d="M5 3h4l2 5-2 2a12 12 0 006 6l2-2 5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z"/>',
  pin:     '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2"/>',
  check:   '<path d="M4 12l5 5L20 6"/>',
};
function ic(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.cube}</svg>`;
}
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// 业态真实感场景图路径
function bizImg(id, pre) { return `${pre || ''}assets/img/biz-${id}.jpg`; }
// 页面背景图路径
function bgImg(name, pre) { return `${pre || ''}assets/img/bg-${name}.jpg`; }

/* ---------------- 响应式图片 ----------------
   原图是 4.2MP 大图，页面实际只显示 300x118（卡片封面）到 1200x400（详情大图）。
   scripts/gen-webp.py 会生成多档 WebP，这里按用途挑档并用 <picture> + srcset 输出，
   老浏览器自动回退到原 JPEG。
   另外 data/lqip.json 存着每张图的 24px 模糊占位图（base64 内联）：
   网络慢时先显示占位图，不用等大图；大图失败时占位图也兜底，不会一直白块。 */
const IMG_DIR = path.join(ROOT, 'assets', 'img');
function webpExists(base, w) { return fs.existsSync(path.join(IMG_DIR, `${base}-${w}.webp`)); }

let LQIP = {};
try {
  LQIP = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'lqip.json'), 'utf8'));
} catch (e) {
  console.warn('未找到 data/lqip.json，占位图功能关闭');
}

/**
 * 生成 <picture> 图片标记
 * @param {string} pre  路径前缀（子页面传 '../'）
 * @param {string} base 不含扩展名的文件名，如 biz-community-mini-mart
 * @param {number[]} widths  可用的 WebP 宽度档位（从大到小）
 */
function imgTag(pre, base, widths, o) {
  o = o || {};
  const p = pre || '';
  const avail = widths.filter(w => webpExists(base, w));
  const lq = LQIP[base];
  // 真实宽高：用于 aspect-ratio 占位，避免大图加载完页面高度跳动
  const ratio = lq ? `aspect-ratio:${lq.w}/${lq.h};` : '';
  const bg = lq ? `background-image:url(${lq.uri});` : '';
  const attrs = [
    `src="${p}assets/img/${base}.jpg"`,
    `alt="${o.alt || ''}"`,
    o.width ? `width="${o.width}"` : '',
    o.height ? `height="${o.height}"` : '',
    o.lazy === false ? 'loading="eager"' : 'loading="lazy"',
    'decoding="async"',
    o.priority ? 'fetchpriority="high"' : (o.low ? 'fetchpriority="low"' : ''),
    o.cls ? `class="${o.cls}"` : '',
    o.style ? `style="${o.style}"` : ''
  ].filter(Boolean).join(' ');
  const picStyle = (ratio || bg) ? ` style="${ratio}${bg}"` : '';
  if (!avail.length) return `<img ${attrs}>`; // 没有 WebP 产物时直接用原图
  const srcset = avail.map(w => `${p}assets/img/${base}-${w}.webp ${w}w`).join(', ');
  const sizes = o.sizes ? ` sizes="${o.sizes}"` : '';
  return `<picture${o.pictureCls ? ` class="${o.pictureCls}"` : ''}${picStyle}>`
    + `<source type="image/webp" srcset="${srcset}"${sizes}>`
    + `<img ${attrs}${sizes}>`
    + `</picture>`;
}

/* ---------------- 公共骨架 ---------------- */
const NAV = [
  { t: '首页', h: 'index.html', k: 'index' },
  { t: '业态品牌馆', h: 'biz-brands.html', k: 'bizbrand' },
  { t: '业态库', h: 'index.html#businesses', k: 'biz' },
  { t: '加盟合作', h: 'franchise.html', k: 'franchise' },
  { t: '业态轮换', h: 'rotate.html', k: 'rotate' }
];

// 文档优先级最高 / 最适合本铺型的 5 个业务，固定在导航推荐栏
const TOP5 = ['community-mini-mart', 'hot-braised-takeout', 'nail-lash-skin', 'quick-haircut', 'express-service'];

function header(active, pre) {
  const links = NAV.map(n => `<a href="${pre}${n.h}" class="${n.k === active ? 'active' : ''}">${n.t}</a>`).join('');
  const top5 = TOP5.map(id => {
    const b = businesses.find(x => x.id === id);
    const bb = bizBrands[id];
    return `<a class="top5-link" href="${pre}business/${id}.html"><i style="background:${bb.colors[0].hex}"></i>${b.short}</a>`;
  }).join('');
  return `<header class="site-header">
  <nav class="nav">
    <a class="logo" href="${pre}index.html" aria-label="${brand.name}首页">
      <span class="logo-mark">${ic('cube')}</span>
      <span class="logo-text"><b>${brand.name}</b><span>${brand.en}</span></span>
    </a>
    <button class="menu-toggle" aria-label="打开菜单" aria-expanded="false">${ic('layers')}</button>
    <div class="nav-links">${links}<a class="nav-cta" href="${pre}franchise.html">加盟咨询</a></div>
  </nav>
  <div class="top5-bar"><div class="top5-inner"><span class="top5-label">最值得做 TOP 5</span>${top5}</div></div>
</header>`;
}

function footer(pre) {
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        <a class="logo" href="${pre}index.html">
          <span class="logo-mark">${ic('cube')}</span>
          <span class="logo-text"><b>${brand.name}</b><span>${brand.en}</span></span>
        </a>
        <p>${brand.subSlogan}。${brand.mission}。直营验证、加盟复制、业态可按年轮换。</p>
      </div>
      <div class="footer-col">
        <h4>站点导航</h4>
        ${NAV.map(n => `<a href="${pre}${n.h}">${n.t}</a>`).join('')}
      </div>
      <div class="footer-col">
        <h4>业态梯队</h4>
        ${tiers.map(t => `<a href="${pre}index.html#tier-${t.id}">${t.name} · ${t.subtitle}</a>`).join('')}
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${brand.founded} ${brand.name} ${brand.en} · ${brand.slogan}</span>
      <span>本站内容为品牌展示方案，业务数据仅供参考，落地以当地证照与实地调研为准。</span>
    </div>
  </div>
</footer>`;
}

function layout(title, active, body, pre, preload) {
  pre = pre || '';
  const v = ASSET_VER;
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(brand.name)}——${esc(brand.subSlogan)}。${esc(brand.mission)}。">
<title>${esc(title)} · ${brand.name}</title>
${preload || ''}
<link rel="stylesheet" href="${pre}assets/css/style.css?v=${v}">
</head>
<body>
${header(active, pre)}
<main>${body}</main>
${footer(pre)}
<script src="${pre}assets/js/main.js?v=${v}"></script>
</body>
</html>
`;
}

/* ---------------- 组件 ---------------- */
function bizCard(b, pre) {
  const cat = categories[b.cat];
  return `<a class="biz-card" href="${pre}business/${b.id}.html" style="--cat-color:${cat.color}">
    <div class="biz-cover">${imgTag(pre, `biz-${b.id}`, [640, 400], { alt: `${esc(b.short)}真实场景`, width: 640, height: 427, sizes: '(max-width:760px) 92vw, 300px', low: true })}</div>
    <div class="biz-card-body">
      <div class="biz-top">
        <span class="biz-ic" style="background:${cat.color}1f;color:${cat.color}">${ic(cat.icon)}</span>
        <span class="biz-no">NO.${String(b.no).padStart(2, '0')} · ${cat.name}</span>
      </div>
      <h4>${esc(b.short)}</h4>
      <p class="biz-sum">${esc(b.summary)}</p>
      <div class="biz-tags">${b.tags.slice(0, 2).map(t => `<span class="biz-tag">${esc(t)}</span>`).join('')}</div>
      <span class="biz-more">查看业态详情 ${ic('rarrow')}</span>
    </div>
  </a>`;
}

function tierBlock(t, pre) {
  const list = businesses.filter(b => b.tier === t.id);
  return `<div class="tier-block" id="tier-${t.id}">
    <div class="tier-head">
      <span class="num">${t.name}</span>
      <h3>${t.subtitle}</h3>
      <span class="badge" style="background:${t.color}">${t.badge} · ${list.length} 个业态</span>
      <p>${esc(t.desc)}</p>
    </div>
    <div class="biz-grid">${list.map(b => bizCard(b, pre)).join('')}</div>
  </div>`;
}

// 子页面分栏 hero：左侧深色文字面板，右侧真实场景大图
function pageHero(kicker, titleHtml, sub, imgName, pre) {
  const base = imgName.replace(/\.jpg$/, '');
  return `<section class="hero-split">
  <div class="hero-split-text">
    <div class="wrap-inner">
      <span class="hero-badge"><span class="dot"></span>${kicker}</span>
      <h1>${titleHtml}</h1>
      <p class="hero-split-sub">${sub}</p>
    </div>
  </div>
  <div class="hero-split-img" role="img" aria-label="门店场景">
    ${imgTag(pre || '', base, [1600, 800], { alt: '门店场景', width: 1600, height: 900, sizes: '(max-width:900px) 100vw, 50vw' })}
  </div>
</section>`;
}

function sectionHead(kicker, title, lede, center) {
  return `<div class="section-head ${center ? 'center' : ''}">
    <span class="kicker">${kicker}</span>
    <h2 class="section-title">${title}</h2>
    <p class="section-lede">${lede}</p>
  </div>`;
}

/* ---------------- 首页 ---------------- */
function renderIndex() {
  // hero 是首屏 LCP，用 link preload 在解析 head 时就发起请求，比等 <img> 更早一个 RTT
  const heroWs = [1920, 1600, 1280, 960].filter(w => webpExists('hero-storefront', w));
  const preload = heroWs.length
    ? `<link rel="preload" as="image" type="image/webp" fetchpriority="high"`
      + ` href="assets/img/hero-storefront-${heroWs[0]}.webp"`
      + ` imagesrcset="${heroWs.map(w => `assets/img/hero-storefront-${w}.webp ${w}w`).join(', ')}"`
      + ` imagesizes="100vw">`
    : '';
  const body = `
<section class="hero hero-photo">
  ${imgTag('', 'hero-storefront', [1920, 1600, 1280, 960], { alt: '社区门面真实场景', width: 1920, height: 1080, sizes: '100vw', lazy: false, priority: true, pictureCls: 'hero-bg' })}
  <div class="wrap hero-inner">
    <div>
      <span class="hero-badge"><span class="dot"></span>${brand.subSlogan} · EST. ${brand.founded}</span>
      <h1>${brand.slogan.split('，')[0]}，<br><em>${brand.slogan.split('，')[1]}</em></h1>
      <p class="hero-sub">${brand.mission}。把一间铺子的宽度、深度与时间一起设计，既能自己直营赚钱，也能打包加盟；每年评估一次，兴趣与收益双轨，该换就换。</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#businesses">浏览 ${businesses.length} 个业态 ${ic('rarrow')}</a>
        <a class="btn btn-ghost" href="franchise.html">了解加盟合作</a>
      </div>
      <div class="hero-stats">
        <div class="hero-stat"><b>${businesses.length}</b><span>可落地业态</span></div>
        <div class="hero-stat"><b>${tiers.length}</b><span>推荐梯队</span></div>
        <div class="hero-stat"><b>自营+加盟</b><span>双模式</span></div>
        <div class="hero-stat"><b>按年</b><span>业态可轮换</span></div>
      </div>
    </div>
    <div class="hero-art">
      <div class="cube-card">
        <h3>一铺三维 · THE 3 DIMENSIONS</h3>
        <div class="dim-list">
          <div class="dim"><span class="ic">${ic('store')}</span><div><b>宽度 · 展示获客</b><span>7 米展示面是最值钱的资产</span></div></div>
          <div class="dim"><span class="ic">${ic('box')}</span><div><b>深度 · 操作库存</b><span>3.3 米进深只做浅库存强外带</span></div></div>
          <div class="dim"><span class="ic">${ic('refresh')}</span><div><b>时间 · 业态轮换</b><span>每年复盘，让铺子做当下更赚钱的生意</span></div></div>
        </div>
        <p class="cube-note">源起武汉江汉区 23㎡ 宽展示、浅进深铺位的实地经营分析</p>
      </div>
    </div>
  </div>
</section>

<section class="section" id="about">
  <div class="wrap">
    ${sectionHead('WHY PULIFANG', '为什么是铺立方', '我们不卖"装修一次管三年"的旧思路，而是把业态当成可组合、可轮换、可复制的产品。', true)}
    <div class="grid grid-3" style="margin-top:44px">
      ${brand.values.slice(0, 6).map(v => `<div class="value-card"><span class="ic">${ic(v.icon)}</span><h3>${v.title}</h3><p>${v.desc}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section section-tint" id="businesses">
  <div class="wrap">
    ${sectionHead('BUSINESS LIBRARY', '业态库 · 25 个可落地方向', '按铺型适配度分为四个梯队，每个业态都有独立子页面，含做法、适配原因、关键风险、证照与轮换建议。', true)}
    <div class="grid grid-4" style="margin:38px 0 46px">
      ${tiers.map(t => `<a class="value-card" href="#tier-${t.id}" style="border-top:4px solid ${t.color}">
        <span class="ic" style="background:${t.color}1a;color:${t.color}">${ic('layers')}</span>
        <h3>${t.name}</h3><p>${t.subtitle} · ${businesses.filter(b => b.tier === t.id).length} 个业态</p>
      </a>`).join('')}
    </div>
    ${tiers.map(t => tierBlock(t, '')).join('')}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${sectionHead('BUSINESS MODEL', '一套方法，两种变现', '同一套选址、业态与运营方法，既能自己直营赚钱，也能开放给别人加盟，还能按年切换方向。', true)}
    <div class="grid grid-3" style="margin-top:44px">
      <div class="model-card"><span class="ic">${ic('store')}</span><h3>自己做 · 直营样板</h3><p>选 1—2 个高适配业态自营，跑通模型、产出真实流水数据，验证后再谈复制。</p></div>
      <div class="model-card"><span class="ic">${ic('copy')}</span><h3>别人做 · 加盟复制</h3><p>把跑通的业态沉淀为品牌、SOP 与供应链，开放加盟，收授权费与管理服务费。</p></div>
      <div class="model-card"><span class="ic">${ic('refresh')}</span><h3>换着做 · 年度轮换</h3><p>每年按收益与兴趣双轨复盘，轻改造切换业态，兴趣与赚钱可以兼得。</p></div>
    </div>
    <div class="center" style="margin-top:34px"><a class="btn btn-outline" href="biz-brands.html">逛 25 个业态品牌 ${ic('rarrow')}</a></div>
  </div>
</section>

<section class="section section-tint">
  <div class="wrap">
    ${sectionHead('BUSINESS BRANDS', '每个业态，都有自己的品牌', '25 套独立门店品牌，各有品牌名、口号、专属配色、标志与视觉物料。可自营、可加盟，也可随门店业态轮换而替换。', true)}
    <div class="grid grid-4" style="margin-top:38px">
      ${businesses.slice(0, 8).map(b => { const bb = bizBrands[b.id]; const c = bb.colors; return `<a class="value-card" href="business/${b.id}.html#brand-system" style="border-top:4px solid ${c[0].hex}">
        <span class="ic" style="background:${c[0].hex}1a;color:${c[0].hex}">${ic(bb.mark)}</span>
        <h3>${bb.name}</h3><p>${bb.en} · ${bb.slogan}</p>
      </a>`; }).join('')}
    </div>
    <div class="center" style="margin-top:28px"><a class="btn btn-primary" href="biz-brands.html">查看全部 25 个业态品牌 ${ic('rarrow')}</a></div>
  </div>
</section>

<section class="section-sm">
  <div class="wrap">
    <div class="cta-band">
      <div>
        <h2>${brand.mission}</h2>
        <p>想开一家小店，或想让手里的铺子重新赚钱？先做一次铺位评估，再决定自营还是加盟。</p>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <a class="btn btn-primary" href="franchise.html">申请加盟评估 ${ic('rarrow')}</a>
        <a class="btn btn-ghost" href="rotate.html">看看怎么换业态</a>
      </div>
    </div>
  </div>
</section>`;
  return layout(brand.slogan + ' · ' + brand.subSlogan, 'index', body, '', preload);
}

/* ---------------- 加盟合作 ---------------- */
function renderFranchise() {
  const body = `
${pageHero('FRANCHISE · 加盟合作', '跑通了，<em>才开放加盟</em>', esc(franchise.intro), 'bg-franchise.jpg')}

<section class="section">
  <div class="wrap">
    ${sectionHead('COOPERATION MODELS', '三种合作形态', '从直营验证到标准加盟，再到持续升级，路径清晰。', true)}
    <div class="grid grid-3" style="margin-top:42px">
      ${franchise.models.map(m => `<div class="model-card"><span class="ic">${ic(m.icon)}</span><h3>${m.title}</h3><p>${m.desc}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section section-tint">
  <div class="wrap">
    ${sectionHead('WHAT YOU GET', '总部提供什么', '从选址到开业再到年度升级，六项支持。', true)}
    <div class="grid grid-3" style="margin-top:42px">
      ${franchise.support.map(s => `<div class="value-card"><span class="ic">${ic(s.icon)}</span><h3>${s.title}</h3><p>${s.desc}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${sectionHead('HOW TO JOIN', '加盟流程', '六步走完，从评估到开业。', true)}
    <div class="step-grid" style="margin-top:42px">
      ${franchise.process.map(s => `<div class="step-card"><div class="step-num">${s.n}</div><h4>${s.title}</h4><p>${s.desc}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section section-tint">
  <div class="wrap">
    ${sectionHead('FAQ', '常见问题', '关于经验、费用、铺型与换业态的高频疑问。', true)}
    <div class="faq" style="margin-top:36px">
      ${franchise.faq.map((f, i) => `<div class="faq-item ${i === 0 ? 'open' : ''}">
        <button class="faq-q" aria-expanded="${i === 0 ? 'true' : 'false'}">${f.q}${ic('chevron')}</button>
        <div class="faq-a">${f.a}</div>
      </div>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="grid grid-2" style="gap:36px;align-items:start">
      <div>
        ${sectionHead('GET IN TOUCH', '合作咨询', '留下基本信息，我们会先做一次铺位与业态的初步评估。', false)}
        <div class="note-box" style="margin-top:20px">${franchise.ctaNote}</div>
      </div>
      <div class="side-card" style="margin:0">
        <form id="demo-form">
          <div class="grid grid-2" style="gap:12px">
            <label>称呼<input style="width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:8px;margin-top:6px;font-family:var(--font)" placeholder="怎么称呼您" required></label>
            <label>联系方式<input style="width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:8px;margin-top:6px;font-family:var(--font)" placeholder="手机或微信" required></label>
          </div>
          <label style="display:block;margin-top:14px">意向铺位 / 城市<input style="width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:8px;margin-top:6px;font-family:var(--font)" placeholder="例如：武汉江汉区，23㎡"></label>
          <label style="display:block;margin-top:14px">感兴趣的业态<select style="width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:8px;margin-top:6px;font-family:var(--font)"><option>还没想好，想让我推荐</option>${businesses.slice(0, 8).map(b => `<option>${esc(b.short)}</option>`).join('')}</select></label>
          <label style="display:block;margin-top:14px">补充说明<textarea rows="3" style="width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:8px;margin-top:6px;font-family:var(--font)" placeholder="铺位情况、预算、是否自有等"></textarea></label>
          <button class="btn btn-primary" type="submit" style="margin-top:18px">提交咨询 ${ic('rarrow')}</button>
          <p id="form-msg" class="hidden" style="margin-top:12px;color:var(--teal);font-size:13px"></p>
        </form>
      </div>
    </div>
  </div>
</section>`;
  return layout('加盟合作', 'franchise', body, '');
}

/* ---------------- 业态轮换 ---------------- */
function renderRotate() {
  const body = `
${pageHero('ROTATION · 业态轮换', '每年一复盘，<em>该换就换</em>', esc(rotation.intro), 'bg-rotate.jpg')}

<section class="section">
  <div class="wrap">
    ${sectionHead('PRINCIPLES', '四条原则', '把"换业态"变成可控流程，而不是情绪化决策。', true)}
    <div class="grid grid-4" style="margin-top:42px">
      ${rotation.principles.map(p => `<div class="value-card"><span class="ic">${ic(p.icon)}</span><h3>${p.title}</h3><p>${p.desc}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section section-tint">
  <div class="wrap">
    ${sectionHead('THE PROCESS', '轮换六步', '从数据复盘到试营业，通常 7—15 天完成轻改造。', true)}
    <div class="step-grid" style="margin-top:42px">
      ${rotation.steps.map(s => `<div class="step-card"><div class="step-num">${s.n}</div><h4>${s.title}</h4><p>${s.desc}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${sectionHead('SAMPLE PLAN', '四年轮换示例', '同一间铺子，按阶段切换主力业态，始终跟着客流与收益走。', true)}
    <div class="table-wrap" style="margin-top:36px">
      <table class="data">
        <thead><tr><th>阶段</th><th>主力业态</th><th>轮换逻辑</th></tr></thead>
        <tbody>${rotation.sample.map(s => `<tr><td><b>${s.year}</b></td><td>${s.main}</td><td>${s.note}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
</section>

<section class="section section-tint">
  <div class="wrap">
    ${sectionHead('BENEFITS', '为什么值得轮换', '', true)}
    <div class="timeline" style="margin-top:36px">
      ${rotation.benefits.map((b, i) => `<div class="tl-item"><h4>${String(i + 1).padStart(2, '0')} · ${b.split('，')[0]}</h4><p>${b}</p></div>`).join('')}
    </div>
    <div class="center" style="margin-top:36px"><a class="btn btn-outline" href="index.html#businesses">回到业态库挑一个方向 ${ic('rarrow')}</a></div>
  </div>
</section>`;
  return layout('业态轮换', 'rotate', body, '');
}

/* ---------------- 业务子页面 ---------------- */
/* 单个业态的独立品牌系统展示块 */
function bizBrandSection(b) {
  const bb = bizBrands[b.id];
  if (!bb) return '';
  const c = bb.colors;
  const swatch = (x) => `<div class="bb-sw"><span style="background:${x.hex}"></span><b>${x.name}</b><code>${x.hex}</code></div>`;
  return `<section class="bb-wrap" id="brand-system" style="--bb1:${c[0].hex};--bb2:${c[1].hex};--bbbg:${c[2].hex}">
    <div class="bb-head">
      <span class="kicker" style="color:${c[0].hex}">BRAND SYSTEM · 本业态品牌系统</span>
      <h2 class="section-title">一个业态，就是一个可加盟的品牌</h2>
      <p class="section-lede">这套品牌可自营、可授权加盟；门店切换业态时，整套品牌识别随之替换。</p>
    </div>
    <div class="bb-card">
      <div class="bb-identity">
        <div class="bb-logo" style="background:linear-gradient(135deg,${c[0].hex},${c[1].hex})">
          <span class="bb-logo-mark">${ic(bb.mark)}</span>
          <b>${bb.name}</b>
          <span class="bb-logo-en">${bb.en}</span>
        </div>
        <div class="bb-slogan">
          <p class="bb-slogan-main">「 ${bb.slogan} 」</p>
          <p class="bb-position"><span>品牌定位</span>${bb.positioning}</p>
        </div>
      </div>
      <div class="bb-body">
        <div class="bb-col">
          <h3>${ic('target')}专属配色</h3>
          <div class="bb-swatches">${c.map(swatch).join('')}</div>
          <h3>${ic('cube')}标志释义</h3>
          <p>${esc(bb.logo)}</p>
          <h3>${ic('store')}门头与空间</h3>
          <p>${esc(bb.sign)}</p>
        </div>
        <div class="bb-col">
          <h3>${ic('food')}核心产品</h3>
          <p>${esc(bb.products)}</p>
          <h3>${ic('chart')}价格带</h3>
          <p>${esc(bb.price)}</p>
          <h3>${ic('box')}视觉物料</h3>
          <div class="bb-assets">${bb.assets.map(a => `<span>${esc(a)}</span>`).join('')}</div>
        </div>
      </div>
      <div class="bb-points">
        <h3>${ic('copy')}为什么值得加盟这套品牌</h3>
        <div class="bb-points-grid">${bb.points.map(p => `<div><span>${ic('check')}</span>${esc(p)}</div>`).join('')}</div>
      </div>
    </div>
  </section>`;
}

function renderBusiness(b) {
  const cat = categories[b.cat];
  const bb = bizBrands[b.id];
  const tier = tiers[b.tier - 1];
  const prev = businesses[b.no - 2];
  const next = businesses[b.no];
  const related = businesses.filter(x => x.tier === b.tier && x.id !== b.id).slice(0, 3);

  const body = `
<div class="wrap">
  <div class="crumb"><a href="../index.html">首页</a><span>/</span><a href="../index.html#businesses">业态库</a><span>/</span>${esc(b.short)}</div>
  <div class="detail-hero">
    <div class="tag-row">
      <span class="pill tier">NO.${String(b.no).padStart(2, '0')} · ${tier.name}</span>
      <span class="pill cat" style="background:${cat.color}22;color:${cat.color}">${cat.name}</span>
      ${b.tags.map(t => `<span class="biz-tag">${esc(t)}</span>`).join('')}
    </div>
    <h1>${esc(b.name)}</h1>
    <p class="lede">${esc(b.summary)}</p>
  </div>
  <div class="detail-scene" style="--cat-color:${cat.color}">
    ${imgTag('../', `biz-${b.id}`, [1400, 1132, 900], { alt: `${esc(b.short)}真实场景`, width: 1400, height: 933, sizes: '(max-width:760px) 92vw, 1200px', priority: true })}
    <span class="detail-scene-cap">${esc(bb.name)}</span>
  </div>

  ${bizBrandSection(b)}

  <div class="detail-layout">
    <div class="detail-main">
      <div class="detail-section">
        <h2>怎么做</h2>
        ${b.how.map(x => `<p>${esc(x)}</p>`).join('')}
      </div>
      <div class="detail-section">
        <h2>为什么适合这个铺型</h2>
        <ul class="check-list">${b.why.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <div class="detail-section">
        <h2>关键前提与风险</h2>
        <ul class="check-list warn">${b.keys.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="quote-box" style="margin-top:16px">不建议：${esc(b.avoid)}</div>
      </div>
      <div class="detail-section">
        <h2>客群与盈利逻辑</h2>
        <p><strong>主要客群：</strong>${esc(b.customers)}</p>
        <p>${esc(b.profit)}</p>
      </div>
      <div class="detail-section">
        <h2>加盟与轮换建议</h2>
        <p><strong>加盟适配：</strong>${esc(b.rotate)}</p>
        <p><strong>组合建议：</strong>${esc(b.combo)}</p>
      </div>
      <div class="detail-nav">
        ${prev ? `<a href="${prev.id}.html"><span>← 上一个业态</span><b>${esc(prev.short)}</b></a>` : '<span></span>'}
        ${next ? `<a class="next" href="${next.id}.html"><span>下一个业态 →</span><b>${esc(next.short)}</b></a>` : '<span></span>'}
      </div>
    </div>

    <aside class="side-col">
      <div class="side-card">
        <h3>${ic('target')}业态速览</h3>
        <div class="fact"><span class="k">所属梯队</span><span class="v">${tier.name}</span></div>
        <div class="fact"><span class="k">业态分类</span><span class="v">${cat.name}</span></div>
        <div class="fact"><span class="k">投入量级</span><span class="v">${b.invest}</span></div>
        <div class="fact"><span class="k">技术门槛</span><span class="v">${b.difficulty}</span></div>
        <div class="fact"><span class="k">主要客群</span><span class="v">${esc(b.customers)}</span></div>
      </div>
      <div class="side-card">
        <h3>${ic('shield')}证照与合规</h3>
        <ul class="license-list">${b.license.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
      <div class="side-card">
        <h3>${ic('copy')}加盟适配度</h3>
        <div style="font-size:26px;font-weight:900;color:var(--amber-d)">${b.franchise}<span style="font-size:13px;color:var(--ink-3)"> / 10</span></div>
        <div class="score-bar"><i style="width:${b.franchise * 10}%"></i></div>
        <p style="font-size:12px;color:var(--ink-2);margin-top:10px">分数越高，越容易标准化复制；技术型业态通常更低。</p>
      </div>
      <div class="side-card">
        <h3>${ic('layers')}同梯队其他业态</h3>
        ${related.map(r => `<a class="biz-tag" style="display:inline-block;margin:0 6px 6px 0;padding:6px 10px;font-size:12px;background:var(--paper-2)" href="${r.id}.html">${esc(r.short)}</a>`).join('')}
      </div>
    </aside>
  </div>
</div>
<section class="section-sm" style="margin-top:30px">
  <div class="wrap"><div class="cta-band">
    <div><h2>想做这个业态？</h2><p>先做铺位评估，再决定直营还是加盟，我们帮你判断可行性。</p></div>
    <a class="btn btn-primary" href="../franchise.html">申请评估 ${ic('rarrow')}</a>
  </div></div>
</section>`;
  return layout(b.name, 'biz', body, '../');
}

/* ---------------- 业态品牌馆 ---------------- */
function renderBizBrands() {
  const cards = businesses.map(b => {
    const bb = bizBrands[b.id];
    const c = bb.colors;
    return `<a class="bg-card" href="business/${b.id}.html#brand-system" style="--bg1:${c[0].hex};--bg2:${c[1].hex};--bgbg:${c[2].hex}">
      <div class="bg-card-top">
        ${imgTag('', `biz-${b.id}`, [640, 400], { alt: `${bb.name}场景`, width: 640, height: 427, sizes: '(max-width:760px) 92vw, 300px', low: true })}
        <div class="bg-card-shade" style="background:linear-gradient(135deg,${c[0].hex}cc,${c[1].hex}cc)"></div>
        <div class="bg-card-top-inner">
          <span class="bg-mark">${ic(bb.mark)}</span>
          <b>${bb.name}</b>
          <span class="bg-en">${bb.en}</span>
        </div>
      </div>
      <div class="bg-card-body">
        <span class="bg-tier">NO.${String(b.no).padStart(2, '0')} · ${tiers[b.tier - 1].name}</span>
        <p class="bg-slogan">「 ${bb.slogan} 」</p>
        <p class="bg-position">${bb.positioning}</p>
        <div class="bg-swatches">${c.map(x => `<i style="background:${x.hex}" title="${x.name}"></i>`).join('')}</div>
        <span class="bg-more">查看完整品牌系统 ${ic('rarrow')}</span>
      </div>
    </a>`;
  }).join('');

  const body = `
${pageHero('BRAND GALLERY · 业态品牌馆', '25 个业态，<em>25 套可加盟品牌</em>', '每个业态都是一套独立的门店品牌：品牌名、口号、标志、专属配色、门头空间、产品线与视觉物料。既可自营赚钱，也可授权加盟；门店换业态时，整套品牌随之替换。', 'bg-brands.jpg')}

<section class="section">
  <div class="wrap">
    ${sectionHead('ONE BRAND PER BUSINESS', '点击任一品牌，查看完整品牌系统', '每个品牌卡片都链接到对应业态子页面的「本业态品牌系统」区块。', true)}
    <div class="bg-grid" style="margin-top:40px">${cards}</div>
  </div>
</section>

<section class="section-sm">
  <div class="wrap"><div class="cta-band">
    <div><h2>一铺多牌，随需切换</h2><p>自有门店可先用一套品牌试营业，再按年份与收益切换成别的品牌，实现"一铺多生意"。</p></div>
    <a class="btn btn-primary" href="rotate.html">了解业态轮换 ${ic('rarrow')}</a>
  </div></div>
</section>`;
  return layout('业态品牌馆', 'bizbrand', body, '');
}

/* ---------------- 输出 ---------------- */
// 先跑一遍图片优化流水线，生成多档 WebP；失败不阻断构建（自动退回原 JPEG）
try {
  const { execFileSync } = require('child_process');
  console.log(execFileSync('python', [path.join(__dirname, 'gen-webp.py')], { encoding: 'utf8' }).trim());
} catch (e) {
  console.warn('图片优化跳过（' + (e.message || e).toString().split('\n')[0] + '），本次构建使用原图');
}

function write(rel, content) {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf8');
  console.log('生成 ' + rel);
}

write('index.html', renderIndex());
write('biz-brands.html', renderBizBrands());
write('franchise.html', renderFranchise());
write('rotate.html', renderRotate());
businesses.forEach(b => write('business/' + b.id + '.html', renderBusiness(b)));

/* ---------------- Service Worker ----------------
   慢链路下第二次访问才是关键：SW 接管后图片/CSS/JS 全部本地命中，零网络请求。
   GitHub Pages 只给 max-age=600，靠浏览器 HTTP 缓存撑不住，所以用 Cache Storage。
   版本名带 ASSET_VER：每次构建都会换缓存，旧图不会残留。 */
function renderSW() {
  const v = ASSET_VER;
  const precache = [
    `assets/css/style.css?v=${v}`,
    `assets/js/main.js?v=${v}`,
    'assets/img/hero-storefront-1920.webp',
    'assets/img/hero-storefront-1600.webp',
    'assets/img/hero-storefront-960.webp'
  ];
  return `/* 由 scripts/build.js 生成，请勿手改 */
const CACHE = 'pulifang-${v}';
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // 单张失败不影响安装
    await Promise.all(PRECACHE.map(u => c.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const STATIC = /\\.(?:webp|jpg|jpeg|png|gif|svg|css|js|woff2?)$/i;

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (STATIC.test(url.pathname)) {
    // 图片/CSS/JS：cache-first，问号后的版本号参与匹配（换版本即换缓存键）
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && res.ok) c.put(req, res.clone());
        return res;
      } catch (err) {
        const fallback = await c.match(req, { ignoreSearch: true });
        if (fallback) return fallback;
        throw err;
      }
    })());
    return;
  }

  // 页面：network-first，断网/超时回退缓存
  if (req.mode === 'navigate' || /\\.html?$/i.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res && res.ok) c.put(req, res.clone());
        return res;
      } catch (err) {
        const hit = await c.match(req, { ignoreSearch: true });
        return hit || (await c.match('index.html')) || Response.error();
      }
    })());
  }
});
`;
}
write('sw.js', renderSW());

console.log('完成：5 个主页面 + ' + businesses.length + ' 个业态子页面');
