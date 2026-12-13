/**
 * 批量生成真实感图片（火山方舟 doubao-seedream-5-0-pro）
 * 用法：ARK_API_KEY=xxx node scripts/gen-images.js
 * 生成结果保存到 assets/img/，失败自动重试。
 */
const fs = require('fs');
const path = require('path');

const API_KEY = process.env.ARK_API_KEY || '';
if (!API_KEY) { console.error('请先设置环境变量 ARK_API_KEY 再运行'); process.exit(1); }
const ENDPOINT = 'https://ark.cn-beijing.volces.com/api/v3/images/generations';
const MODEL = 'doubao-seedream-5-0-pro-260628';
const OUT = path.join(__dirname, '..', 'assets', 'img');
fs.mkdirSync(OUT, { recursive: true });

const STYLE = 'Photorealistic documentary street photography, small community shop front in an old Chinese residential neighborhood (Wuhan style), natural dusk lighting, authentic everyday street life, shot on 35mm lens, highly detailed, warm and inviting, no readable text, no logo, no watermark. ';

// 每张图：文件名 + 主体描述
const TASKS = [
  { id: 'biz-community-mini-mart', subject: 'a well-stocked neighborhood convenience store with glass shelves of snacks drinks cigarettes, warm interior light, customers browsing, wide storefront', reuse: 'hero-storefront.jpg' },
  { id: 'biz-mahjong-supply', subject: 'a small drinks and snacks supply counter beside a lively mahjong parlor, cold drinks fridge, snacks and cigarettes on shelves, people at night' },
  { id: 'biz-hot-braised-takeout', subject: 'a hot braised food takeout window, stainless warming pots of braised duck neck and chicken feet, glass display, steam, appetizing' },
  { id: 'biz-snack-fry-takeout', subject: 'a street takeout stall with fried skewers, grilled sausages and oden, golden crispy food on display, warm light, customers waiting' },
  { id: 'biz-groupbuy-pickup', subject: 'a community group-buy pickup point, shelves of snacks and daily goods, grocery bags on pickup counter, residents collecting orders' },
  { id: 'biz-breakfast-takeout', subject: 'a Chinese breakfast takeout window, steamed buns baozi, steaming baskets, hot dry noodles, morning light, locals buying breakfast' },
  { id: 'biz-nail-lash-skin', subject: 'a bright nail salon with a long manicure counter by the window, women getting manicures, colorful nail polish and display wall of fake nails' },
  { id: 'biz-quick-haircut', subject: 'a modern quick barbershop with three barber chairs, barbers cutting hair, clean minimal interior, price board on door' },
  { id: 'biz-drink-takeout', subject: 'a trendy takeout drinks window, milk tea lemon tea and coffee cups on counter, staff sealing cups, chalkboard menu' },
  { id: 'biz-flower-plant', subject: 'a charming flower and plant shop, stepped flower rack, buckets of fresh flowers, green plant wall, bouquets wrapped' },
  { id: 'biz-fruit-cut', subject: 'a fresh fruit cut display stand, colorful cut fruit boxes, fruit jelly and plum drink, refrigerated showcase, vibrant' },
  { id: 'biz-repair-convenience', subject: 'a small repair and convenience stand, shoe repair tools and key cutting machine on workbench, alteration and parcel drop-off' },
  { id: 'biz-express-service', subject: 'a community express parcel pickup station, shelves of packages, pickup counter with service desk, residents collecting parcels' },
  { id: 'biz-phone-repair', subject: 'a phone repair shop, wall of phone cases and accessories, repair workbench with tools and microscopes, technician at work' },
  { id: 'biz-laundry-dropoff', subject: 'a laundry and shoe cleaning drop-off front desk, garment sample display, counter with clothing racks, clean bright' },
  { id: 'biz-print-photo', subject: 'a community print and copy photo studio, printers and copy machines, ID photo backdrop, paper and binding samples' },
  { id: 'biz-hardware-repair', subject: 'a small hardware store, wall of tools light bulbs switches locks and pipes, repair order desk, warm practical' },
  { id: 'biz-secondhand-consignment', subject: 'a second-hand consignment shop, shelves of used small appliances books toys and cleaned clothes, registration desk' },
  { id: 'biz-curtain-textile', subject: 'a curtain and home textile sample showroom, wall of curtain and wallpaper swatches, measuring table and sample albums' },
  { id: 'biz-health-kiosk', subject: 'a community health kiosk, blood pressure and blood sugar testing area, massage chair, health product display cabinet, elder customers' },
  { id: 'biz-pet-supplies', subject: 'a pet supplies shop, display of cat treats freeze-dried treats leashes and toys, small dryer making homemade pet snacks' },
  { id: 'biz-kids-stationery', subject: 'a children stationery and toy snack shop, colorful display wall of stationery and blind boxes, snack cabinet, kids after school' },
  { id: 'biz-mahjong-tea-snack', subject: 'a tea and snack takeout counter serving a mahjong parlor, tea cups lemon coffee, sunflower seeds peanuts fruit plates, delivery basket' },
  { id: 'biz-book-coffee', subject: 'a cozy second-hand book and coffee shop, wall of bookshelves, coffee takeout window, reading stools, warm atmosphere' },
  { id: 'biz-mother-baby', subject: 'a mother and baby supplies shop, display of diapers wipes toys and picture books, consultation desk, warm pastel tones' },
  // 页面背景
  { id: 'bg-brands', subject: 'a lively street row of diverse small shopfronts at dusk, glowing signs and warm windows, people walking, cinematic wide view' },
  { id: 'bg-franchise', subject: 'a bright welcoming modern small business shop interior with open glass door, warm light, clean counters, inviting' },
  { id: 'bg-rotate', subject: 'a small shopfront being refreshed at dawn, fresh clean facade and new signage being installed, sense of new beginning' }
];

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function generateOne(prompt, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + API_KEY },
        body: JSON.stringify({ model: MODEL, prompt, size: '2K', response_format: 'url', watermark: false })
      });
      const data = await res.json();
      if (!data.data || !data.data[0] || !data.data[0].url) {
        throw new Error('API error: ' + JSON.stringify(data).slice(0, 200));
      }
      return data.data[0].url;
    } catch (e) {
      console.log('  重试 ' + (i + 1) + '/' + retries + ': ' + e.message);
      if (i === retries - 1) throw e;
      await sleep(2000);
    }
  }
}

