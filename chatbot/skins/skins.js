// Mostrador: apariencias intercambiables ("skins").
// Cada persona elige la suya en el menú → Estilo; queda guardada en este dispositivo.
// Una apariencia es solo una hoja de estilos (skins/<archivo>.css) que se aplica sobre la pantalla de siempre:
// no cambia cómo funciona nada. Para agregar otra: sumarla en SKINS y crear su archivo .css.
(function () {
  const BASE = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");
  const VER = "28"; // subir al cambiar los .css para que los teléfonos no usen la copia vieja
  const SKINS = {
    clasica: { nombre: "Clásica", desc: "El diseño de siempre de Mostrador", muestra: ["#F2F5F7", "#16202A", "#0D7A64"] },
    wa: { nombre: "Estilo WhatsApp", desc: "Listas, colores y barra de abajo como en WhatsApp", css: "whatsapp.css", muestra: ["#FFFFFF", "#111B21", "#1DAB61"], barra: ["#FFFFFF", "#111B21"] },
    ig: { nombre: "Estilo Instagram", desc: "Barra flotante con iconos, globitos con lo pendiente y menú de tres rayitas", css: "instagram.css", muestra: ["#FFFFFF", "#000000", "#0095F6"], barra: ["#FFFFFF", "#000000"],
      // Barra flotante solo con iconos (sin «Más»: el menú son las tres rayitas de arriba) y globitos con lo pendiente
      principales: [["hoy"], ["preguntas", "bandeja"], ["mensajes"], ["despacho"], ["devoluciones"]], sinMas: true, globos: true, riel: true },
  };
  const CLAVE = "mostrador_skin";
  const leer = () => { try { const v = localStorage.getItem(CLAVE); return SKINS[v] ? v : "clasica"; } catch { return "clasica"; } };
  let actual = leer();

  function aplicar(id) {
    actual = SKINS[id] ? id : "clasica";
    const raiz = document.documentElement;
    if (actual === "clasica") raiz.removeAttribute("data-skin"); else raiz.setAttribute("data-skin", actual);
    for (const [k, s] of Object.entries(SKINS)) {
      if (!s.css) continue;
      let l = document.getElementById("skin-" + k);
      if (k === actual && !l) {
        l = document.createElement("link"); l.id = "skin-" + k; l.rel = "stylesheet"; l.href = BASE + s.css + "?v=" + VER;
        (document.head || raiz).appendChild(l);
      }
      if (l) l.disabled = k !== actual;
    }
    // Color de la barra del teléfono
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) { m.dataset.orig ??= m.content; const cb = SKINS[actual].barra; m.content = cb ? (oscuro() ? cb[1] : cb[0]) : m.dataset.orig; }
    if (document.body) barra();
    // Las pantallas que miden el alto (el chat) se vuelven a acomodar con el estilo nuevo
    setTimeout(() => { try { window.dispatchEvent(new Event("resize")); } catch {} }, 350);
  }
  const oscuro = () => { const t = document.documentElement.getAttribute("data-theme"); return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; };
  aplicar(actual);

  // Estilos de la hoja "Estilo" (valen para todos los estilos: usan los colores de la que esté puesta)
  const est = document.createElement("style");
  est.textContent = `.skin-velo{position:fixed;inset:0;z-index:300;background:rgba(10,16,22,.45);display:flex;align-items:center;justify-content:center;padding:16px}
.skin-hoja{background:var(--sup);color:var(--tinta);width:min(440px,100%);border-radius:var(--r-l,18px);padding:18px 18px 16px;box-shadow:0 10px 40px rgba(0,0,0,.25)}
.skin-asa{display:none;width:36px;height:4px;border-radius:2px;background:var(--linea);margin:0 auto 12px}
.skin-hoja h2{margin:0;font-size:20px}.skin-hoja>p{margin:4px 0 14px;color:var(--piz);font-size:14px}
.skin-ops{display:grid;gap:10px}
.skin-op{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:14px;align-items:center;padding:12px;border-radius:14px;border:2px solid var(--linea);background:var(--sup)}
.skin-op.on{border-color:var(--pino);background:var(--pino-2)}.skin-op:focus-visible{outline:2px solid var(--cielo);outline-offset:2px}
.skin-mu{width:58px;height:58px;border-radius:12px;flex:none;border:1px solid var(--linea);position:relative;overflow:hidden}
.skin-mu i{position:absolute;left:8px;height:6px;border-radius:3px;width:34px;top:12px}.skin-mu i+i{top:24px;width:24px}
.skin-mu b{position:absolute;right:7px;bottom:7px;width:18px;height:18px;border-radius:50%}
.skin-tx{flex:1;min-width:0}.skin-tx b{display:block;font-size:16px}.skin-tx span{display:block;color:var(--piz);font-size:13.5px;line-height:1.35}
.skin-rd{width:20px;height:20px;border-radius:50%;border:2px solid var(--piz);flex:none;box-sizing:border-box}
.skin-op.on .skin-rd{border-color:var(--pino);background:var(--pino);box-shadow:inset 0 0 0 3px var(--sup)}
.skin-listo{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;text-align:center;margin-top:14px;padding:11px;border-radius:12px;background:var(--pino);color:var(--sobre-pino);font-weight:700}
@media (max-width:720px){.skin-velo{align-items:flex-end;padding:0}.skin-hoja{border-radius:20px 20px 0 0;padding-bottom:calc(16px + env(safe-area-inset-bottom))}.skin-asa{display:block}}`;
  (document.head || document.documentElement).appendChild(est);

  // ---------- Elegir la apariencia ----------
  function elegir() {
    document.getElementById("skinVelo")?.remove();
    const v = document.createElement("div");
    v.id = "skinVelo"; v.className = "skin-velo";
    v.innerHTML = `<div class="skin-hoja" role="dialog" aria-modal="true" aria-labelledby="skinTit">
      <div class="skin-asa" aria-hidden="true"></div>
      <h2 id="skinTit">Estilo</h2>
      <p>Cambia solo cómo se ve la app en este dispositivo. Todo funciona igual.</p>
      <div class="skin-ops">${Object.entries(SKINS).map(([k, s]) => `<button type="button" class="skin-op ${k === actual ? "on" : ""}" data-skin="${k}" aria-pressed="${k === actual}">
        <span class="skin-mu" aria-hidden="true" style="background:${s.muestra[0]}"><i style="background:${s.muestra[1]}"></i><i style="background:${s.muestra[1]};opacity:.35"></i><b style="background:${s.muestra[2]}"></b></span>
        <span class="skin-tx"><b>${s.nombre}</b><span>${s.desc}</span></span><span class="skin-rd" aria-hidden="true"></span></button>`).join("")}</div>
      <button type="button" class="skin-listo">Listo</button></div>`;
    document.body.appendChild(v);
    const cerrar = () => v.remove();
    v.onclick = (e) => {
      if (e.target === v || e.target.closest(".skin-listo")) return cerrar();
      const b = e.target.closest("[data-skin]"); if (!b) return;
      try { localStorage.setItem(CLAVE, b.dataset.skin); } catch {}
      aplicar(b.dataset.skin);
      v.querySelectorAll("[data-skin]").forEach((x) => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
    };
    v.onkeydown = (e) => { if (e.key === "Escape") cerrar(); };
    v.querySelector(".skin-op.on")?.focus();
  }
  function ponerBoton() {
    const pie = document.querySelector(".riel-pie");
    if (!pie || document.getElementById("skinBtn")) return;
    const b = document.createElement("button");
    b.type = "button"; b.id = "skinBtn"; b.className = "btn lin chico"; b.textContent = "Estilo";
    b.onclick = () => { document.getElementById("riel")?.classList.remove("abierto"); elegir(); };
    const tema = document.getElementById("tema");
    tema ? tema.insertAdjacentElement("afterend", b) : pie.appendChild(b);
  }

  // ---------- Barra de abajo (en los estilos que la traen, en el teléfono) ----------
  // Copia los botones del menú: tocar uno es tocar el del menú, así que la app hace exactamente lo mismo.
  const PRINCIPALES = [["mensajes"], ["preguntas", "bandeja"], ["despacho"], ["devoluciones"], ["chat"]];
  const ICONOS = {
    mensajes: '<path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    preguntas: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
    despacho: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
    devoluciones: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    hoy: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    bandeja: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
    oportunidades: '<path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.7 4.5 3.5 4.5 1.8 4.5 3.5-2 3-4.5 3-4.5-1.3-4.5-3"/>',
    calendario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    facturacion: '<path d="M7 3h10v18l-2.5-2-2.5 2-2.5-2L7 21z"/><path d="M10 8h4M10 12h4"/>',
    rentabilidad: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    rent_compras: '<path d="M4 7h16l-1.5 9h-13z"/><path d="M4 7 3 3H1M9 20h.01M17 20h.01"/>',
    equipo: '<circle cx="9" cy="9" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3.5 3.5 0 0 1 0 7M18 20a6 6 0 0 0-2-4.5"/>',
    cuentas: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    punto: '<circle cx="12" cy="12" r="3" fill="currentColor"/>',
    mas: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
  };
  // Color de cada sección en los globitos
  const COLOR = { hoy: "#111827", oportunidades: "#F59E0B", preguntas: "#8B5CF6", bandeja: "#8B5CF6", mensajes: "#0095F6", despacho: "#FF7A1A", devoluciones: "#FF3040",
    facturacion: "#16A34A", rentabilidad: "#0EA5A4", rent_compras: "#D97706", equipo: "#6366F1", cuentas: "#64748B", chat: "#EC4899", calendario: "#EF4444" };
  const irA = (t) => { const b = document.querySelector(`#nav > button[data-t="${t}"]`) ?? document.querySelector(`#nav button[data-t="${t}"]`);
    if (!b) return; if (typeof window.navIr === "function") window.navIr(b); else b.click(); try { scrollTo(0, 0); } catch {} };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[k] ?? ICONOS.punto}</svg>`;
  let firma = "";
  function barra() {
    let el = document.getElementById("skinBarra");
    const nav = document.getElementById("nav");
    if (!SKINS[actual].barra || !nav || !nav.children.length) { if (el) el.remove(); firma = ""; document.getElementById("skinGlo")?.remove(); firmaG = ""; document.getElementById("skinRiel")?.remove(); firmaR = ""; return; }
    const bts = [...nav.querySelectorAll("button[data-t]")].filter((b) => !b.classList.contains("off"));
    const usados = new Set(), items = [];
    const sk = SKINS[actual];
    for (const alt of (sk.principales ?? PRINCIPALES)) {
      const b = bts.find((x) => alt.includes(x.dataset.t));
      if (b && items.length < (sk.sinMas ? 5 : 4)) { items.push({ b, ic: alt[0] }); usados.add(b); }
    }
    items.sort((a, b) => bts.indexOf(a.b) - bts.indexOf(b.b));
    const resto = bts.filter((b) => !usados.has(b));
    const n = (b) => Number(b.querySelector(".cuenta-n")?.textContent) || 0;
    const nuevas = (b) => b.querySelector(".cuenta-nueva") ? 1 : 0;
    const nombre = (b) => [...b.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join("").trim();
    const restoN = resto.reduce((x, b) => x + n(b), 0);
    const masOn = resto.some((b) => b.classList.contains("on"));
    const html = items.map(({ b, ic }) => `<button type="button" data-bt="${b.dataset.t}" title="${nombre(b)}" aria-label="${nombre(b)}" class="${b.classList.contains("on") ? "on" : ""}"><span class="sb-ic">${svg(ic)}${n(b) ? `<i class="sb-n">${n(b) > 99 ? "99+" : n(b)}</i>` : nuevas(b) ? `<i class="sb-p"></i>` : ""}</span><span class="sb-t">${nombre(b)}</span></button>`).join("")
      + (sk.sinMas ? "" : `<button type="button" data-bt="__mas" class="${masOn ? "on" : ""}"><span class="sb-ic">${svg("mas")}${restoN ? `<i class="sb-n">${restoN > 99 ? "99+" : restoN}</i>` : ""}</span><span class="sb-t">Más</span></button>`);
    const arriba = bts.filter((b) => !b.closest(".nav-sub"));
    globos(sk, arriba, n, nuevas, nombre); riel(sk, arriba, n, nuevas, nombre);
    if (html === firma && el) return;
    firma = html;
    if (!el) {
      el = document.createElement("nav"); el.id = "skinBarra"; el.className = "skin-barra"; el.setAttribute("aria-label", "Secciones");
      el.onclick = (e) => {
        const x = e.target.closest("[data-bt]"); if (!x) return;
        if (x.dataset.bt === "__mas") { document.getElementById("abrirRiel")?.click(); return; }
        irA(x.dataset.bt);
      };
      document.getElementById("app")?.appendChild(el);
    }
    el.innerHTML = html;
  }
  // Imágenes propias para los globitos (dibujos a color, 64x64). Una por sección; no usan fotos de la mercadería.
  const GLOBO_IMG = {
  hoy: '<rect width="64" height="64" fill="#BFE3FF"/><circle cx="48" cy="15" r="7" fill="#FFD34D"/><path d="M0 46h64v18H0z" fill="#7BC47F"/><path d="M14 44V30l18-14 18 14v14z" fill="#FFF4E0"/><path d="M10 31 32 13l22 18" stroke="#E4572E" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="27" y="33" width="10" height="13" rx="1.5" fill="#8B5E3C"/><rect x="17" y="33" width="6" height="6" fill="#8FD0FF"/><rect x="41" y="33" width="6" height="6" fill="#8FD0FF"/>',
  oportunidades: '<rect width="64" height="64" fill="#FFF1C9"/><ellipse cx="24" cy="48" rx="14" ry="5" fill="#E0A100"/><rect x="10" y="40" width="28" height="8" fill="#F5B800"/><ellipse cx="24" cy="40" rx="14" ry="5" fill="#FFD34D"/><rect x="10" y="32" width="28" height="8" fill="#F5B800"/><ellipse cx="24" cy="32" rx="14" ry="5" fill="#FFE27A"/><path d="M40 44c0-12 6-20 14-24" stroke="#2E9E5B" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M54 20c-8-1-12 3-12 9 7 1 12-3 12-9z" fill="#3DBE73"/><path d="M44 34c-5-3-9-1-10 4 5 2 9 0 10-4z" fill="#3DBE73"/>',
  preguntas: '<rect width="64" height="64" fill="#E9DDFF"/><path d="M10 14h30a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H26l-9 8v-8h-7a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="#8B5CF6"/><path d="M20 23a5 5 0 1 1 7 4.6c-1.5.7-2 1.5-2 3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="25" cy="35.5" r="1.9" fill="#fff"/><path d="M36 34h18a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-2v6l-7-6h-9a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z" fill="#fff"/><path d="M38 41h14M38 46h9" stroke="#8B5CF6" stroke-width="2.5" stroke-linecap="round"/>',
  mensajes: '<rect width="64" height="64" fill="#D6ECFF"/><path d="M14 24h36l-3 30H17z" fill="#0095F6"/><path d="M14 24h36l-1 8H15z" fill="#0B7AD1"/><path d="M23 26v-5a9 9 0 0 1 18 0v5" stroke="#0A4F8A" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M32 47c-7-4.5-9-8-6.5-11 2-2.2 5-1.2 6.5 1 1.5-2.2 4.5-3.2 6.5-1 2.5 3 .5 6.5-6.5 11z" fill="#fff"/>',
  despacho: '<rect width="64" height="64" fill="#FFE3CC"/><path d="M0 50h64v14H0z" fill="#F2C9A5"/><rect x="6" y="22" width="30" height="22" rx="2" fill="#FF7A1A"/><path d="M36 28h11l9 9v7H36z" fill="#2B3A4A"/><path d="M40 31h6l5 5H40z" fill="#9AD0FF"/><circle cx="17" cy="46" r="6" fill="#1F2933"/><circle cx="17" cy="46" r="2.5" fill="#D9DEE3"/><circle cx="46" cy="46" r="6" fill="#1F2933"/><circle cx="46" cy="46" r="2.5" fill="#D9DEE3"/><path d="M12 29h12M12 34h8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
  devoluciones: '<rect width="64" height="64" fill="#FFDDE1"/><path d="M12 28 32 18l20 10v20L32 58 12 48z" fill="#E7A36B"/><path d="M12 28l20 10 20-10" stroke="#B9753F" stroke-width="2.5" fill="none"/><path d="M32 38v20" stroke="#B9753F" stroke-width="2.5"/><path d="M12 28 32 18l20 10-20 10z" fill="#F3BE8C"/><path d="M24 12 16 6l8-6" transform="translate(6 4)" stroke="#FF3040" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 10h16a8 8 0 0 1 8 8" stroke="#FF3040" stroke-width="4" fill="none" stroke-linecap="round"/>',
  rent_compras: '<rect width="64" height="64" fill="#FBE7C6"/><rect x="8" y="10" width="48" height="3.5" fill="#8B5E3C"/><rect x="8" y="30" width="48" height="3.5" fill="#8B5E3C"/><rect x="8" y="50" width="48" height="3.5" fill="#8B5E3C"/><rect x="8" y="10" width="3.5" height="44" fill="#6F482B"/><rect x="52.5" y="10" width="3.5" height="44" fill="#6F482B"/><rect x="14" y="17" width="12" height="13" fill="#E7A36B"/><rect x="29" y="20" width="10" height="10" fill="#D97706"/><rect x="41" y="16" width="9" height="14" fill="#F3BE8C"/><rect x="14" y="38" width="10" height="12" fill="#D97706"/><rect x="27" y="36" width="13" height="14" fill="#E7A36B"/><rect x="43" y="40" width="7" height="10" fill="#F3BE8C"/><path d="M18 17v13M33 36v14" stroke="#B9753F" stroke-width="1.5"/>',
  facturacion: '<rect width="64" height="64" fill="#D3F3DF"/><path d="M18 8h28v48l-4.7-4-4.7 4-4.6-4-4.7 4-4.6-4-4.7 4z" fill="#fff"/><path d="M24 18h16M24 25h16M24 32h10" stroke="#9AA7B4" stroke-width="2.5" stroke-linecap="round"/><circle cx="44" cy="44" r="11" fill="#16A34A"/><path d="m39 44 3.5 3.500L49.5 40" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  rentabilidad: '<rect width="64" height="64" fill="#CFF3F1"/><rect x="10" y="38" width="9" height="16" rx="1.5" fill="#5EC9C6"/><rect x="23" y="30" width="9" height="24" rx="1.5" fill="#2FB3B0"/><rect x="36" y="22" width="9" height="32" rx="1.5" fill="#0EA5A4"/><rect x="49" y="14" width="9" height="40" rx="1.5" fill="#0B7F7E"/><path d="M8 28 22 18l10 5 18-15" stroke="#FF7A1A" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 7h9v9" stroke="#FF7A1A" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  equipo: '<rect width="64" height="64" fill="#DEE2FF"/><circle cx="16" cy="26" r="7" fill="#F2B38B"/><path d="M4 56c0-11 5-17 12-17s12 6 12 17z" fill="#F59E0B"/><circle cx="48" cy="26" r="7" fill="#C98A5E"/><path d="M36 56c0-11 5-17 12-17s12 6 12 17z" fill="#EC4899"/><circle cx="32" cy="22" r="9" fill="#E9A77C"/><path d="M16 60c0-14 7-22 16-22s16 8 16 22z" fill="#6366F1"/><path d="M23 20c1-7 6-9 10-8s7 4 8 9c-4-1-7-3-9-5-2 2-5 4-9 4z" fill="#3B2A1E"/>',
  cuentas: '<rect width="64" height="64" fill="#E3E8EF"/><path d="M32 14l3.5 5 6-1.5 1.5 6 6 1.5-1.5 6 5 3.5-5 3.5 1.5 6-6 1.5-1.5 6-6-1.5-3.5 5-3.5-5-6 1.5-1.5-6-6-1.5 1.5-6-5-3.5 5-3.5-1.5-6 6-1.5 1.5-6 6 1.500z" fill="#64748B" transform="translate(0 -2)"/><circle cx="32" cy="32.5" r="8" fill="#E3E8EF"/><circle cx="32" cy="32.5" r="3.5" fill="#0095F6"/>',
  chat: '<rect width="64" height="64" fill="#FFDDEB"/><path d="M8 14h32a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H22l-8 7v-7H8a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="#EC4899" transform="translate(4 0)"/><circle cx="20" cy="26" r="2.5" fill="#fff"/><circle cx="29" cy="26" r="2.5" fill="#fff"/><circle cx="38" cy="26" r="2.5" fill="#fff"/><path d="M30 42h22a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5v5l-6-5H30a5 5 0 0 1-5-5v-5a5 5 0 0 1 5-5z" fill="#fff" transform="translate(0 -4)"/>',
  calendario: '<rect width="64" height="64" fill="#FFE1DE"/><rect x="10" y="14" width="44" height="40" rx="5" fill="#fff"/><path d="M10 19a5 5 0 0 1 5-5h34a5 5 0 0 1 5 5v7H10z" fill="#EF4444"/><path d="M21 9v9M43 9v9" stroke="#7F1D1D" stroke-width="4" stroke-linecap="round"/><rect x="17" y="32" width="7" height="6" rx="1.5" fill="#E5E7EB"/><rect x="28.5" y="32" width="7" height="6" rx="1.5" fill="#E5E7EB"/><rect x="40" y="32" width="7" height="6" rx="1.5" fill="#EF4444"/><rect x="17" y="42" width="7" height="6" rx="1.5" fill="#E5E7EB"/><rect x="28.5" y="42" width="7" height="6" rx="1.5" fill="#E5E7EB"/>',
};
  GLOBO_IMG.bandeja = GLOBO_IMG.preguntas;
  let firmaG = "";
  function globos(sk, bts, n, nuevas, nombre) {
    let g = document.getElementById("skinGlo");
    // Solo las secciones donde hay algo para atender (el menú ya lleva a todas); sin pendientes, la fila no se muestra
    const pend = (b) => n(b) || nuevas(b) ? 1 : 0;
    // Computadora: la pila está siempre y se abre con todas las secciones (primero las que tienen algo pendiente). Celular: solo las pendientes.
    const ancha = typeof matchMedia === "function" && matchMedia("(min-width:961px)").matches;
    const lista = !sk.globos ? [] : ancha ? [...bts].sort((x, y) => pend(y) - pend(x)) : bts.filter(pend);
    if (!lista.length) { if (g) g.remove(); firmaG = ""; return; }
    // Cada sección con su imagen propia; si alguna no la tiene, su icono sobre gris
    const html = lista.map((b, i) => { const im = GLOBO_IMG[b.dataset.t];
      return `<button type="button" data-bt="${b.dataset.t}" style="--i:${i}" title="${nombre(b)}" class="${b.classList.contains("on") ? "on " : ""}${pend(b) ? "pd" : ""}"><span class="sg-c">${im ? `<svg class="sg-im" viewBox="0 0 64 64" aria-hidden="true">${im}</svg>` : svg(b.dataset.t)}${n(b) ? `<i>${n(b) > 99 ? "99+" : n(b)}</i>` : nuevas(b) ? `<i class="p"></i>` : ""}${!i && lista.length > 1 ? `<b class="sg-mas" aria-hidden="true">+${lista.length - 1}</b>` : ""}</span><span class="sg-t">${nombre(b)}</span></button>`; }).join("");
    if (html === firmaG && g) return;
    firmaG = html;
    if (!g) {
      g = document.createElement("div"); g.id = "skinGlo"; g.className = "skin-glo"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Pendientes");
      // Computadora: tocar el primer globito con la pila guardada la deja desplegada; con la pila desplegada, cualquiera lleva a su sección
      g.onclick = (e) => { const x = e.target.closest("[data-bt]"); if (!x) return;
        const pila = typeof matchMedia === "function" && matchMedia("(min-width:961px)").matches;
        if (pila && !g.classList.contains("abierta") && x === g.firstElementChild) { g.classList.add("abierta"); x.setAttribute("aria-expanded", "true"); return; }
        g.classList.remove("abierta"); irA(x.dataset.bt); };
      document.addEventListener("click", (e) => { if (!g.contains(e.target)) g.classList.remove("abierta"); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") g.classList.remove("abierta"); });
      const main = document.getElementById("main"); main?.parentNode.insertBefore(g, main);
    }
    g.innerHTML = html;
  }
  // Computadora: columna angosta de iconos que flota a la izquierda; las tres rayitas abren el menú completo
  let firmaR = "";
  function riel(sk, bts, n, nuevas, nombre) {
    let r = document.getElementById("skinRiel");
    if (!sk.riel || !bts.length) { if (r) r.remove(); firmaR = ""; return; }
    const bd = document.querySelector("#nhCamp1 .bd"), nNot = bd && !bd.hidden ? bd.textContent.trim() : "";
    const html = bts.map((b) => `<button type="button" data-bt="${b.dataset.t}" title="${nombre(b)}" aria-label="${nombre(b)}" class="${b.classList.contains("on") || b.classList.contains("abierta") || b.nextElementSibling?.querySelector?.(".on") ? "on" : ""}">${svg(b.dataset.t)}${n(b) ? `<i>${n(b) > 99 ? "99+" : n(b)}</i>` : nuevas(b) ? `<i class="p"></i>` : ""}</button>`).join("")
      + `<span class="sr-fin"></span><button type="button" data-sr="notif" title="Notificaciones" aria-label="Notificaciones"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>${nNot ? `<i>${nNot}</i>` : ""}</button>`
      + `<button type="button" class="ay-bt" title="Ayuda" aria-label="Ayuda">?</button><button type="button" class="yo-ft" title="Mi perfil" aria-label="Mi perfil"></button><button type="button" data-sr="menu" title="Menú" aria-label="Menú"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>`;
    if (html === firmaR && r) return;
    firmaR = html;
    if (!r) {
      r = document.createElement("nav"); r.id = "skinRiel"; r.className = "skin-riel"; r.setAttribute("aria-label", "Secciones");
      r.onclick = (e) => {
        const x = e.target.closest("[data-bt]"); if (x) return irA(x.dataset.bt);
        const y = e.target.closest("[data-sr]"); if (!y) return;
        if (y.dataset.sr === "menu") document.getElementById("riel")?.classList.toggle("abierto"); else document.getElementById("nhCamp1")?.click();
      };
      document.getElementById("app")?.appendChild(r);
    }
    r.innerHTML = html;
    try { window.pintarYoFoto?.(); } catch {}
  }
  function vigilar() {
    const nav = document.getElementById("nav");
    if (!nav) return;
    new MutationObserver(() => barra()).observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"], characterData: true });
    const camp = document.getElementById("nhCamp1");
    if (camp) new MutationObserver(() => { firma = ""; barra(); }).observe(camp, { childList: true, subtree: true, attributes: true, characterData: true });
    barra();
  }
  const listo = () => { ponerBoton(); vigilar(); aplicar(actual); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", listo); else listo();
  window.MOSTRADOR_SKINS = { elegir, aplicar, actual: () => actual };
})();
