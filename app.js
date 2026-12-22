/* Punktum Webapp – gemeinsame Hilfsfunktionen für alle Seiten. */

const PUNKTUM_URL = 'https://vukqaknzhuusaalxqmck.supabase.co';
const PUNKTUM_ANON_KEY = 'sb_publishable_AMVviuKFdCbIzWjETQZE1w_WF0uSXz7';

const punktumClient = window.supabase.createClient(PUNKTUM_URL, PUNKTUM_ANON_KEY);

const STAMP_SHAPES = { circle: 'Kreis', square: 'Quadrat', diamond: 'Raute', star: 'Stern', heart: 'Herz' };
const STAMP_GLYPHS = {
  circle:  { empty: '○', filled: '●' },
  square:  { empty: '◻', filled: '◼' },
  diamond: { empty: '◇', filled: '◆' },
  star:    { empty: '☆', filled: '★' },
  heart:   { empty: '♡', filled: '♥' },
};

function stampGlyph(shape, filled) {
  const pair = STAMP_GLYPHS[shape] || STAMP_GLYPHS.circle;
  return filled ? pair.filled : pair.empty;
}

function renderStampGrid(required, filled, shape) {
  let html = '';
  for (let i = 0; i < required; i++) {
    const isFilled = i < filled;
    html += `<span class="punktum-stamp${isFilled ? ' is-filled' : ''}">${stampGlyph(shape, isFilled)}</span>`;
  }
  return html;
}

const DESIGN_PRESET_COLORS = {
  circle:  [['Klassik Karamell', '#B5730E'], ['Espresso', '#5B3A21'], ['Himmelblau', '#3E7CB1'], ['Terrakotta', '#BF5B3F']],
  square:  [['Waldgrün', '#3B6E4F'], ['Anthrazit', '#3A3F44'], ['Senfgelb', '#C9A227'], ['Olive', '#6B6E3A']],
  diamond: [['Ozeanblau', '#1C6E8C'], ['Flieder', '#9B7EDE'], ['Türkis', '#2A9D8F'], ['Petrol', '#1B4F5C']],
  star:    [['Minzgrün', '#4FB286'], ['Sonnenuntergang', '#E07A3E'], ['Honiggold', '#D9A441'], ['Koralle', '#E0654F']],
  heart:   [['Lavendel', '#8D7FD1'], ['Beerenrot', '#A13D63'], ['Kirschrot', '#B3304C'], ['Rosé', '#D98A97']],
};

function designPresets() {
  const presets = [];
  Object.keys(DESIGN_PRESET_COLORS).forEach((shape) => {
    DESIGN_PRESET_COLORS[shape].forEach(([name, color]) => {
      presets.push({ name, color, shape });
    });
  });
  return presets;
}

/* ---- Foto-Karten-Design (Stempelkarte mit Hintergrundbild) ---- */
const PHOTO_CARD_THEMES = [
  { name: 'Barbershop', image: 'https://images.unsplash.com/photo-1672642150228-3fcd5826ec26?auto=format&fit=crop&w=1000&q=70', color: '#2B241C', icon: '✂️' },
  { name: 'Pizzeria', image: 'https://images.unsplash.com/photo-1762631176795-d500f0472051?auto=format&fit=crop&w=1000&q=70', color: '#BF5B3F', icon: '🍕' },
  { name: 'Café & Rösterei', image: 'https://images.unsplash.com/photo-1741993677058-5226a486347a?auto=format&fit=crop&w=1000&q=70', color: '#5B3A21', icon: '☕' },
  { name: 'Burger', image: 'https://images.unsplash.com/photo-1626111740066-e595bce778f0?auto=format&fit=crop&w=1000&q=70', color: '#8A2E1D', icon: '🍔' },
  { name: 'Bäckerei', image: 'https://images.unsplash.com/photo-1549438247-223f2db1dd29?auto=format&fit=crop&w=1000&q=70', color: '#A9772E', icon: '🥐' },
  { name: 'Blumenladen', image: 'https://images.unsplash.com/photo-1575081838238-d06e716afa28?auto=format&fit=crop&w=1000&q=70', color: '#A13D63', icon: '💐' },
  { name: 'Nagelstudio', image: 'https://images.unsplash.com/photo-1457972729786-0411a3b2b626?auto=format&fit=crop&w=1000&q=70', color: '#9B7EDE', icon: '💅' },
  { name: 'Autopflege', image: 'https://images.unsplash.com/photo-1652454420939-c4a80fe071c5?auto=format&fit=crop&w=1000&q=70', color: '#1C6E8C', icon: '🚗' },
  { name: 'Yoga & Fitness', image: 'https://images.unsplash.com/photo-1694678505383-676d78ea3b96?auto=format&fit=crop&w=1000&q=70', color: '#3B6E4F', icon: '🧘' },
  { name: 'Bar & Cocktails', image: 'https://images.unsplash.com/photo-1764111585854-e447928a6eeb?auto=format&fit=crop&w=1000&q=70', color: '#3A3F44', icon: '🍹' },
];

