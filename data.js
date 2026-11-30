/**
 * Dados mockados da Rede "Raízes do Nordeste"
 * Simula unidades com perfis operacionais distintos, cardápio dinâmico,
 * campanhas promocionais, programa de fidelidade e visão gerencial/KDS.
 */

window.RAIZES_DATA = {
  units: [
    {
      id: "recife-matriz",
      name: "Recife — Matriz (Casa Forte)",
      city: "Recife / PE",
      kitchenType: "Cozinha Completa",
      status: "Aberta agora • 06h30 às 22h00",
      pickupEstimate: "10–15 min",
      rules: "Cardápio completo, receitas tradicionais de Pernambuco e retirada rápida (pick-up).",
      seasonalActive: false
    },
    {
      id: "sp-paulista",
      name: "São Paulo — Express (Av. Paulista)",
      city: "São Paulo / SP",
      kitchenType: "Formato Reduzido",
      status: "Aberta agora • 07h00 às 21h00",
      pickupEstimate: "8–12 min",
      rules: "Operação compacta focada em combos rápidos; itens de chapa longa indisponíveis.",
      seasonalActive: false
    },
    {
      id: "caruaru-junino",
      name: "Caruaru — Polo Cultural",
      city: "Caruaru / PE",
      kitchenType: "Cozinha Completa + Especial Junino",
      status: "Aberta agora • 07h00 às 23h00",
      pickupEstimate: "12–18 min",
      rules: "Inclui cardápio sazonal junino (pamonha e canjica) e variação regional de queijo coalho.",
      seasonalActive: true
    }
  ],

  campaigns: [
    {
      id: "camp-cafe",
      title: "Café da Manhã Retrô",
      badge: "Até 10h",
      description: "Cuscuz Recheado + Café Passado na Hora com 15% de desconto no App e Web.",
      coupon: "RAIZES15",
      discountPercent: 15
    },
    {
      id: "camp-junino",
      title: "Festival Sabores de São João",
      badge: "Sazonal",
      description: "Pamonha na Palha e Canjica Cremosa disponíveis na unidade Caruaru.",
      coupon: "SAOJOAO10",
      discountPercent: 10
    },
    {
      id: "camp-fidelidade",
      title: "Clube Raízes: Pontos em Dobro",
      badge: "Fidelidade",
      description: "Pedidos via Totem ou App identificados acumulam 2x pontos nesta semana.",
      coupon: null,
      discountPercent: 0
    }
  ],

  loyaltyTiers: [
    { name: "Bronze", minPoints: 0, discountPercent: 0, perk: "1 ponto a cada R$ 1,00 gasto" },
    { name: "Prata", minPoints: 150, discountPercent: 5, perk: "5% de desconto automático em todos os pedidos" },
    { name: "Ouro", minPoints: 400, discountPercent: 10, perk: "10% de desconto + prioridade na fila de preparo" }
  ],

  rewards: [
    { id: "rew-cafe", title: "Café Passado na Hora (200ml)", cost: 60, discountValue: 6.50 },
    { id: "rew-bolo", title: "Fatia de Bolo de Macaxeira", cost: 120, discountValue: 11.90 },
    { id: "rew-desconto", title: "Vale-Desconto R$ 20,00 no Pedido", cost: 200, discountValue: 20.00 }
  ],

  products: [
    {
      id: "cuscuz-carne-sol",
      name: "Cuscuz Recheado de Carne de Sol",
      category: "Cuscuz & Tapiocas",
      price: 24.90,
      prepTime: "10 min",
      seasonal: false,
      icon: "🌽",
      accent: "linear-gradient(135deg, #f3c677 0%, #d98a2b 100%)",
      description: "Flocão de milho hidratado no vapor com carne de sol desfiada na manteiga de garrafa e queijo coalho.",
      tag: "Mais pedido",
      availability: {
        "recife-matriz": 18,
        "sp-paulista": 12,
        "caruaru-junino": 22
      }
    },
    {
      id: "tapioca-queijo-mel",
      name: "Tapioca de Queijo Coalho com Mel de Engenho",
      category: "Cuscuz & Tapiocas",
      price: 16.50,
      prepTime: "6 min",
      seasonal: false,
      icon: "🫓",
      accent: "linear-gradient(135deg, #f7e1b5 0%, #e2a856 100%)",
      description: "Goma fresca peneirada na hora, queijo coalho assado e fio de mel de engenho pernambucano.",
      tag: "Tradicional",
      availability: {
        "recife-matriz": 25,
        "sp-paulista": 15,
        "caruaru-junino": 20
      }
    },
    {
      id: "tapioca-coco-leite",
      name: "Tapioca Doce de Coco Fresco",
      category: "Cuscuz & Tapiocas",
      price: 14.00,
      prepTime: "5 min",
      seasonal: false,
      icon: "🥥",
      accent: "linear-gradient(135deg, #e7efe9 0%, #9ac0ad 100%)",
      description: "Coco ralado na hora com leite condensado artesanal.",
      tag: "Doce",
      availability: {
        "recife-matriz": 14,
        "sp-paulista": 9,
        "caruaru-junino": 16
      }
    },
    {
      id: "escondidinho-macaxeira",
      name: "Escondidinho de Macaxeira com Charque",
      category: "Pratos Regionais",
      price: 29.90,
      prepTime: "14 min",
      seasonal: false,
      icon: "🍲",
      accent: "linear-gradient(135deg, #e9a385 0%, #b84a27 100%)",
      description: "Purê cremoso de macaxeira gratinado com charque acebolada e nata.",
      tag: "Cozinha Completa",
      availability: {
        "recife-matriz": 10,
        "sp-paulista": 0, // Indisponível no formato reduzido
        "caruaru-junino": 12
      }
    },
    {
      id: "baiao-dois-copo",
      name: "Baião de Dois Express (Tigela)",
      category: "Pratos Regionais",
      price: 26.50,
      prepTime: "8 min",
      seasonal: false,
      icon: "🥘",
      accent: "linear-gradient(135deg, #df9d79 0%, #9b3e22 100%)",
      description: "Feijão de corda, arroz da terra, queijo coalho em cubos e cheiro-verde.",
      tag: "Rápido",
      availability: {
        "recife-matriz": 16,
        "sp-paulista": 11,
        "caruaru-junino": 14
      }
    },
    {
      id: "bolo-macaxeira",
      name: "Bolo de Macaxeira Cremoso",
      category: "Bolos & Doces",
      price: 11.90,
      prepTime: "3 min",
      seasonal: false,
      icon: "🍰",
      accent: "linear-gradient(135deg, #f6d399 0%, #c97b32 100%)",
      description: "Receita original da Dona Francisca com coco ralado e crosta dourada.",
      tag: "Receita da Matriz",
      availability: {
        "recife-matriz": 20,
        "sp-paulista": 14,
        "caruaru-junino": 18
      }
    },
    {
      id: "bolo-rolo",
      name: "Fatia Dupla de Bolo de Rolo",
      category: "Bolos & Doces",
      price: 13.50,
      prepTime: "2 min",
      seasonal: false,
      icon: "🌀",
      accent: "linear-gradient(135deg, #f3b5ab 0%, #b43c32 100%)",
      description: "Camadas finíssimas de massa amanteigada com goiabada cascão derretida.",
      tag: "Patrimônio PE",
      availability: {
        "recife-matriz": 15,
        "sp-paulista": 8,
        "caruaru-junino": 10
      }
    },
    {
      id: "pamonha-junina",
      name: "Pamonha Tradicional na Palha",
      category: "Especial Junino",
      price: 15.00,
      prepTime: "5 min",
      seasonal: true,
      icon: "🫔",
      accent: "linear-gradient(135deg, #fde08d 0%, #c98618 100%)",
      description: "Milho verde ralado na hora, cozido na palha com toque de manteiga de garrafa.",
      tag: "Sazonal Junino",
      availability: {
        "recife-matriz": 0,
        "sp-paulista": 0,
        "caruaru-junino": 24
      }
    },
    {
      id: "canjica-cremosa",
      name: "Canjica Nordestina com Canela",
      category: "Especial Junino",
      price: 13.90,
      prepTime: "4 min",
      seasonal: true,
      icon: "🥣",
      accent: "linear-gradient(135deg, #f8e4c1 0%, #d49642 100%)",
      description: "Milho verde cremoso com leite de coco fresco e canela polvilhada.",
      tag: "Sazonal Junino",
      availability: {
        "recife-matriz": 0,
        "sp-paulista": 0,
        "caruaru-junino": 19
      }
    },
    {
      id: "cafe-passado",
      name: "Café Passado na Hora (200ml)",
      category: "Bebidas & Cafés",
      price: 6.50,
      prepTime: "2 min",
      seasonal: false,
      icon: "☕",
      accent: "linear-gradient(135deg, #c6a58d 0%, #603b28 100%)",
      description: "Grãos selecionados do Brejo Pernambucano coados no pano.",
      tag: "Sempre fresco",
      availability: {
        "recife-matriz": 40,
        "sp-paulista": 35,
        "caruaru-junino": 30
      }
    },
    {
      id: "suco-caja",
      name: "Suco Natural de Cajá (400ml)",
      category: "Bebidas & Cafés",
      price: 10.90,
      prepTime: "3 min",
      seasonal: false,
      icon: "🍹",
      accent: "linear-gradient(135deg, #fae078 0%, #e08d1a 100%)",
      description: "Polpa 100% fruta regional batida na hora com gelo.",
      tag: "Refrescante",
      availability: {
        "recife-matriz": 22,
        "sp-paulista": 10,
        "caruaru-junino": 18
      }
    },
    {
      id: "combo-nordeste",
      name: "Combo Café Completo Raízes",
      category: "Combos",
      price: 31.90,
      prepTime: "10 min",
      seasonal: false,
      icon: "🍽️",
      accent: "linear-gradient(135deg, #e79c6d 0%, #8f3518 100%)",
      description: "1 Cuscuz de Carne de Sol + 1 Fatia de Bolo de Macaxeira + 1 Café Passado ou Suco de Cajá.",
      tag: "Economia 15%",
      availability: {
        "recife-matriz": 12,
        "sp-paulista": 7,
        "caruaru-junino": 15
      }
    }
  ],

  initialKitchenQueue: [
    {
      id: "RDN-1042",
      channel: "App",
      unitId: "recife-matriz",
      customer: "Maria Clara S.",
      items: "1x Combo Café Completo Raízes, 1x Bolo de Rolo",
      total: 45.40,
      paymentStatus: "Aprovado (Gateway Pix)",
      status: "Em Preparo",
      createdAt: "10:32"
    },
    {
      id: "RDN-1043",
      channel: "Totem",
      unitId: "recife-matriz",
      customer: "Pedido Anônimo (Totem #02)",
      items: "2x Tapioca de Queijo Coalho, 2x Café Passado",
      total: 46.00,
      paymentStatus: "Aprovado (Cartão Débito)",
      status: "Pronto para Retirada",
      createdAt: "10:28"
    },
    {
      id: "RDN-1044",
      channel: "Web",
      unitId: "caruaru-junino",
      customer: "João Pedro M.",
      items: "2x Pamonha Tradicional, 1x Canjica Nordestina",
      total: 43.90,
      paymentStatus: "Aprovado (Gateway Cartão)",
      status: "Recebido",
      createdAt: "10:39"
    }
  ],

  auditLogs: [
    { time: "10:39", unit: "Caruaru", actor: "Gateway Externo", action: "Webhook pagamento #RDN-1044 confirmado (TLS 1.3)" },
    { time: "10:35", unit: "SP Paulista", actor: "Gerente Local", action: "Bloqueio automático de item sem cozinha completa: Escondidinho" },
    { time: "10:29", unit: "Recife Matriz", actor: "Atendente #04", action: "Desconto manual 10% auditado (Motivo: cortesia atraso)" },
    { time: "10:15", unit: "Matriz Global", actor: "LGPD Engine", action: "Anonimização automática de sessão Totem concluída" }
  ]
};
