/**
 * Dados mockados da Rede "Raízes do Nordeste"
 * Unidades com perfis operacionais distintos, cardápio dinâmico,
 * campanhas promocionais, programa de fidelidade, fila KDS e auditoria.
 */

window.RAIZES_DATA = {
  units: [
    {
      id: "recife-matriz",
      name: "Recife — Matriz (Casa Forte)",
      shortName: "Recife Matriz",
      city: "Recife / PE",
      kitchenType: "Cozinha Completa",
      status: "Aberta • 06h30 às 22h00",
      pickupEstimate: "10–15 min",
      rules: "Cardápio completo, receitas tradicionais de Pernambuco e retirada rápida (pick-up).",
      seasonalActive: false
    },
    {
      id: "sp-paulista",
      name: "São Paulo — Express (Av. Paulista)",
      shortName: "SP Paulista",
      city: "São Paulo / SP",
      kitchenType: "Formato Reduzido",
      status: "Aberta • 07h00 às 21h00",
      pickupEstimate: "8–12 min",
      rules: "Operação compacta focada em combos rápidos; itens de forno e chapa longa ficam indisponíveis.",
      seasonalActive: false
    },
    {
      id: "caruaru-junino",
      name: "Caruaru — Polo Cultural",
      shortName: "Caruaru",
      city: "Caruaru / PE",
      kitchenType: "Cozinha Completa + Especial Junino",
      status: "Aberta • 07h00 às 23h00",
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
      description: "15% de desconto em pedidos matinais pelo App e Web com o cupom da casa.",
      coupon: "RAIZES15",
      discountPercent: 15
    },
    {
      id: "camp-junino",
      title: "Festival Sabores de São João",
      badge: "Sazonal",
      description: "Pamonha na palha e canjica cremosa disponíveis na unidade Caruaru com 10% OFF.",
      coupon: "SAOJOAO10",
      discountPercent: 10
    },
    {
      id: "camp-fidelidade",
      title: "Clube Raízes: Pontos em Dobro",
      badge: "Fidelidade",
      description: "Pedidos identificados acumulam 2 pontos por real gasto nesta semana.",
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
      origin: "Casa Forte, Recife",
      image: "assets/img/cuscuz-carne-sol.jpg",
      imageAlt: "Cuscuz de milho recheado com carne de sol desfiada, queijo coalho grelhado e manteiga de garrafa",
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
      origin: "Zona da Mata, PE",
      image: "assets/img/tapioca-queijo-mel.jpg",
      imageAlt: "Tapioca fresca dobrada com queijo coalho grelhado e fio de mel de engenho",
      description: "Goma fresca peneirada na hora, queijo coalho assado na chapa e fio de mel de engenho pernambucano.",
      tag: "Tradicional",
      availability: {
        "recife-matriz": 25,
        "sp-paulista": 15,
        "caruaru-junino": 20
      }
    },
    {
      id: "escondidinho-macaxeira",
      name: "Escondidinho de Macaxeira com Charque",
      category: "Pratos Regionais",
      price: 29.90,
      prepTime: "14 min",
      seasonal: false,
      origin: "Cozinha de Forno",
      image: "assets/img/escondidinho-charque.jpg",
      imageAlt: "Escondidinho de macaxeira gratinado com charque em tigela de barro",
      description: "Purê cremoso de macaxeira gratinado no forno com charque acebolada e nata fresca.",
      tag: "Cozinha Completa",
      availability: {
        "recife-matriz": 10,
        "sp-paulista": 0,
        "caruaru-junino": 12
      }
    },
    {
      id: "bolo-rolo",
      name: "Fatia Dupla de Bolo de Rolo",
      category: "Bolos & Doces",
      price: 13.50,
      prepTime: "2 min",
      seasonal: false,
      origin: "Patrimônio de PE",
      image: "assets/img/bolo-rolo.jpg",
      imageAlt: "Duas fatias de bolo de rolo pernambucano com camadas finas de goiabada",
      description: "Camadas finíssimas de massa amanteigada com goiabada cascão derretida e açúcar refinado.",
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
      origin: "Caruaru, PE",
      image: "assets/img/pamonha-junina.jpg",
      imageAlt: "Pamonha tradicional cozida na palha de milho verde ao lado de canjica com canela",
      description: "Milho verde ralado na hora, cozido na palha com toque de manteiga de garrafa.",
      tag: "Sazonal Junino",
      availability: {
        "recife-matriz": 0,
        "sp-paulista": 0,
        "caruaru-junino": 24
      }
    },
    {
      id: "combo-nordeste",
      name: "Combo Café Completo Raízes",
      category: "Combos",
      price: 31.90,
      prepTime: "10 min",
      seasonal: false,
      origin: "Receita da Casa",
      image: "assets/img/hero-cafe-nordeste.jpg",
      imageAlt: "Mesa de café da manhã nordestino com cuscuz, tapioca e café passado na hora",
      description: "1 Cuscuz de Carne de Sol + 1 Fatia de Bolo de Macaxeira + 1 Café Passado ou Suco de Cajá.",
      tag: "Economia 15%",
      availability: {
        "recife-matriz": 12,
        "sp-paulista": 7,
        "caruaru-junino": 15
      }
    },
    {
      id: "tapioca-coco-leite",
      name: "Tapioca Doce de Coco Fresco",
      category: "Cuscuz & Tapiocas",
      price: 14.00,
      prepTime: "5 min",
      seasonal: false,
      origin: "Litoral Nordestino",
      image: "assets/img/tapioca-coco-leite.jpg",
      imageAlt: "Tapioca doce dobrada com coco fresco ralado e fio de leite condensado",
      description: "Coco ralado na hora com leite condensado artesanal servido quente.",
      tag: "Doce",
      availability: {
        "recife-matriz": 14,
        "sp-paulista": 9,
        "caruaru-junino": 16
      }
    },
    {
      id: "baiao-dois-copo",
      name: "Baião de Dois Express (Tigela)",
      category: "Pratos Regionais",
      price: 26.50,
      prepTime: "8 min",
      seasonal: false,
      origin: "Sertão",
      image: "assets/img/baiao-dois.jpg",
      imageAlt: "Tigela de baião de dois com feijão de corda, arroz, queijo coalho grelhado e cheiro-verde",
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
      origin: "Receita Dona Francisca",
      image: "assets/img/bolo-macaxeira.jpg",
      imageAlt: "Fatia de bolo de macaxeira cremoso com crosta dourada e coco ralado",
      description: "Receita original da Dona Francisca com coco ralado fresco e crosta dourada.",
      tag: "Receita da Matriz",
      availability: {
        "recife-matriz": 20,
        "sp-paulista": 14,
        "caruaru-junino": 18
      }
    },
    {
      id: "canjica-cremosa",
      name: "Canjica Nordestina com Canela",
      category: "Especial Junino",
      price: 13.90,
      prepTime: "4 min",
      seasonal: true,
      origin: "Agreste Pernambucano",
      image: "assets/img/canjica-cremosa.jpg",
      imageAlt: "Tigela de barro com canjica nordestina cremosa polvilhada com canela",
      description: "Milho verde cremoso com leite de coco fresco e canela polvilhada na hora.",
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
      origin: "Brejo Pernambucano",
      image: "assets/img/cafe-passado.jpg",
      imageAlt: "Café preto recém-coado no coador de pano em suporte de madeira",
      description: "Grãos selecionados do Brejo Pernambucano coados no pano de algodão.",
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
      origin: "Frutas Regionais",
      image: "assets/img/suco-caja.jpg",
      imageAlt: "Copo alto de suco natural de cajá gelado ao lado de cajás frescos",
      description: "Polpa 100% fruta regional batida na hora com gelo e açúcar opcional.",
      tag: "Refrescante",
      availability: {
        "recife-matriz": 22,
        "sp-paulista": 10,
        "caruaru-junino": 18
      }
    }
  ],

  initialKitchenQueue: [
    {
      id: "RDN-1042",
      channel: "APP",
      unitId: "recife-matriz",
      unitName: "Recife — Matriz (Casa Forte)",
      customer: "Maria Clara S.",
      items: "1x Combo Café Completo Raízes, 1x Fatia Dupla de Bolo de Rolo",
      notes: "Café sem açúcar",
      total: 45.40,
      paymentStatus: "Aprovado (Gateway Pix)",
      status: "Em Preparo",
      stepIndex: 2,
      pickupCode: 418,
      createdAt: "10:32"
    },
    {
      id: "RDN-1043",
      channel: "TOTEM",
      unitId: "recife-matriz",
      unitName: "Recife — Matriz (Casa Forte)",
      customer: "Pedido Anônimo (Totem #02)",
      items: "2x Tapioca de Queijo Coalho, 2x Café Passado",
      notes: "",
      total: 46.00,
      paymentStatus: "Aprovado (Cartão Débito)",
      status: "Pronto para Retirada",
      stepIndex: 3,
      pickupCode: 419,
      createdAt: "10:28"
    },
    {
      id: "RDN-1044",
      channel: "WEB",
      unitId: "caruaru-junino",
      unitName: "Caruaru — Polo Cultural",
      customer: "João Pedro M.",
      items: "2x Pamonha Tradicional, 1x Canjica Nordestina",
      notes: "Canela à parte",
      total: 43.90,
      paymentStatus: "Aprovado (Gateway Cartão)",
      status: "Recebido",
      stepIndex: 0,
      pickupCode: 420,
      createdAt: "10:39"
    }
  ],

  auditLogs: [
    { time: "10:39", unit: "Caruaru", category: "pagamento", actor: "Gateway Externo", action: "Webhook pagamento #RDN-1044 confirmado (TLS 1.3)" },
    { time: "10:35", unit: "SP Paulista", category: "operacao", actor: "Gerente Local", action: "Bloqueio automático de item sem cozinha completa: Escondidinho" },
    { time: "10:29", unit: "Recife Matriz", category: "operacao", actor: "Atendente #04", action: "Desconto manual 10% auditado (Motivo: cortesia atraso)" },
    { time: "10:15", unit: "Matriz Global", category: "lgpd", actor: "LGPD Engine", action: "Anonimização automática de sessão Totem concluída" }
  ]
};