const STAMP_ICON_CHOICES = ['⭐', '✂️', '🍕', '☕', '🍔', '🥐', '💐', '💅', '🚗', '🧘', '🍹', '❤️', '🎉', '🍰', '🐾', '📍'];

function renderPhotoCardHtml(c) {
  const required = c.stamps_required;
  const stamps = Math.min(c.stamps, required);
  const complete = c.stamps >= required;
  const icon = c.card_stamp_icon || '⭐';
  const bg = c.card_bg_image || PHOTO_CARD_THEMES[0].image;

  let grid = '';
  for (let i = 0; i < required; i++) {
    const filled = i < stamps;
    grid += `<span class="punktum-pc-stamp${filled ? ' is-filled' : ''}">${escapeHtml(icon)}</span>`;
  }

  return `
    <div class="punktum-pc-card" style="--pc-bg:url('${encodeURI(bg)}');--pc-accent:${escapeHtml(c.color || '#B5730E')}">
      <div class="punktum-pc-header">
        <div class="punktum-pc-shop">${escapeHtml(c.shop_name)}</div>
        <div class="punktum-pc-name-wrap"><div class="punktum-pc-label">Name</div><div class="punktum-pc-name">${escapeHtml(c.name)}</div></div>
      </div>
      <div class="punktum-pc-photo">
        <div class="punktum-pc-stampgrid">${grid}</div>
      </div>
      <div class="punktum-pc-footer">
        <div><div class="punktum-pc-label">Belohnung</div><div class="punktum-pc-value">${escapeHtml(c.reward_text || 'Prämie')}</div></div>
        <div><div class="punktum-pc-label">Powered by</div><div class="punktum-pc-value">Punktum</div></div>
        <div><div class="punktum-pc-label">Fortschritt</div><div class="punktum-pc-value">${complete ? 'Fertig!' : `${stamps} von ${required}`}</div></div>
      </div>
    </div>
  `;
}

const VCARD_LAYOUTS = { classic: 'Klassisch', banner: 'Banner', minimal: 'Minimal', framed: 'Akzent-Rahmen', dark: 'Dunkel' };
const VCARD_COLORS = [
  ['Karamell', '#B5730E'], ['Ozeanblau', '#1C6E8C'], ['Beerenrot', '#A13D63'], ['Waldgrün', '#3B6E4F'],
  ['Anthrazit', '#3A3F44'], ['Flieder', '#9B7EDE'], ['Terrakotta', '#BF5B3F'],
];

function vcardPresets() {
  const presets = [];
  Object.keys(VCARD_LAYOUTS).forEach((layout) => {
    VCARD_COLORS.forEach(([name, color]) => {
      presets.push({ name: `${name} · ${VCARD_LAYOUTS[layout]}`, color, layout });
    });
  });
  return presets;
}

function hexToRgbChannels(hex) {
  if (!hex) return '181, 115, 14';
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '181, 115, 14';
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

/* Ermittelt automatisch gut lesbare Schriftfarbe (schwarz oder weiß) für eine
   beliebige Hintergrundfarbe – wichtig, damit z. B. Buttons bei Angeboten auf
   der Visitenkarte/Anmeldeseite lesbar bleiben, egal welche Akzentfarbe der
   Laden gewählt hat (helle Farben brauchen dunkle Schrift und umgekehrt). */
function readableTextColor(hex) {
  if (!hex) return '#FFFFFF';
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#FFFFFF';
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? '#241C12' : '#FFFFFF';
}

function qrUrl(data, size) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}