async function download(url, file) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('download HTTP ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(file, buf);
  return buf.length;
}

(async () => {
  const pending = TASKS.filter(t => !t.reuse);
  let done = 0;
  const errors = [];
  const CONCURRENCY = 3;
  const queue = [...pending];
  async function worker() {
    while (queue.length) {
      const t = queue.shift();
      const out = path.join(OUT, t.id + '.jpg');
      if (fs.existsSync(out) && fs.statSync(out).size > 10000) {
        console.log('跳过(已存在): ' + t.id);
        done++; continue;
      }
      console.log('生成 [' + (done + 1) + '/' + TASKS.length + ']: ' + t.id);
      try {
        const url = await generateOne(STYLE + t.subject);
        const size = await download(url, out);
        console.log('  完成 ' + t.id + ' (' + (size / 1024).toFixed(0) + 'KB)');
      } catch (e) {
        console.log('  失败 ' + t.id + ': ' + e.message);
        errors.push(t.id);
      }
      done++;
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  // 复用首页便利店图给社区微便利业态
  const reuse = path.join(OUT, 'biz-community-mini-mart.jpg');
  const src = path.join(OUT, 'hero-storefront.jpg');
  if (!fs.existsSync(reuse) && fs.existsSync(src)) fs.copyFileSync(src, reuse);

  console.log('\n===== 完成 =====');
  console.log('成功: ' + (TASKS.length - errors.length) + '/' + TASKS.length);
  if (errors.length) console.log('失败: ' + errors.join(', '));
})();
