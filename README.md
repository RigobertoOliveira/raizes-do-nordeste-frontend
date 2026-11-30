# Rede Raízes do Nordeste — Interface Multicanal (Front-End)

Protótipo funcional desenvolvido em HTML, CSS e JavaScript puros para o **Projeto Multidisciplinar — Trilha Front-End (Opção B)** da UNINTER, baseado no estudo de caso da rede de lanchonetes nordestinas **Raízes do Nordeste**.

O projeto demonstra, com dados mockados no front-end, a jornada de compra integrada em múltiplos canais (Web, App Mobile e Totem), variação de cardápio por unidade, programa de fidelidade, fluxo de pagamento externo desacoplado, acompanhamento em tempo real, visão operacional (KDS e auditoria da matriz) e controles explícitos de LGPD.

---

## Acesso e Publicação (GitHub Pages)

A aplicação é 100% estática na raiz do repositório (`index.html`, `styles.css`, `data.js` e `app.js`), sem etapa de build obrigatória para publicação no GitHub Pages.

- **Repositório:** https://github.com/RigobertoOliveira/raizes-do-nordeste-frontend
- **Aplicação publicada:** https://rigobertooliveira.github.io/raizes-do-nordeste-frontend/

> Desenvolvido por **Rigoberto Oliveira Araujo Neto** (RU: `4652096`) — Rio Claro / SP.

---

## Principais Funcionalidades

### 1. Experiência Multicanal (Web, App e Totem)
- Alternador no topo para simular o mesmo sistema em três contextos:
  - **Web (Navegador):** layout responsivo completo focado em retirada rápida (*pick-up*).
  - **App Mobile:** enquadramento em coluna mobile, focado em pedidos antecipados e clube de pontos.
  - **Totem de Autoatendimento:** botões maiores (área de toque ampliada) e suporte a pedido anônimo sem cadastro prévio.

### 2. Cardápio Dinâmico por Unidade
- Seleção entre três unidades com perfis operacionais distintos:
  - **Recife — Matriz (Casa Forte):** cozinha completa e cardápio tradicional.
  - **São Paulo — Express (Av. Paulista):** formato reduzido (itens de chapa longa ficam indisponíveis automaticamente).
  - **Caruaru — Polo Cultural:** cozinha completa + itens sazonais juninos (*Pamonha* e *Canjica*).
- Filtro por categoria, busca textual em tempo real e controle de disponibilidade/estoque local por unidade.

### 3. Promoções, Fidelidade e Recompensas
- Cupons promocionais aplicáveis no carrinho (`RAIZES15` e `SAOJOAO10`).
- **Clube Raízes** com níveis progressivos (*Bronze*, *Prata* e *Ouro*), cálculo automático de desconto por faixa, acúmulo de pontos a cada pedido confirmado e resgate de recompensas.

### 4. Pagamento Externo Desacoplado
- O front-end não coleta nem armazena dados de cartão.
- Simulação de envio da solicitação a um gateway externo (Pix, Cartão tokenizado ou Vale-Refeição) com dois cenários testáveis:
  - **Aprovação:** gera número do pedido, senha de retirada, atualiza estoque, pontua fidelidade e envia para a fila da cozinha.
  - **Recusa / Timeout (`EXT-402`):** exibe retorno claro ao usuário sem cobrança e registra o evento na trilha de auditoria.

### 5. Acompanhamento de Pedido, KDS e Auditoria
- **Acompanhar Pedido:** linha de progresso em cinco etapas (*Recebido → Pagamento Confirmado → Em Preparo → Pronto para Retirada → Entregue*) com avanço manual simulado.
- **Operação (Cozinha & Matriz):** fila unificada de pedidos por canal (KDS) e registro cronológico de eventos sensíveis para rastreabilidade da franqueadora.

### 6. Conformidade com a LGPD (Lei nº 13.709/2018)
- Aviso inicial explicando o uso de `localStorage` apenas para estado da sessão.
- Cadastro com consentimento granular (termos obrigatórios separados da autorização opcional de marketing).
- Modo anônimo/visitante (minimização de dados).
- Central de Privacidade com alteração de preferência de marketing, exportação dos dados em JSON e anonimização/exclusão imediata.

---

## Estrutura do Projeto

```text
.
├── index.html     # Estrutura semântica, modais e pontos de montagem das seções
├── styles.css     # Folha de estilos mobile-first, variáveis de tema e adaptação por canal
├── data.js        # Dados mockados (unidades, cardápio, campanhas, fidelidade, KDS e auditoria)
├── app.js         # Lógica de estado, renderização, validações, pagamento simulado e LGPD
├── server.js      # Servidor estático local opcional (Node.js/Express) para desenvolvimento
├── package.json   # Scripts auxiliares para ambiente local
└── README.md      # Documentação do repositório
```

---

## Como Executar Localmente

### Opção 1 — Abrindo direto no navegador
Por ser um projeto estático sem dependência de compilação, basta abrir o arquivo `index.html` no navegador ou utilizar a extensão **Live Server** no VS Code.

### Opção 2 — Via Node.js (porta 3000)
```bash
npm install
npm run dev
```
Depois, acesse `http://localhost:3000`.

---

## Roteiro Rápido de Validação (Fluxos Positivos e Negativos)

| Cenário | Passos | Resultado Esperado |
| :--- | :--- | :--- |
| Troca de unidade | Alternar de *Recife* para *São Paulo Express* e *Caruaru* | *Escondidinho* fica indisponível em SP; *Pamonha* e *Canjica* ficam disponíveis apenas em Caruaru |
| Validação de cadastro (LGPD) | Tentar enviar cadastro sem marcar o consentimento obrigatório | Envio bloqueado com mensagem clara de validação |
| Aplicação de cupom | Adicionar itens ao carrinho e aplicar `RAIZES15` | Desconto de 15% calculado sobre o subtotal |
| Pagamento aprovado | Finalizar pedido simulando aprovação do gateway | Pedido criado com senha de retirada, estoque atualizado e entrada na fila da cozinha |
| Falha no gateway externo | Finalizar pedido simulando recusa/timeout | Exibe erro `EXT-402`, mantém carrinho intacto e registra evento na auditoria |
| Privacidade e exclusão | Abrir *Privacidade & LGPD* e clicar em *Anonimizar / Excluir Dados* | Dados do usuário removidos da sessão e evento registrado na trilha |

---

## Publicação no GitHub Pages

1. Suba os arquivos para um repositório público no GitHub.
2. Acesse **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, escolha `main` e a pasta `/ (root)`.
4. Salve e aguarde a geração da URL pública.

---

## Tecnologias Utilizadas

- HTML5 semântico com atributos de acessibilidade (ARIA, rótulos e foco visível)
- CSS3 com variáveis customizadas, Grid/Flexbox e abordagem *Mobile-First*
- JavaScript (ES6+) sem dependências externas no cliente, com persistência em `localStorage`