function escapeHtml(str) {
  return String(str == null ? '' : str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function baseUrl() {
  return window.location.href.replace(/[a-z0-9_-]+\.html(\?.*)?(#.*)?$/i, '');
}

function linkRow(label, url) {
  return `<div style="display:flex;align-items:center;gap:10px;justify-content:space-between;padding:10px 0;border-top:1px solid var(--border)">
    <div style="min-width:0"><div style="font-size:13px;color:var(--muted)">${escapeHtml(label)}</div><div style="font-size:13.5px;word-break:break-all">${escapeHtml(url)}</div></div>
    <button class="punktum-btn small secondary" data-copy="${escapeHtml(url)}" type="button">Kopieren</button>
  </div>`;
}

async function callManageUsers(action, payload) {
  const { data: { session } } = await punktumClient.auth.getSession();
  if (!session) throw new Error('Nicht angemeldet.');
  const resp = await fetch(`${PUNKTUM_URL}/functions/v1/manage-users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify({ action, ...payload }),
  });
  let json;
  try { json = await resp.json(); } catch (e) { json = {}; }
  if (!resp.ok) {
    const map = {
      forbidden: 'Dafür fehlt dir die Berechtigung.',
      shop_not_found: 'Laden nicht gefunden.',
      missing_fields: 'Bitte alle Felder ausfüllen.',
      cannot_delete_self: 'Du kannst dein eigenes Konto nicht löschen.',
      last_super_admin: 'Das ist das letzte Super-Admin-Konto – es kann nicht gelöscht werden.',
      admin_not_found: 'Admin-Konto nicht gefunden.',
    };
    throw new Error(map[json.error] || json.error || 'Unbekannter Fehler.');
  }
  return json;
}

async function getActiveCampaigns(shopId) {
  const nowIso = new Date().toISOString();
  const { data } = await punktumClient.from('campaigns').select('*')
    .eq('shop_id', shopId).eq('active', true).lte('starts_at', nowIso).gte('ends_at', nowIso);
  return data || [];
}

function applyReward(stamps, rewards, required) {
  let s = stamps, r = rewards;
  while (s >= required) { s -= required; r += 1; }
  return { stamps: s, rewards };
}

async function stampCustomer(shop, customer, actorId, delta) {
  if (delta <= 0) {
    const stamps = Math.max(0, customer.stamps + delta);
    await punktumClient.from('customers').update({ stamps }).eq('id', customer.id);
    await punktumClient.from('log').insert({ customer_id: customer.id, type: 'adjust', actor_user_id: actorId });
    return { multiplier: 1, bonusTitles: [] };
  }

  const campaigns = await getActiveCampaigns(shop.id);
  const multiplierCampaigns = campaigns.filter((c) => c.type === 'multiplier').sort((a, b) => b.multiplier - a.multiplier);
  const multiplier = multiplierCampaigns.length ? multiplierCampaigns[0].multiplier : 1;
  const stampsToAdd = delta * multiplier;

  let res = applyReward(customer.stamps + stampsToAdd, customer.rewards_redeemed, shop.stamps_required);
  await punktumClient.from('customers').update({
    stamps: res.stamps, rewards_redeemed: res.rewards, last_visit: new Date().toISOString(),
  }).eq('id', customer.id);
  await punktumClient.from('log').insert({
    customer_id: customer.id, type: 'stamp', actor_user_id: actorId,
    note: multiplier > 1 ? `${multiplier}x Kampagne: ${multiplierCampaigns[0].title}` : null,
  });

  const bonusTitles = [];
  const visitCampaigns = campaigns.filter((c) => c.type === 'visit_bonus');
  for (const c of visitCampaigns) {
    const { count } = await punktumClient.from('log').select('id', { count: 'exact', head: true })
      .eq('customer_id', customer.id).eq('type', 'stamp').gte('created_at', c.starts_at).lte('created_at', c.ends_at);
    if ((count || 0) >= c.visit_threshold) {
      const { error: bonusErr } = await punktumClient.from('campaign_bonus').insert({ campaign_id: c.id, customer_id: customer.id });
      if (!bonusErr) {
        const { data: fresh } = await punktumClient.from('customers').select('stamps,rewards_redeemed').eq('id', customer.id).single();
        const res2 = applyReward(fresh.stamps + c.bonus_stamps, fresh.rewards_redeemed, shop.stamps_required);
        await punktumClient.from('customers').update({ stamps: res2.stamps, rewards_redeemed: res2.rewards }).eq('id', customer.id);
        await punktumClient.from('log').insert({ customer_id: customer.id, type: 'bonus', actor_user_id: actorId, note: `Besuchs-Bonus: ${c.title}` });
        bonusTitles.push(c.title);
      }
    }
  }

  return { multiplier, bonusTitles };
}

function randomCode(len) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function giftcardCode() {
  return `${randomCode(4)}-${randomCode(4)}`;
}

function dutchCurrentPrice(offer) {
  const total = Math.max(1, (new Date(offer.ends_at) - new Date(offer.created_at)) / 1000);
  const elapsed = Math.max(0, (Date.now() - new Date(offer.created_at)) / 1000);
  const fraction = Math.min(1, elapsed / total);
  const price = offer.start_price - (offer.start_price - offer.min_price) * fraction;
  return Math.max(offer.min_price, Math.round(price * 100) / 100);
}

function fmtMoney(n) {
  return Number(n || 0).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(iso) {
  if (!iso) return '–';
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function fmtDateTime(iso) {
  if (!iso) return '–';
  return new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function renderWhitelabelFooter() {
  try {
    const { data } = await punktumClient.from('platform_settings')
      .select('whitelabel_footer_enabled, whitelabel_footer_text').eq('id', 1).maybeSingle();
    if (!data || !data.whitelabel_footer_enabled || !data.whitelabel_footer_text) return;
    const root = document.getElementById('root');
    if (!root) return;
    const footer = document.createElement('p');
    footer.className = 'punktum-whitelabel-footer';
    footer.textContent = data.whitelabel_footer_text;
    root.appendChild(footer);
  } catch (e) { /* Footer ist rein kosmetisch – bei Fehlern einfach weglassen. */ }
}

async function requireShopSession(redirectTo) {
  const { data: { session } } = await punktumClient.auth.getSession();
  if (!session) {
    window.location.href = redirectTo || 'index.html';
    return null;
  }
  const { data: profile, error } = await punktumClient
    .from('profiles').select('*').eq('id', session.user.id).maybeSingle();
  if (error || !profile) {
    window.location.href = redirectTo || 'index.html';
    return null;
  }
  return { session, profile };
}
