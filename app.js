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
