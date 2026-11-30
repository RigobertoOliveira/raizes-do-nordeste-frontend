/**
 * Aplicação Front-End — Rede "Raízes do Nordeste"
 * Implementa multicanalidade (Web/App/Totem), cardápio dinâmico por unidade,
 * fidelização, pagamento externo desacoplado e conformidade explícita com a LGPD.
 */
(function () {
  const DATA = window.RAIZES_DATA;
  const STORAGE_KEY = "raizes_nordeste_state_v1";

  const ORDER_STEPS = [
    "Recebido",
    "Pagamento Confirmado",
    "Em Preparo",
    "Pronto para Retirada",
    "Entregue"
  ];

  // Estado padrão da aplicação
  const defaultState = {
    channel: "web",
    unitId: "recife-matriz",
    category: "Todos",
    search: "",
    cart: [], // { productId, qty }
    coupon: "",
    selectedRewardId: null,
    lgpdBannerAccepted: false,
    user: null, // { name, email, cpfOrPhone, points, consentTerms, consentMarketing, anonymous }
    activeOrder: null,
    kitchenQueue: JSON.parse(JSON.stringify(DATA.initialKitchenQueue)),
    auditLogs: JSON.parse(JSON.stringify(DATA.auditLogs))
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return JSON.parse(JSON.stringify(defaultState));
      return Object.assign(JSON.parse(JSON.stringify(defaultState)), JSON.parse(saved));
    } catch {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignora erro de quota em modo privado
    }
  }

  function formatBRL(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function getUnit() {
    return DATA.units.find((u) => u.id === state.unitId) || DATA.units[0];
  }

  function getLoyaltyTier(points) {
    const tiers = [...DATA.loyaltyTiers].sort((a, b) => b.minPoints - a.minPoints);
    return tiers.find((t) => points >= t.minPoints) || DATA.loyaltyTiers[0];
  }

  function addAuditLog(unitName, actor, action) {
    const now = new Date();
    const time = now.toTimeString().slice(0, 5);
    state.auditLogs.unshift({ time, unit: unitName, actor, action });
    if (state.auditLogs.length > 12) state.auditLogs.pop();
  }

  /* =========================================================
     MULTICANALIDADE & NAVEGAÇÃO
     ========================================================= */
  function applyChannelUI() {
    document.body.classList.remove("channel-web", "channel-app", "channel-totem");
    document.body.classList.add(`channel-${state.channel}`);

    document.querySelectorAll(".channel-btn[data-channel]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.channel === state.channel);
    });

    const subtitleMap = {
      web: "Plataforma Web • Retirada Rápida (Pick-up)",
      app: "App Mobile • Pedidos Antecipados e Clube Raízes",
      totem: "Totem de Autoatendimento • Interface de Toque Rápido"
    };
    document.getElementById("channelSubtitle").textContent = subtitleMap[state.channel];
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
     RENDERIZAÇÃO: UNIDADES, CAMPANHAS E CARDÁPIO
     ========================================================= */
  function renderUnits() {
    const select = document.getElementById("unitSelect");
    select.innerHTML = DATA.units
      .map((u) => `<option value="${u.id}" ${u.id === state.unitId ? "selected" : ""}>${u.name}</option>`)
      .join("");

    const unit = getUnit();
    document.getElementById("unitMeta").innerHTML = `
      <span class="pill pill-success">${unit.kitchenType}</span>
      <span class="pill">Retirada: ${unit.pickupEstimate}</span>
      <span class="pill">${unit.status}</span>
      <small style="width:100%;color:var(--text-muted);">${unit.rules}</small>
    `;
  }

  function renderCampaigns() {
    const strip = document.getElementById("campaignsStrip");
    strip.innerHTML = DATA.campaigns
      .map(
        (c) => `
      <article class="campaign-card">
        <div>
          <span class="pill pill-accent">${c.badge}</span>
          <h3>${c.title}</h3>
          <p>${c.description}</p>
        </div>
        ${
          c.coupon
            ? `<button type="button" class="btn btn-secondary apply-coupon-btn" data-coupon="${c.coupon}">
                 Aplicar cupom ${c.coupon}
               </button>`
            : `<span class="pill">Ativo automaticamente</span>`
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
      <button type="button" class="chip ${state.category === cat ? "active" : ""}" data-cat="${cat}">
        ${cat}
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
        p.description.toLowerCase().includes(term);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="alert alert-info">Nenhum item encontrado para "${state.search}".</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const stock = p.availability[unitId] ?? 0;
        const available = stock > 0;
        return `
        <article class="product-card ${available ? "" : "unavailable"}">
          <div class="product-visual" style="background:${p.accent || "linear-gradient(135deg,#f4e8d3,#e09128)"};">
            <div class="product-visual-badges">
              <span class="pill ${p.seasonal ? "pill-accent" : ""}">${p.tag}</span>
              <span class="pill ${available ? "pill-success" : ""}">
                ${available ? `Disponível (${stock})` : "Indisponível"}
              </span>
            </div>
            <span class="product-emoji" aria-hidden="true">${p.icon || "🍽️"}</span>
          </div>
          <div class="product-body">
            <div>
              <h3 class="product-title">${p.name}</h3>
              <p class="product-desc">${p.description}</p>
              <span class="product-prep">Preparo médio: ${p.prepTime}</span>
            </div>
            <div class="product-footer">
              <span class="price">${formatBRL(p.price)}</span>
              <button
                type="button"
                class="btn btn-primary add-cart-btn"
                data-id="${p.id}"
                ${available ? "" : "disabled"}
              >
                ${available ? "+ Adicionar" : "Indisponível"}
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
        ? "Sessão Totem (Anônimo)"
        : `${state.user.name.split(" ")[0]} (${state.user.points} pts)`;
    } else {
      authBtn.textContent = "Entrar / Cadastrar";
    }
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
      alert(`Estoque máximo atingido para "${product.name}" nesta unidade (${stock} un.).`);
      return;
    }

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ productId, qty: 1 });
    }
    saveState();
    updateHeaderControls();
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
        <p>Seu carrinho está vazio. Escolha itens do cardápio da unidade <strong>${getUnit().name}</strong>.</p>
      `;
      return;
    }

    const totals = calculateTotals();
    const itemsHtml = state.cart
      .map((item) => {
        const p = DATA.products.find((prod) => prod.id === item.productId);
        return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
          <div>
            <strong>${p.name}</strong><br />
            <small>${formatBRL(p.price)} cada</small>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button type="button" class="btn btn-secondary qty-btn" data-id="${p.id}" data-delta="-1" style="min-height:34px;padding:4px 10px;">-</button>
            <strong>${item.qty}</strong>
            <button type="button" class="btn btn-secondary qty-btn" data-id="${p.id}" data-delta="1" style="min-height:34px;padding:4px 10px;">+</button>
          </div>
        </div>`;
      })
      .join("");

    body.innerHTML = `
      ${paymentFeedbackHtml}
      <div class="alert alert-info">
        Unidade de retirada: <strong>${getUnit().name}</strong> (${getUnit().pickupEstimate})
      </div>
      ${itemsHtml}

      <div class="form-group" style="margin-top:12px;">
        <label for="couponInput">Cupom promocional (ex: RAIZES15 ou SAOJOAO10)</label>
        <div style="display:flex;gap:8px;">
          <input type="text" id="couponInput" class="form-control" value="${state.coupon}" placeholder="Digite o cupom" />
          <button type="button" class="btn btn-secondary" id="applyCouponInputBtn">Aplicar</button>
        </div>
      </div>

      <div style="background:var(--bg);padding:12px;border-radius:var(--radius-sm);margin:12px 0;font-size:0.92rem;">
        <div style="display:flex;justify-content:space-between;"><span>Subtotal:</span><span>${formatBRL(totals.subtotal)}</span></div>
        ${totals.couponDiscount > 0 ? `<div style="display:flex;justify-content:space-between;color:var(--success);"><span>Desconto Cupom:</span><span>-${formatBRL(totals.couponDiscount)}</span></div>` : ""}
        ${totals.loyaltyDiscount > 0 ? `<div style="display:flex;justify-content:space-between;color:var(--success);"><span>Desconto Fidelidade:</span><span>-${formatBRL(totals.loyaltyDiscount)}</span></div>` : ""}
        ${totals.rewardDiscount > 0 ? `<div style="display:flex;justify-content:space-between;color:var(--success);"><span>Recompensa Resgatada:</span><span>-${formatBRL(totals.rewardDiscount)}</span></div>` : ""}
        <div style="display:flex;justify-content:space-between;font-size:1.1rem;font-weight:800;margin-top:6px;border-top:1px solid var(--border);padding-top:6px;">
          <span>Total a pagar:</span><span>${formatBRL(totals.total)}</span>
        </div>
      </div>

      <div class="form-group">
        <label for="paymentMethod">Meio de pagamento (Integração com Gateway Externo)</label>
        <select id="paymentMethod" class="form-control">
          <option value="Pix (Gateway Externo)">Pix Instantâneo (QR Code Externo)</option>
          <option value="Cartão de Crédito (Tokenizado)">Cartão de Crédito (Ambiente Seguro Externo)</option>
          <option value="Vale-Refeição">Vale-Refeição</option>
        </select>
      </div>

      <div class="alert alert-info" style="font-size:0.82rem;">
        <strong>Arquitetura Desacoplada (LGPD &amp; Segurança):</strong> A Raízes do Nordeste não armazena dados de cartão. O pagamento é processado por provedor externo certificado e retorna apenas a confirmação da transação.
      </div>

      <div style="display:grid;gap:8px;">
        <button type="button" class="btn btn-primary" id="paySuccessBtn">
          Solicitar Pagamento Externo (Simular Aprovação)
        </button>
        <button type="button" class="btn btn-danger" id="payFailBtn">
          Simular Falha / Recusa do Gateway Externo
        </button>
      </div>
    `;
  }

  function processExternalPayment(shouldApprove) {
    if (!state.user) {
      if (state.channel === "totem") {
        // No Totem permite fluxo rápido anônimo conforme LGPD (minimização de dados)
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
        openAuthModal("Para finalizar pelo App ou Web, identifique-se ou escolha continuar como visitante.");
        return;
      }
    }

    const method = document.getElementById("paymentMethod").value;
    const body = document.getElementById("cartBody");
    body.innerHTML = `
      <div class="alert alert-info">
        <strong>Conectando ao Serviço de Pagamento Externo...</strong><br />
        Enviando token de transação via HTTPS/TLS para <em>${method}</em>. Aguardando retorno...
      </div>
    `;

    setTimeout(() => {
      if (!shouldApprove) {
        addAuditLog(getUnit().name.split("—")[0].trim(), "Gateway Externo", `Pagamento recusado (${method})`);
        saveState();
        renderCartModal(`
          <div class="alert alert-error">
            <strong>Pagamento não autorizado pelo serviço externo (Código EXT-402).</strong><br />
            Motivo: Transação recusada ou tempo limite excedido. Nenhum valor foi cobrado. Tente outro meio de pagamento.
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

      // Pontos de fidelidade (2x se campanha ativa)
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
      state.coupon = "";
      state.selectedRewardId = null;

      addAuditLog(getUnit().name.split("—")[0].trim(), "Gateway Externo", `Pagamento ${orderId} aprovado (${formatBRL(totals.total)})`);
      saveState();
      updateHeaderControls();
      renderMenu();
      document.getElementById("cartModal").classList.remove("open");
      switchTab("status");
    }, 900);
  }

  /* =========================================================
     STATUS DO PEDIDO
     ========================================================= */
  function renderOrderStatus() {
    const container = document.getElementById("activeOrderContainer");
    if (!state.activeOrder) {
      container.innerHTML = `
        <div class="alert alert-info">
          Você ainda não possui um pedido ativo nesta sessão. Adicione itens no cardápio e finalize o pagamento para acompanhar aqui.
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
        <strong>Pedido ${order.id}</strong> • Canal: ${order.channel} • Unidade: ${order.unitName}<br />
        Pagamento: <strong>${order.paymentStatus}</strong> • Senha de Retirada: <strong>#${order.pickupCode}</strong>
      </div>
      <p><strong>Itens:</strong> ${order.items}</p>
      <p><strong>Total Pago:</strong> ${formatBRL(order.total)} ${order.earnedPoints ? `(+${order.earnedPoints} pts fidelidade)` : ""}</p>
      <div class="stepper">${stepsHtml}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-primary" id="advanceOrderBtn" ${order.stepIndex >= ORDER_STEPS.length - 1 ? "disabled" : ""}>
          Simular Avanço de Etapa (Cozinha/Balcão)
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
          Faça seu cadastro ou login com consentimento LGPD para acumular pontos, subir de nível (Bronze/Prata/Ouro) e resgatar recompensas.
        </div>
        <button type="button" class="btn btn-primary" id="loyaltyLoginBtn">Entrar / Cadastrar no Clube Raízes</button>
      `;
      return;
    }

    const tier = getLoyaltyTier(state.user.points);
    const nextGoal = state.user.points < 150 ? 150 : state.user.points < 400 ? 400 : 400;
    const progressPct = Math.min(100, Math.round((state.user.points / nextGoal) * 100));
    container.innerHTML = `
      <div class="alert alert-success">
        Olá, <strong>${state.user.name}</strong>! Você possui <strong>${state.user.points} pontos</strong> — Nível atual: <strong>${tier.name}</strong> (${tier.perk}).
        <div class="loyalty-progress-wrap" aria-label="Progresso de fidelidade">
          <div class="loyalty-progress-bar" style="width:${progressPct}%;"></div>
        </div>
        <small>${state.user.points >= 400 ? "Você atingiu o nível máximo Ouro!" : `Faltam ${nextGoal - state.user.points} pontos para o próximo nível.`}</small>
      </div>
      <h3>Recompensas Disponíveis</h3>
      <div class="menu-grid">
        ${DATA.rewards
          .map((r) => {
            const canRedeem = state.user.points >= r.cost;
            const isSelected = state.selectedRewardId === r.id;
            return `
            <article class="product-card">
              <div class="product-body">
                <div>
                  <span class="pill pill-accent">${r.cost} pontos</span>
                  <h4 class="product-title" style="margin-top:8px;">${r.title}</h4>
                  <p class="product-desc">Desconto de ${formatBRL(r.discountValue)} aplicado no próximo pedido.</p>
                </div>
                <button type="button" class="btn ${isSelected ? "btn-success" : "btn-primary"} redeem-btn" data-reward="${r.id}" ${canRedeem ? "" : "disabled"}>
                  ${isSelected ? "Selecionada no Carrinho" : canRedeem ? "Usar no Próximo Pedido" : "Pontos Insuficientes"}
                </button>
              </div>
            </article>`;
          })
          .join("")}
      </div>
    `;
  }

  /* =========================================================
     OPERAÇÃO INTERNA (COZINHA KDS & MATRIZ)
     ========================================================= */
  function renderOps() {
    const container = document.getElementById("opsContainer");
    const rows = state.kitchenQueue
      .map(
        (q) => `
      <tr>
        <td><strong>${q.id}</strong><br /><small>${q.createdAt}</small></td>
        <td><span class="pill">${q.channel}</span></td>
        <td>${q.customer}</td>
        <td>${q.items}</td>
        <td>${formatBRL(q.total)}</td>
        <td><span class="pill pill-success">${q.status}</span></td>
      </tr>`
      )
      .join("");

    const logs = state.auditLogs
      .map((l) => `<li><strong>[${l.time}] ${l.unit}</strong> (${l.actor}): ${l.action}</li>`)
      .join("");

    container.innerHTML = `
      <h3>Fila da Cozinha (KDS Unificado)</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Canal</th>
              <th>Cliente</th>
              <th>Itens</th>
              <th>Valor</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <h3 style="margin-top:20px;">Trilha de Auditoria para a Matriz</h3>
      <ul style="padding-left:18px;font-size:0.88rem;color:var(--text-muted);">${logs}</ul>
    `;
  }

  /* =========================================================
     AUTENTICAÇÃO & CENTRAL DE PRIVACIDADE LGPD
     ========================================================= */
  function openAuthModal(notice = "") {
    const body = document.getElementById("authBody");
    body.innerHTML = `
      ${notice ? `<div class="alert alert-info">${notice}</div>` : ""}
      <form id="authForm" novalidate>
        <div class="form-group">
          <label for="userName">Nome completo *</label>
          <input type="text" id="userName" class="form-control" placeholder="Ex: Maria Clara Silva" value="${state.user && !state.user.anonymous ? state.user.name : ""}" required />
        </div>
        <div class="form-group">
          <label for="userEmail">E-mail *</label>
          <input type="email" id="userEmail" class="form-control" placeholder="maria@email.com" value="${state.user && !state.user.anonymous ? state.user.email : ""}" required />
        </div>
        <div class="form-group">
          <label for="userPhone">Telefone / WhatsApp (opcional)</label>
          <input type="tel" id="userPhone" class="form-control" placeholder="(81) 99999-0000" value="${state.user && !state.user.anonymous ? state.user.cpfOrPhone : ""}" />
        </div>

        <div class="checkbox-row">
          <input type="checkbox" id="consentTerms" ${state.user?.consentTerms ? "checked" : ""} />
          <label for="consentTerms">
            <strong>(Obrigatório)</strong> Concordo com a Política de Privacidade e autorizo o tratamento dos meus dados pessoais apenas para identificação do pedido e acúmulo de pontos (Art. 7º da LGPD).
          </label>
        </div>

        <div class="checkbox-row">
          <input type="checkbox" id="consentMarketing" ${state.user?.consentMarketing ? "checked" : ""} />
          <label for="consentMarketing">
            (Opcional) Desejo receber promoções e campanhas segmentadas da Rede Raízes do Nordeste.
          </label>
        </div>

        <div id="authError" class="alert alert-error" hidden></div>

        <div style="display:grid;gap:8px;margin-top:12px;">
          <button type="submit" class="btn btn-primary">Salvar Cadastro e Continuar</button>
          <button type="button" class="btn btn-secondary" id="anonContinueBtn">Continuar sem cadastro (Modo Anônimo)</button>
        </div>
      </form>
    `;
    document.getElementById("authModal").classList.add("open");
  }

  function openPrivacyModal() {
    const body = document.getElementById("privacyBody");
    const isIdentified = state.user && !state.user.anonymous;
    body.innerHTML = `
      <p>Em conformidade com a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>, você tem controle total sobre seus dados:</p>
      <ul>
        <li><strong>Finalidade:</strong> Nome e e-mail são usados apenas para retirada do pedido e programa de fidelidade.</li>
        <li><strong>Pagamentos:</strong> Dados financeiros são enviados diretamente ao gateway externo (nunca salvos no front-end).</li>
        <li><strong>Consentimento atual:</strong> ${isIdentified ? `Identificado como <strong>${state.user.name}</strong> (Marketing: ${state.user.consentMarketing ? "Ativo" : "Desativado"})` : "Sessão anônima / sem dados pessoais cadastrados."}</li>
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
        <button type="button" class="btn btn-secondary" id="exportDataBtn">Exportar Meus Dados (JSON)</button>
        <button type="button" class="btn btn-danger" id="anonymizeBtn">Anonimizar / Excluir Dados</button>
      </div>
      <div id="privacyFeedback" style="margin-top:10px;"></div>
    `;
    document.getElementById("privacyModal").classList.add("open");
  }

  /* =========================================================
     EVENTOS GLOBAIS
     ========================================================= */
  document.addEventListener("click", (e) => {
    const target = e.target;

    if (target.matches(".channel-btn[data-channel]")) {
      state.channel = target.dataset.channel;
      saveState();
      applyChannelUI();
      return;
    }

    if (target.matches(".tab-btn[data-tab]")) {
      switchTab(target.dataset.tab);
      return;
    }

    if (target.matches(".chip[data-cat]")) {
      state.category = target.dataset.cat;
      saveState();
      renderCategories();
      renderMenu();
      return;
    }

    if (target.matches(".add-cart-btn")) {
      addToCart(target.dataset.id);
      return;
    }

    if (target.matches(".apply-coupon-btn")) {
      state.coupon = target.dataset.coupon;
      saveState();
      openCartModal();
      return;
    }

    if (target.matches(".qty-btn")) {
      const id = target.dataset.id;
      const delta = Number(target.dataset.delta);
      const item = state.cart.find((i) => i.productId === id);
      if (item) {
        item.qty += delta;
        if (item.qty <= 0) state.cart = state.cart.filter((i) => i.productId !== id);
        saveState();
        updateHeaderControls();
        renderCartModal();
      }
      return;
    }

    if (target.id === "applyCouponInputBtn") {
      state.coupon = document.getElementById("couponInput").value.trim().toUpperCase();
      saveState();
      renderCartModal();
      return;
    }

    if (target.id === "paySuccessBtn") return processExternalPayment(true);
    if (target.id === "payFailBtn") return processExternalPayment(false);

    if (target.id === "advanceOrderBtn" && state.activeOrder) {
      if (state.activeOrder.stepIndex < ORDER_STEPS.length - 1) {
        state.activeOrder.stepIndex += 1;
        state.activeOrder.status = ORDER_STEPS[state.activeOrder.stepIndex];
        saveState();
        renderOrderStatus();
      }
      return;
    }

    if (target.matches(".redeem-btn")) {
      state.selectedRewardId = target.dataset.reward;
      saveState();
      renderLoyalty();
      return;
    }

    if (target.id === "openCartBtn") return openCartModal();
    if (target.id === "authBtn" || target.id === "loyaltyLoginBtn") return openAuthModal();
    if (target.id === "openPrivacyBtn" || target.id === "lgpdManageBtn") return openPrivacyModal();

    if (target.id === "lgpdAcceptBtn") {
      state.lgpdBannerAccepted = true;
      saveState();
      document.getElementById("lgpdBanner").classList.add("hidden");
      return;
    }

    if (target.id === "anonContinueBtn") {
      state.user = { name: "Visitante", email: "", cpfOrPhone: "", points: 0, consentTerms: true, consentMarketing: false, anonymous: true };
      saveState();
      updateHeaderControls();
      document.getElementById("authModal").classList.remove("open");
      return;
    }

    if (target.id === "exportDataBtn") {
      const fb = document.getElementById("privacyFeedback");
      const dump = JSON.stringify({ user: state.user, activeOrder: state.activeOrder }, null, 2);
      fb.innerHTML = `<pre style="background:var(--bg);padding:10px;border-radius:8px;overflow:auto;font-size:0.78rem;">${dump}</pre>`;
      return;
    }

    if (target.id === "anonymizeBtn") {
      state.user = null;
      state.selectedRewardId = null;
      addAuditLog("Matriz Global", "Titular (LGPD)", "Solicitou anonimização/exclusão de dados pessoais");
      saveState();
      updateHeaderControls();
      openPrivacyModal();
      document.getElementById("privacyFeedback").innerHTML = `<div class="alert alert-success">Dados pessoais removidos/anonimizados com sucesso.</div>`;
      return;
    }

    if (target.dataset.close) {
      document.getElementById(target.dataset.close).classList.remove("open");
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "unitSelect") {
      state.unitId = e.target.value;
      state.cart = []; // Evita itens indisponíveis ao trocar de loja
      saveState();
      updateHeaderControls();
      renderUnits();
      renderMenu();
    }
    if (e.target.id === "toggleMkt" && state.user) {
      state.user.consentMarketing = e.target.checked;
      saveState();
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "searchInput") {
      state.search = e.target.value;
      renderMenu();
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
        err.textContent = "Erro de validação: informe um nome completo válido (mínimo 3 caracteres).";
        err.hidden = false;
        return;
      }
      if (!email.includes("@") || !email.includes(".")) {
        err.textContent = "Erro de validação: informe um e-mail válido.";
        err.hidden = false;
        return;
      }
      if (!consentTerms) {
        err.textContent = "LGPD: É obrigatório aceitar a Política de Privacidade para criar seu cadastro.";
        err.hidden = false;
        return;
      }

      const previousPoints = state.user && !state.user.anonymous ? state.user.points : 160; // 160 pts iniciais (Nível Prata) para demonstração
      state.user = {
        name,
        email,
        cpfOrPhone: phone,
        points: previousPoints,
        consentTerms,
        consentMarketing,
        anonymous: false
      };
      addAuditLog("Matriz Global", "LGPD Consent", `Cadastro/consentimento registrado para ${email}`);
      saveState();
      updateHeaderControls();
      document.getElementById("authModal").classList.remove("open");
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
