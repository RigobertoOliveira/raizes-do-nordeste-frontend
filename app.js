/**
 * Aplicação Front-End — Rede "Raízes do Nordeste"
 * Multicanalidade (Web / App / Totem), cardápio dinâmico por unidade,
 * fidelização, pagamento externo desacoplado, KDS/Matriz e conformidade LGPD.
 */
(function () {
  const DATA = window.RAIZES_DATA;
  const STORAGE_KEY = "raizes_nordeste_state_v2";

  const ORDER_STEPS = [
    "Recebido",
    "Pagamento Confirmado",
    "Em Preparo",
    "Pronto para Retirada",
    "Entregue"
  ];

  const defaultState = {
    channel: "web",
    unitId: "recife-matriz",
    category: "Todos",
    search: "",
    cart: [], // { productId, qty }
    orderNotes: "",
    coupon: "",
    couponFeedback: null, // { type: "ok" | "error", text: string }
    selectedRewardId: null,
    lgpdBannerAccepted: false,
    user: null,
    activeOrder: null,
    opsUnitFilter: "all",
    opsChannelFilter: "all",
    auditCategoryFilter: "all",
    kitchenQueue: JSON.parse(JSON.stringify(DATA.initialKitchenQueue)),
    auditLogs: JSON.parse(JSON.stringify(DATA.auditLogs))
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return JSON.parse(JSON.stringify(defaultState));
      const merged = Object.assign(JSON.parse(JSON.stringify(defaultState)), JSON.parse(saved));
      merged.couponFeedback = null;
      return merged;
    } catch {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    try {
      const snapshot = Object.assign({}, state, { couponFeedback: null });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignora erro de quota em navegação privada
    }
  }

  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBRL(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function getUnit(unitId = state.unitId) {
    return DATA.units.find((u) => u.id === unitId) || DATA.units[0];
  }

  function getLoyaltyTier(points) {
    const tiers = [...DATA.loyaltyTiers].sort((a, b) => b.minPoints - a.minPoints);
    return tiers.find((t) => points >= t.minPoints) || DATA.loyaltyTiers[0];
  }

  function showToast(message, variant = "default") {
    const region = document.getElementById("toastRegion");
    if (!region) return;
    while (region.children.length >= 2) {
      region.firstElementChild.remove();
    }
    const item = document.createElement("div");
    item.className = `toast-item${variant !== "default" ? ` toast-${variant}` : ""}`;
    item.textContent = message;
    region.appendChild(item);
    setTimeout(() => {
      item.remove();
    }, 3000);
  }

  function addAuditLog(unitName, actor, action, category = "operacao") {
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    state.auditLogs.unshift({ time, unit: unitName, category, actor, action });
    if (state.auditLogs.length > 18) state.auditLogs.pop();
  }

  /* =========================================================
     ILUSTRAÇÕES SVG REGIONAIS (FALLBACK / ITENS COMPLEMENTARES)
     ========================================================= */
  function getMotifSvg(motif) {
    const icons = {
      cafe: `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true"><path d="M10 19h22v11a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9V19Z" stroke="currentColor" stroke-width="2.2"/><path d="M32 21h4a4 4 0 0 1 0 8h-4" stroke="currentColor" stroke-width="2.2"/><path d="M16 14c0-2.5 2-3 2-5.5M22 14c0-2.5 2-3 2-5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8 41h28" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
      bebida: `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true"><path d="M15 14h18l-2.5 25a2 2 0 0 1-2 1.8h-9a2 2 0 0 1-2-1.8L15 14Z" stroke="currentColor" stroke-width="2.2"/><path d="M16.5 23h15" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M27 14l4-7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
      milho: `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true"><ellipse cx="24" cy="24" rx="10" ry="15" stroke="currentColor" stroke-width="2.2"/><path d="M16 20h16M15 26h18M17 32h14M21 10v28M27 10v28" stroke="currentColor" stroke-width="1.6" stroke-opacity="0.7"/></svg>`,
      prato: `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true"><path d="M9 24h30a15 15 0 0 1-30 0Z" stroke="currentColor" stroke-width="2.2"/><path d="M14 20c2-4 5-6 10-6s8 2 10 6" stroke="currentColor" stroke-width="2"/><path d="M17 40h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
      bolo: `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true"><path d="M10 35V22l22-8 6 8v13H10Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 27h28M10 31h28" stroke="currentColor" stroke-width="1.8" stroke-opacity="0.75"/></svg>`,
      tapioca: `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true"><path d="M8 31c0-9.5 7.2-17 16-17s16 7.5 16 17H8Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 31c3-3 7-4.5 11-4.5s8 1.5 11 4.5" stroke="currentColor" stroke-width="1.8"/></svg>`
    };
    return icons[motif] || icons.prato;
  }

  /* =========================================================
     MULTICANALIDADE & NAVEGAÇÃO
     ========================================================= */
  function applyChannelUI() {
    document.body.classList.remove("channel-web", "channel-app", "channel-totem");
    document.body.classList.add(`channel-${state.channel}`);

    document.querySelectorAll(".channel-btn[data-channel]").forEach((btn) => {
      const isActive = btn.dataset.channel === state.channel;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    const subtitleMap = {
      web: "Plataforma Web • Retirada Rápida (Pick-up)",
      app: "App Mobile • Pedidos Antecipados e Clube Raízes",
      totem: "Totem de Autoatendimento • Toque Rápido"
    };
    document.getElementById("channelSubtitle").textContent = subtitleMap[state.channel];
    updateMobileCartBar();
  }

  function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.hidden = panel.id !== `tab-${tabName}`;
    });

    if (tabName === "status") renderOrderStatus();
    if (tabName === "loyalty") renderLoyalty();
    if (tabName === "ops") renderOps();
  }

  /* =========================================================
     UNIDADES, CAMPANHAS E CARDÁPIO
     ========================================================= */
  function renderUnits() {
    const select = document.getElementById("unitSelect");
    select.innerHTML = DATA.units
      .map((u) => `<option value="${u.id}" ${u.id === state.unitId ? "selected" : ""}>${u.name}</option>`)
      .join("");

    const unit = getUnit();
    const heroNote = document.getElementById("heroUnitNote");
    if (heroNote) {
      heroNote.textContent = `${unit.shortName} · Retirada estimada: ${unit.pickupEstimate}`;
    }

    document.getElementById("unitMeta").innerHTML = `
      <div class="meta-line">
        <span class="meta-highlight">${escapeHtml(unit.kitchenType)}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>Retirada: ${escapeHtml(unit.pickupEstimate)}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>${escapeHtml(unit.status)}</span>
      </div>
      <p class="unit-rules">${escapeHtml(unit.rules)}</p>
    `;
  }

  function renderCampaigns() {
    const strip = document.getElementById("campaignsStrip");
    strip.innerHTML = DATA.campaigns
      .map(
        (c) => `
      <article class="campaign-card">
        <div>
          <div class="campaign-kicker">${escapeHtml(c.badge)}</div>
          <h3>${escapeHtml(c.title)}</h3>
          <p>${escapeHtml(c.description)}</p>
        </div>
        ${
          c.coupon
            ? `<button type="button" class="btn btn-secondary btn-sm apply-coupon-btn" data-coupon="${c.coupon}">
                 Aplicar cupom ${c.coupon}
               </button>`
            : `<span class="campaign-auto-note">Ativo automaticamente em pedidos identificados</span>`
        }
      </article>`
      )
      .join("");
  }

  function renderCategories() {
    const categories = ["Todos", ...new Set(DATA.products.map((p) => p.category))];
    const container = document.getElementById("categoryChips");
    container.innerHTML = categories
      .map(
        (cat) => `
      <button type="button" class="chip ${state.category === cat ? "active" : ""}" data-cat="${escapeHtml(cat)}">
        ${escapeHtml(cat)}
      </button>`
      )
      .join("");
  }

  function renderMenu() {
    const grid = document.getElementById("menuGrid");
    const term = state.search.trim().toLowerCase();
    const unitId = state.unitId;

    const filtered = DATA.products.filter((p) => {
      const matchCat = state.category === "Todos" || p.category === state.category;
      const matchSearch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="alert alert-info">Nenhum item encontrado para "${escapeHtml(state.search)}".</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const stock = p.availability[unitId] ?? 0;
        const available = stock > 0;
        const inCart = state.cart.find((i) => i.productId === p.id);
        const cartQtyLabel = inCart ? ` (${inCart.qty})` : "";

        const mediaHtml = p.image
          ? `<img src="${p.image}" alt="${escapeHtml(p.imageAlt || p.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=&quot;product-motif&quot;><span class=&quot;product-motif-origin&quot;>${escapeHtml(p.origin || p.category)}</span></div>'" />`
          : `<div class="product-motif motif-${p.motif || "prato"}">
               ${getMotifSvg(p.motif)}
               <span class="product-motif-origin">${escapeHtml(p.origin || p.category)}</span>
             </div>`;

        return `
        <article class="product-card ${available ? "" : "unavailable"}">
          <div class="product-media">${mediaHtml}</div>
          <div class="product-body">
            <div>
              <div class="product-meta-row">
                <span class="${p.seasonal ? "product-tag-seasonal" : ""}">${escapeHtml(p.tag)}</span>
                <span aria-hidden="true">·</span>
                <span>Preparo ${escapeHtml(p.prepTime)}</span>
              </div>
              <h3 class="product-title">${escapeHtml(p.name)}</h3>
              <p class="product-desc">${escapeHtml(p.description)}</p>
              <div class="product-stock ${available ? "stock-ok" : "stock-out"}">
                ${available ? `Disponível (${stock} un.)` : "Indisponível nesta unidade"}
              </div>
            </div>
            <div class="product-footer">
              <span class="price">${formatBRL(p.price)}</span>
              <button
                type="button"
                class="btn btn-primary btn-sm add-cart-btn"
                data-id="${p.id}"
                aria-label="Adicionar ${escapeHtml(p.name)} ao carrinho"
                ${available ? "" : "disabled"}
              >
                ${available ? `+ Adicionar${cartQtyLabel}` : "Indisponível"}
              </button>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function updateHeaderControls() {
    const totalQty = state.cart.reduce((acc, item) => acc + item.qty, 0);
    document.getElementById("cartCount").textContent = String(totalQty);

    const authBtn = document.getElementById("authBtn");
    if (state.user) {
      authBtn.textContent = state.user.anonymous
        ? "Visitante"
        : `${state.user.name.split(" ")[0]} · ${state.user.points} pts`;
    } else {
      authBtn.textContent = "Entrar";
    }

    updateMobileCartBar();
  }

  function updateMobileCartBar() {
    const bar = document.getElementById("mobileCartBar");
    if (!bar) return;
    const totalQty = state.cart.reduce((acc, item) => acc + item.qty, 0);
    if (totalQty === 0) {
      bar.hidden = true;
      return;
    }
    const totals = calculateTotals();
    document.getElementById("mobileCartQty").textContent =
      totalQty === 1 ? "1 item no pedido" : `${totalQty} itens no pedido`;
    document.getElementById("mobileCartTotal").textContent = formatBRL(totals.total);
    bar.hidden = false;
  }

  /* =========================================================
     CARRINHO & PAGAMENTO EXTERNO DESACOPLADO
     ========================================================= */
  function addToCart(productId) {
    const product = DATA.products.find((p) => p.id === productId);
    if (!product) return;
    const stock = product.availability[state.unitId] ?? 0;
    const existing = state.cart.find((i) => i.productId === productId);
    const currentQty = existing ? existing.qty : 0;

    if (currentQty + 1 > stock) {
      showToast(`Estoque máximo atingido para "${product.name}" nesta unidade (${stock} un.).`, "error");
      return;
    }

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ productId, qty: 1 });
    }
    saveState();
    updateHeaderControls();
    renderMenu();
    showToast(`${product.name} adicionado ao carrinho.`, "success");
  }

  function validateAndApplyCoupon(rawCode) {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      state.coupon = "";
      state.couponFeedback = null;
      saveState();
      return;
    }
    const camp = DATA.campaigns.find((c) => c.coupon && c.coupon === code);
    if (!camp) {
      state.coupon = "";
      state.couponFeedback = {
        type: "error",
        text: `Cupom "${code}" não encontrado. Cupons ativos: RAIZES15 ou SAOJOAO10.`
      };
      showToast(`Cupom "${code}" inválido.`, "error");
      saveState();
      return;
    }
    state.coupon = code;
    state.couponFeedback = {
      type: "ok",
      text: `Cupom ${code} aplicado (${camp.discountPercent}% de desconto).`
    };
    showToast(`Cupom ${code} aplicado com sucesso.`, "success");
    saveState();
  }

  function calculateTotals() {
    const subtotal = state.cart.reduce((sum, item) => {
      const p = DATA.products.find((prod) => prod.id === item.productId);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);

    let couponDiscount = 0;
    const camp = DATA.campaigns.find((c) => c.coupon && c.coupon === state.coupon.toUpperCase());
    if (camp) {
      couponDiscount = subtotal * (camp.discountPercent / 100);
    }

    let loyaltyDiscount = 0;
    if (state.user && !state.user.anonymous) {
      const tier = getLoyaltyTier(state.user.points);
      loyaltyDiscount = subtotal * (tier.discountPercent / 100);
    }

    let rewardDiscount = 0;
    if (state.selectedRewardId && state.user && !state.user.anonymous) {
      const rew = DATA.rewards.find((r) => r.id === state.selectedRewardId);
      if (rew && state.user.points >= rew.cost) {
        rewardDiscount = Math.min(rew.discountValue, subtotal);
      }
    }

    const total = Math.max(0, subtotal - couponDiscount - loyaltyDiscount - rewardDiscount);
    return { subtotal, couponDiscount, loyaltyDiscount, rewardDiscount, total };
  }

  function openCartModal() {
    renderCartModal();
    document.getElementById("cartModal").classList.add("open");
  }

  function renderCartModal(paymentFeedbackHtml = "") {
    const body = document.getElementById("cartBody");
    if (state.cart.length === 0) {
      body.innerHTML = `
        ${paymentFeedbackHtml}
        <p>Seu carrinho está vazio. Escolha itens do cardápio da unidade <strong>${escapeHtml(getUnit().name)}</strong>.</p>
      `;
      return;
    }

    const totals = calculateTotals();
    const itemsHtml = state.cart
      .map((item) => {
        const p = DATA.products.find((prod) => prod.id === item.productId);
        if (!p) return "";
        return `
        <div class="cart-item-row">
          <div>
            <strong>${escapeHtml(p.name)}</strong><br />
            <small>${formatBRL(p.price)} cada</small>
          </div>
          <div class="cart-qty-controls">
            <button type="button" class="btn btn-secondary btn-sm qty-btn" data-id="${p.id}" data-delta="-1" aria-label="Diminuir quantidade de ${escapeHtml(p.name)}">-</button>
            <strong>${item.qty}</strong>
            <button type="button" class="btn btn-secondary btn-sm qty-btn" data-id="${p.id}" data-delta="1" aria-label="Aumentar quantidade de ${escapeHtml(p.name)}">+</button>
          </div>
        </div>`;
      })
      .join("");

    const couponFeedbackHtml = state.couponFeedback
      ? `<div class="inline-feedback ${state.couponFeedback.type}">${escapeHtml(state.couponFeedback.text)}</div>`
      : state.coupon
        ? `<div class="inline-feedback ok">Cupom ${escapeHtml(state.coupon)} ativo no pedido. <button type="button" class="btn btn-ghost btn-sm" id="removeCouponBtn" style="margin-left:6px;">Remover</button></div>`
        : "";

    body.innerHTML = `
      ${paymentFeedbackHtml}
      <div class="alert alert-info">
        Retirada em: <strong>${escapeHtml(getUnit().name)}</strong> (${escapeHtml(getUnit().pickupEstimate)})
      </div>
      ${itemsHtml}

      <div class="form-group" style="margin-top:14px;">
        <label for="orderNotesInput">Observações para a cozinha (opcional)</label>
        <textarea id="orderNotesInput" class="form-control" maxlength="160" placeholder="Ex: sem cebola, manteiga de garrafa à parte, café sem açúcar...">${escapeHtml(state.orderNotes)}</textarea>
      </div>

      <div class="form-group">
        <label for="couponInput">Cupom promocional (RAIZES15 ou SAOJOAO10)</label>
        <div class="inline-input-group">
          <input type="text" id="couponInput" class="form-control" value="${escapeHtml(state.coupon)}" placeholder="Digite o código do cupom" />
          <button type="button" class="btn btn-secondary" id="applyCouponInputBtn">Aplicar</button>
        </div>
        ${couponFeedbackHtml}
      </div>

      <div class="cart-summary-box">
        <div class="summary-row"><span>Subtotal</span><span>${formatBRL(totals.subtotal)}</span></div>
        ${totals.couponDiscount > 0 ? `<div class="summary-row discount"><span>Desconto cupom (${escapeHtml(state.coupon)})</span><span>-${formatBRL(totals.couponDiscount)}</span></div>` : ""}
        ${totals.loyaltyDiscount > 0 ? `<div class="summary-row discount"><span>Desconto Clube Raízes</span><span>-${formatBRL(totals.loyaltyDiscount)}</span></div>` : ""}
        ${totals.rewardDiscount > 0 ? `<div class="summary-row discount"><span>Recompensa resgatada</span><span>-${formatBRL(totals.rewardDiscount)}</span></div>` : ""}
        <div class="summary-row total">
          <span>Total a pagar</span><span>${formatBRL(totals.total)}</span>
        </div>
      </div>

      <div class="form-group">
        <label for="paymentMethod">Meio de pagamento (Gateway Externo)</label>
        <select id="paymentMethod" class="form-control">
          <option value="Pix (Gateway Externo)">Pix Instantâneo (QR Code Externo)</option>
          <option value="Cartão de Crédito (Tokenizado)">Cartão de Crédito (Ambiente Seguro Externo)</option>
          <option value="Vale-Refeição">Vale-Refeição</option>
        </select>
      </div>

      <div class="alert alert-info" style="font-size:0.82rem;">
        <strong>Arquitetura desacoplada (LGPD):</strong> Nenhum dado de cartão é coletado ou salvo neste front-end. O provedor externo processa a cobrança e retorna apenas a confirmação ou negativa.
      </div>

      <div style="display:grid;gap:8px;">
        <button type="button" class="btn btn-primary" id="paySuccessBtn">
          Solicitar pagamento externo (Simular aprovação)
        </button>
        <button type="button" class="btn btn-danger" id="payFailBtn">
          Simular falha / recusa do gateway externo
        </button>
      </div>
    `;
  }

  function processExternalPayment(shouldApprove) {
    if (!state.user) {
      if (state.channel === "totem") {
        state.user = {
          name: "Cliente Totem",
          email: "",
          cpfOrPhone: "",
          points: 0,
          consentTerms: true,
          consentMarketing: false,
          anonymous: true
        };
      } else {
        document.getElementById("cartModal").classList.remove("open");
        openAuthModal("Para finalizar pelo Web ou App, identifique-se ou continue no modo visitante.");
        return;
      }
    }

    const methodEl = document.getElementById("paymentMethod");
    const method = methodEl ? methodEl.value : "Pix (Gateway Externo)";
    const notesEl = document.getElementById("orderNotesInput");
    if (notesEl) state.orderNotes = notesEl.value.trim();

    const body = document.getElementById("cartBody");
    body.innerHTML = `
      <div class="alert alert-info">
        <strong>Conectando ao serviço de pagamento externo...</strong><br />
        Solicitação enviada via HTTPS/TLS para <em>${escapeHtml(method)}</em>. Aguardando retorno do gateway...
      </div>
    `;

    setTimeout(() => {
      if (!shouldApprove) {
        addAuditLog(getUnit().shortName, "Gateway Externo", `Pagamento recusado (${method})`, "pagamento");
        saveState();
        showToast("Pagamento não autorizado pelo gateway (EXT-402).", "error");
        renderCartModal(`
          <div class="alert alert-error">
            <strong>Pagamento não autorizado pelo serviço externo (Código EXT-402).</strong><br />
            Motivo: Transação recusada ou tempo limite excedido. Nenhum valor foi cobrado e seu carrinho foi mantido.
          </div>
        `);
        return;
      }

      const totals = calculateTotals();
      const orderId = "RDN-" + Math.floor(1050 + Math.random() * 8900);
      const itemsSummary = state.cart
        .map((i) => {
          const p = DATA.products.find((prod) => prod.id === i.productId);
          if (p) p.availability[state.unitId] = Math.max(0, (p.availability[state.unitId] ?? 0) - i.qty);
          return `${i.qty}x ${p ? p.name : i.productId}`;
        })
        .join(", ");

      let earnedPoints = 0;
      if (state.user && !state.user.anonymous) {
        if (state.selectedRewardId) {
          const rew = DATA.rewards.find((r) => r.id === state.selectedRewardId);
          if (rew) state.user.points = Math.max(0, state.user.points - rew.cost);
        }
        earnedPoints = Math.floor(totals.total) * 2;
        state.user.points += earnedPoints;
      }

      const newOrder = {
        id: orderId,
        channel: state.channel.toUpperCase(),
        unitId: state.unitId,
        unitName: getUnit().name,
        customer: state.user.anonymous ? "Pedido Anônimo (Totem)" : state.user.name,
        items: itemsSummary,
        notes: state.orderNotes,
        total: totals.total,
        paymentStatus: `Aprovado (${method})`,
        status: "Pagamento Confirmado",
        stepIndex: 1,
        pickupCode: Math.floor(100 + Math.random() * 899),
        earnedPoints,
        createdAt: new Date().toTimeString().slice(0, 5)
      };

      state.activeOrder = newOrder;
      state.kitchenQueue.unshift(newOrder);
      state.cart = [];
      state.orderNotes = "";
      state.coupon = "";
      state.couponFeedback = null;
      state.selectedRewardId = null;

      addAuditLog(
        getUnit().shortName,
        "Gateway Externo",
        `Pagamento ${orderId} aprovado (${formatBRL(totals.total)}) via ${method}`,
        "pagamento"
      );
      saveState();
      updateHeaderControls();
      renderMenu();
      document.getElementById("cartModal").classList.remove("open");
      switchTab("status");
      showToast(`Pedido ${orderId} confirmado! Senha #${newOrder.pickupCode}.`, "success");
    }, 850);
  }

  /* =========================================================
     STATUS DO PEDIDO
     ========================================================= */
  function advanceOrderById(orderId) {
    const queueItem = state.kitchenQueue.find((q) => q.id === orderId);
    if (!queueItem) return;
    const currentStep = typeof queueItem.stepIndex === "number"
      ? queueItem.stepIndex
      : Math.max(0, ORDER_STEPS.indexOf(queueItem.status));

    if (currentStep >= ORDER_STEPS.length - 1) return;
    const nextStep = currentStep + 1;
    queueItem.stepIndex = nextStep;
    queueItem.status = ORDER_STEPS[nextStep];

    if (state.activeOrder && state.activeOrder.id === orderId) {
      state.activeOrder.stepIndex = nextStep;
      state.activeOrder.status = ORDER_STEPS[nextStep];
    }

    const unitShort = getUnit(queueItem.unitId).shortName;
    addAuditLog(unitShort, "Cozinha / Balcão", `Pedido ${orderId} atualizado para "${queueItem.status}"`, "operacao");
    saveState();
    showToast(`Pedido ${orderId}: ${queueItem.status}.`, "success");
  }

  function renderOrderStatus() {
    const container = document.getElementById("activeOrderContainer");
    if (!state.activeOrder) {
      container.innerHTML = `
        <div class="alert alert-info">
          Você ainda não possui um pedido ativo nesta sessão. Escolha itens no cardápio e finalize o pagamento para acompanhar o preparo aqui.
        </div>
      `;
      return;
    }

    const order = state.activeOrder;
    const stepsHtml = ORDER_STEPS.map((label, idx) => {
      let cls = "step-item";
      if (idx < order.stepIndex) cls += " done";
      else if (idx === order.stepIndex) cls += " current";
      return `<div class="${cls}">${idx + 1}. ${label}</div>`;
    }).join("");

    container.innerHTML = `
      <div class="alert alert-success">
        <strong>Pedido ${escapeHtml(order.id)}</strong> · Canal: ${escapeHtml(order.channel)} · Unidade: ${escapeHtml(order.unitName)}<br />
        Pagamento: <strong>${escapeHtml(order.paymentStatus)}</strong> · Senha de retirada: <strong>#${order.pickupCode}</strong>
      </div>
      <p><strong>Itens:</strong> ${escapeHtml(order.items)}</p>
      ${order.notes ? `<p><strong>Observações para a cozinha:</strong> ${escapeHtml(order.notes)}</p>` : ""}
      <p><strong>Total pago:</strong> ${formatBRL(order.total)} ${order.earnedPoints ? `(+${order.earnedPoints} pts no Clube Raízes)` : ""}</p>
      <div class="stepper">${stepsHtml}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-primary" id="advanceOrderBtn" ${order.stepIndex >= ORDER_STEPS.length - 1 ? "disabled" : ""}>
          ${order.stepIndex >= ORDER_STEPS.length - 1 ? "Pedido entregue" : "Simular avanço de etapa (Cozinha/Balcão)"}
        </button>
      </div>
    `;
  }

  /* =========================================================
     FIDELIDADE & RECOMPENSAS
     ========================================================= */
  function renderLoyalty() {
    const container = document.getElementById("loyaltyContainer");
    if (!state.user || state.user.anonymous) {
      container.innerHTML = `
        <div class="alert alert-info">
          Cadastre-se ou faça login com consentimento LGPD para acumular pontos, avançar entre os níveis (Bronze, Prata e Ouro) e resgatar recompensas.
        </div>
        <button type="button" class="btn btn-primary" id="loyaltyLoginBtn">Entrar / Cadastrar no Clube Raízes</button>
      `;
      return;
    }

    const tier = getLoyaltyTier(state.user.points);
    const nextTier = DATA.loyaltyTiers.find((t) => t.minPoints > state.user.points);
    const nextTierHint = nextTier
      ? `Faltam ${nextTier.minPoints - state.user.points} pontos para alcançar o nível ${nextTier.name}.`
      : "Você atingiu o nível máximo do programa.";

    container.innerHTML = `
      <div class="alert alert-success">
        Olá, <strong>${escapeHtml(state.user.name)}</strong>. Saldo atual: <strong>${state.user.points} pontos</strong> · Nível <strong>${tier.name}</strong> (${tier.perk}).<br />
        <small>${nextTierHint}</small>
      </div>
      <h3 style="margin:18px 0 12px;">Recompensas disponíveis</h3>
      <div class="menu-grid">
        ${DATA.rewards
          .map((r) => {
            const canRedeem = state.user.points >= r.cost;
            const isSelected = state.selectedRewardId === r.id;
            return `
            <article class="product-card">
              <div class="product-body">
                <div>
                  <div class="product-meta-row">
                    <span class="product-tag-seasonal">${r.cost} pontos</span>
                    <span aria-hidden="true">·</span>
                    <span>Desconto de ${formatBRL(r.discountValue)}</span>
                  </div>
                  <h4 class="product-title">${escapeHtml(r.title)}</h4>
                  <p class="product-desc">Aplicado automaticamente no resumo do próximo pedido.</p>
                </div>
                <div class="product-footer">
                  <button type="button" class="btn ${isSelected ? "btn-success" : "btn-primary"} btn-sm redeem-btn" data-reward="${r.id}" ${canRedeem ? "" : "disabled"}>
                    ${isSelected ? "Selecionada no carrinho" : canRedeem ? "Usar no próximo pedido" : "Pontos insuficientes"}
                  </button>
                </div>
              </div>
            </article>`;
          })
          .join("")}
      </div>
    `;
  }

  /* =========================================================
     OPERAÇÃO INTERNA (COZINHA KDS & PAINEL DA MATRIZ)
     ========================================================= */
  function renderOps() {
    const container = document.getElementById("opsContainer");

    const totalRevenue = state.kitchenQueue.reduce((sum, q) => sum + (Number(q.total) || 0), 0);
    const activeCount = state.kitchenQueue.filter((q) => q.status !== "Entregue").length;

    const channelCounts = state.kitchenQueue.reduce((acc, q) => {
      const ch = String(q.channel || "WEB").toUpperCase();
      acc[ch] = (acc[ch] || 0) + 1;
      return acc;
    }, {});
    const topChannel = Object.entries(channelCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

    const unitRevenue = state.kitchenQueue.reduce((acc, q) => {
      const uName = getUnit(q.unitId).shortName;
      acc[uName] = (acc[uName] || 0) + (Number(q.total) || 0);
      return acc;
    }, {});
    const topUnit = Object.entries(unitRevenue).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

    const filteredQueue = state.kitchenQueue.filter((q) => {
      const matchUnit = state.opsUnitFilter === "all" || q.unitId === state.opsUnitFilter;
      const matchChannel =
        state.opsChannelFilter === "all" || String(q.channel).toUpperCase() === state.opsChannelFilter;
      return matchUnit && matchChannel;
    });

    const rows =
      filteredQueue.length === 0
        ? `<tr><td colspan="7">Nenhum pedido encontrado para os filtros selecionados.</td></tr>`
        : filteredQueue
            .map((q) => {
              const stepIdx = typeof q.stepIndex === "number" ? q.stepIndex : Math.max(0, ORDER_STEPS.indexOf(q.status));
              const isFinished = stepIdx >= ORDER_STEPS.length - 1;
              return `
              <tr>
                <td><strong>${escapeHtml(q.id)}</strong><br /><small>${escapeHtml(q.createdAt)}</small></td>
                <td>${escapeHtml(String(q.channel).toUpperCase())}</td>
                <td>${escapeHtml(getUnit(q.unitId).shortName)}</td>
                <td>${escapeHtml(q.customer)}</td>
                <td>
                  ${escapeHtml(q.items)}
                  ${q.notes ? `<span class="order-note-line">Obs.: ${escapeHtml(q.notes)}</span>` : ""}
                </td>
                <td>${formatBRL(q.total)}</td>
                <td>
                  <div class="status-text ${isFinished ? "done" : "active"}">${escapeHtml(q.status)}</div>
                  <button type="button" class="btn btn-secondary btn-sm kds-advance-btn" data-order-id="${q.id}" style="margin-top:6px;" ${isFinished ? "disabled" : ""}>
                    ${isFinished ? "Concluído" : "Avançar etapa"}
                  </button>
                </td>
              </tr>`;
            })
            .join("");

    const filteredLogs = state.auditLogs.filter(
      (l) => state.auditCategoryFilter === "all" || l.category === state.auditCategoryFilter
    );

    const logsHtml =
      filteredLogs.length === 0
        ? `<li>Nenhum registro de auditoria nesta categoria.</li>`
        : filteredLogs
            .map(
              (l) =>
                `<li><strong>[${escapeHtml(l.time)}] ${escapeHtml(l.unit)}</strong> · ${escapeHtml(l.actor)}: ${escapeHtml(l.action)}</li>`
            )
            .join("");

    container.innerHTML = `
      <div class="ops-kpis" aria-label="Resumo gerencial da matriz">
        <div class="kpi-card">
          <div class="kpi-label">Faturamento consolidado</div>
          <div class="kpi-value">${formatBRL(totalRevenue)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Pedidos em aberto</div>
          <div class="kpi-value">${activeCount}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Canal predominante</div>
          <div class="kpi-value">${escapeHtml(topChannel)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Unidade líder no turno</div>
          <div class="kpi-value">${escapeHtml(topUnit)}</div>
        </div>
      </div>

      <h3 style="margin:0 0 10px;">Fila da Cozinha (KDS Unificado)</h3>
      <div class="ops-filters">
        <div class="ops-filter-group">
          <label for="opsUnitFilter" class="field-label">Filtrar por unidade</label>
          <select id="opsUnitFilter" class="form-control">
            <option value="all" ${state.opsUnitFilter === "all" ? "selected" : ""}>Todas as unidades</option>
            ${DATA.units
              .map(
                (u) =>
                  `<option value="${u.id}" ${state.opsUnitFilter === u.id ? "selected" : ""}>${escapeHtml(u.shortName)}</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="ops-filter-group">
          <label for="opsChannelFilter" class="field-label">Filtrar por canal</label>
          <select id="opsChannelFilter" class="form-control">
            <option value="all" ${state.opsChannelFilter === "all" ? "selected" : ""}>Todos os canais</option>
            <option value="WEB" ${state.opsChannelFilter === "WEB" ? "selected" : ""}>Web</option>
            <option value="APP" ${state.opsChannelFilter === "APP" ? "selected" : ""}>App Mobile</option>
            <option value="TOTEM" ${state.opsChannelFilter === "TOTEM" ? "selected" : ""}>Totem</option>
          </select>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Canal</th>
              <th>Unidade</th>
              <th>Cliente</th>
              <th>Itens</th>
              <th>Valor</th>
              <th>Status / Ação</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>

      <div class="section-heading-row" style="margin-top:24px;">
        <h3 style="margin:0;">Trilha de Auditoria para a Matriz</h3>
        <select id="auditCategoryFilter" class="form-control" style="width:auto;min-width:170px;" aria-label="Filtrar categoria da auditoria">
          <option value="all" ${state.auditCategoryFilter === "all" ? "selected" : ""}>Todos os eventos</option>
          <option value="pagamento" ${state.auditCategoryFilter === "pagamento" ? "selected" : ""}>Pagamentos</option>
          <option value="operacao" ${state.auditCategoryFilter === "operacao" ? "selected" : ""}>Operação / KDS</option>
          <option value="lgpd" ${state.auditCategoryFilter === "lgpd" ? "selected" : ""}>LGPD e Privacidade</option>
        </select>
      </div>
      <ul class="audit-list">${logsHtml}</ul>
    `;
  }

  /* =========================================================
     AUTENTICAÇÃO & CENTRAL DE PRIVACIDADE LGPD
     ========================================================= */
  function openAuthModal(notice = "") {
    const body = document.getElementById("authBody");
    body.innerHTML = `
      ${notice ? `<div class="alert alert-info">${escapeHtml(notice)}</div>` : ""}
      <form id="authForm" novalidate>
        <div class="form-group">
          <label for="userName">Nome completo *</label>
          <input type="text" id="userName" class="form-control" placeholder="Ex: Maria Clara Silva" value="${escapeHtml(state.user && !state.user.anonymous ? state.user.name : "")}" required />
        </div>
        <div class="form-group">
          <label for="userEmail">E-mail *</label>
          <input type="email" id="userEmail" class="form-control" placeholder="maria@email.com" value="${escapeHtml(state.user && !state.user.anonymous ? state.user.email : "")}" required />
        </div>
        <div class="form-group">
          <label for="userPhone">Telefone / WhatsApp (opcional)</label>
          <input type="tel" id="userPhone" class="form-control" placeholder="(81) 99999-0000" value="${escapeHtml(state.user && !state.user.anonymous ? state.user.cpfOrPhone : "")}" />
        </div>

        <div class="checkbox-row">
          <input type="checkbox" id="consentTerms" ${state.user?.consentTerms ? "checked" : ""} />
          <label for="consentTerms">
            <strong>(Obrigatório)</strong> Concordo com a Política de Privacidade e autorizo o tratamento dos meus dados apenas para identificação do pedido e acúmulo de pontos (Art. 7º da LGPD).
          </label>
        </div>

        <div class="checkbox-row">
          <input type="checkbox" id="consentMarketing" ${state.user?.consentMarketing ? "checked" : ""} />
          <label for="consentMarketing">
            (Opcional) Desejo receber promoções e campanhas segmentadas da Rede Raízes do Nordeste.
          </label>
        </div>

        <div id="authError" class="alert alert-error" hidden></div>

        <div style="display:grid;gap:8px;margin-top:14px;">
          <button type="submit" class="btn btn-primary">Salvar cadastro e continuar</button>
          <button type="button" class="btn btn-secondary" id="anonContinueBtn">Continuar sem cadastro (Modo anônimo)</button>
        </div>
      </form>
    `;
    document.getElementById("authModal").classList.add("open");
  }

  function openPrivacyModal() {
    const body = document.getElementById("privacyBody");
    const isIdentified = state.user && !state.user.anonymous;
    body.innerHTML = `
      <p>Em conformidade com a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>, você controla seus dados a qualquer momento:</p>
      <ul style="padding-left:18px;font-size:0.9rem;color:var(--text-muted);">
        <li><strong>Finalidade:</strong> Nome e e-mail são usados somente para retirada do pedido e programa de fidelidade.</li>
        <li><strong>Pagamentos:</strong> Dados financeiros são processados exclusivamente pelo gateway externo.</li>
        <li><strong>Status atual:</strong> ${
          isIdentified
            ? `Identificado como <strong>${escapeHtml(state.user.name)}</strong> (Marketing: ${state.user.consentMarketing ? "Ativo" : "Desativado"})`
            : "Sessão anônima / sem dados pessoais armazenados."
        }</li>
      </ul>
      ${
        isIdentified
          ? `<div class="checkbox-row">
               <input type="checkbox" id="toggleMkt" ${state.user.consentMarketing ? "checked" : ""} />
               <label for="toggleMkt">Permitir envio de campanhas e ofertas segmentadas</label>
             </div>`
          : ""
      }
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
        <button type="button" class="btn btn-secondary" id="exportDataBtn">Exportar meus dados (JSON)</button>
        <button type="button" class="btn btn-danger" id="anonymizeBtn">Anonimizar / Excluir dados</button>
      </div>
      <div id="privacyFeedback" style="margin-top:10px;"></div>
    `;
    document.getElementById("privacyModal").classList.add("open");
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
  }

  /* =========================================================
     EVENTOS GLOBAIS
     ========================================================= */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  document.addEventListener("click", (e) => {
    const target = e.target;

    if (target.classList.contains("modal-backdrop")) {
      target.classList.remove("open");
      return;
    }

    const channelBtn = target.closest(".channel-btn[data-channel]");
    if (channelBtn) {
      state.channel = channelBtn.dataset.channel;
      saveState();
      applyChannelUI();
      showToast(`Canal alterado para ${channelBtn.textContent.trim()}.`);
      return;
    }

    const tabBtn = target.closest(".tab-btn[data-tab]");
    if (tabBtn) {
      switchTab(tabBtn.dataset.tab);
      return;
    }

    const chipBtn = target.closest(".chip[data-cat]");
    if (chipBtn) {
      state.category = chipBtn.dataset.cat;
      saveState();
      renderCategories();
      renderMenu();
      return;
    }

    const addBtn = target.closest(".add-cart-btn");
    if (addBtn) {
      addToCart(addBtn.dataset.id);
      return;
    }

    const applyCampBtn = target.closest(".apply-coupon-btn");
    if (applyCampBtn) {
      validateAndApplyCoupon(applyCampBtn.dataset.coupon);
      openCartModal();
      return;
    }

    const qtyBtn = target.closest(".qty-btn");
    if (qtyBtn) {
      const id = qtyBtn.dataset.id;
      const delta = Number(qtyBtn.dataset.delta);
      const item = state.cart.find((i) => i.productId === id);
      const product = DATA.products.find((p) => p.id === id);
      if (item && product) {
        const stock = product.availability[state.unitId] ?? 0;
        if (delta > 0 && item.qty + 1 > stock) {
          showToast(`Limite de estoque nesta unidade (${stock} un.).`, "error");
          return;
        }
        item.qty += delta;
        if (item.qty <= 0) state.cart = state.cart.filter((i) => i.productId !== id);
        saveState();
        updateHeaderControls();
        renderMenu();
        renderCartModal();
      }
      return;
    }

    if (target.id === "applyCouponInputBtn") {
      const input = document.getElementById("couponInput");
      validateAndApplyCoupon(input ? input.value : "");
      renderCartModal();
      return;
    }

    if (target.id === "removeCouponBtn") {
      state.coupon = "";
      state.couponFeedback = null;
      saveState();
      renderCartModal();
      showToast("Cupom removido.");
      return;
    }

    if (target.id === "paySuccessBtn") return processExternalPayment(true);
    if (target.id === "payFailBtn") return processExternalPayment(false);

    if (target.id === "advanceOrderBtn" && state.activeOrder) {
      advanceOrderById(state.activeOrder.id);
      renderOrderStatus();
      return;
    }

    const kdsBtn = target.closest(".kds-advance-btn");
    if (kdsBtn) {
      advanceOrderById(kdsBtn.dataset.orderId);
      renderOps();
      return;
    }

    const redeemBtn = target.closest(".redeem-btn");
    if (redeemBtn) {
      state.selectedRewardId = state.selectedRewardId === redeemBtn.dataset.reward ? null : redeemBtn.dataset.reward;
      saveState();
      renderLoyalty();
      updateMobileCartBar();
      showToast(state.selectedRewardId ? "Recompensa vinculada ao próximo pedido." : "Recompensa desmarcada.", "success");
      return;
    }

    if (target.closest("#openCartBtn") || target.id === "mobileOpenCartBtn") return openCartModal();
    if (target.id === "authBtn" || target.id === "loyaltyLoginBtn") return openAuthModal();
    if (target.id === "openPrivacyBtn" || target.id === "lgpdManageBtn") return openPrivacyModal();

    if (target.id === "lgpdAcceptBtn") {
      state.lgpdBannerAccepted = true;
      saveState();
      document.getElementById("lgpdBanner").classList.add("hidden");
      return;
    }

    if (target.id === "anonContinueBtn") {
      state.user = {
        name: "Visitante",
        email: "",
        cpfOrPhone: "",
        points: 0,
        consentTerms: true,
        consentMarketing: false,
        anonymous: true
      };
      saveState();
      updateHeaderControls();
      document.getElementById("authModal").classList.remove("open");
      showToast("Sessão anônima iniciada (minimização de dados LGPD).");
      return;
    }

    if (target.id === "exportDataBtn") {
      const fb = document.getElementById("privacyFeedback");
      const dump = JSON.stringify({ user: state.user, activeOrder: state.activeOrder }, null, 2);
      fb.innerHTML = `<pre style="background:var(--bg);border:1px solid var(--border);padding:10px;border-radius:8px;overflow:auto;font-size:0.78rem;">${escapeHtml(dump)}</pre>`;
      return;
    }

    if (target.id === "anonymizeBtn") {
      state.user = null;
      state.selectedRewardId = null;
      addAuditLog("Matriz Global", "Titular (LGPD)", "Solicitou anonimização/exclusão de dados pessoais", "lgpd");
      saveState();
      updateHeaderControls();
      openPrivacyModal();
      document.getElementById("privacyFeedback").innerHTML = `<div class="alert alert-success">Dados pessoais removidos e anonimizados com sucesso.</div>`;
      showToast("Seus dados foram anonimizados.", "success");
      return;
    }

    if (target.dataset.close) {
      document.getElementById(target.dataset.close).classList.remove("open");
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "unitSelect") {
      const hadItems = state.cart.length > 0;
      state.unitId = e.target.value;
      state.cart = [];
      saveState();
      updateHeaderControls();
      renderUnits();
      renderMenu();
      showToast(
        hadItems
          ? `Unidade alterada para ${getUnit().shortName}. O carrinho foi limpo para refletir o estoque local.`
          : `Cardápio atualizado para ${getUnit().shortName}.`
      );
      return;
    }

    if (e.target.id === "opsUnitFilter") {
      state.opsUnitFilter = e.target.value;
      renderOps();
      return;
    }

    if (e.target.id === "opsChannelFilter") {
      state.opsChannelFilter = e.target.value;
      renderOps();
      return;
    }

    if (e.target.id === "auditCategoryFilter") {
      state.auditCategoryFilter = e.target.value;
      renderOps();
      return;
    }

    if (e.target.id === "toggleMkt" && state.user) {
      state.user.consentMarketing = e.target.checked;
      addAuditLog(
        "Matriz Global",
        "Titular (LGPD)",
        `Preferência de marketing alterada para ${state.user.consentMarketing ? "Ativo" : "Desativado"}`,
        "lgpd"
      );
      saveState();
      showToast("Preferência de comunicação atualizada.", "success");
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "searchInput") {
      state.search = e.target.value;
      renderMenu();
    }
    if (e.target.id === "orderNotesInput") {
      state.orderNotes = e.target.value;
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "authForm") {
      e.preventDefault();
      const name = document.getElementById("userName").value.trim();
      const email = document.getElementById("userEmail").value.trim();
      const phone = document.getElementById("userPhone").value.trim();
      const consentTerms = document.getElementById("consentTerms").checked;
      const consentMarketing = document.getElementById("consentMarketing").checked;
      const err = document.getElementById("authError");

      if (name.length < 3) {
        err.textContent = "Informe um nome completo válido (mínimo 3 caracteres).";
        err.hidden = false;
        return;
      }
      if (!email.includes("@") || !email.includes(".")) {
        err.textContent = "Informe um endereço de e-mail válido.";
        err.hidden = false;
        return;
      }
      if (!consentTerms) {
        err.textContent = "LGPD: é obrigatório concordar com a Política de Privacidade para concluir o cadastro.";
        err.hidden = false;
        return;
      }

      const previousPoints = state.user && !state.user.anonymous ? state.user.points : 160;
      state.user = {
        name,
        email,
        cpfOrPhone: phone,
        points: previousPoints,
        consentTerms,
        consentMarketing,
        anonymous: false
      };
      addAuditLog("Matriz Global", "LGPD Consent", `Cadastro e consentimento registrados para ${email}`, "lgpd");
      saveState();
      updateHeaderControls();
      document.getElementById("authModal").classList.remove("open");
      showToast(`Bem-vindo(a), ${name.split(" ")[0]}!`, "success");
    }
  });

  // Inicialização
  applyChannelUI();
  renderUnits();
  renderCampaigns();
  renderCategories();
  renderMenu();
  updateHeaderControls();
  if (state.lgpdBannerAccepted) {
    document.getElementById("lgpdBanner").classList.add("hidden");
  }
})();
