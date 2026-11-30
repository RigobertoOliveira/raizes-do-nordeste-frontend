# Rede "Raízes do Nordeste" — Trilha Front-End (Opção B)

Aplicação web responsiva (**Mobile-First**) e multicanal (**Web, App e Totem**) desenvolvida para o Projeto Multidisciplinar da UNINTER, simulando o ecossistema digital da rede de lanchonetes nordestinas **Raízes do Nordeste**.

## Funcionalidades Implementadas (Dados Mockados)
- **Multicanalidade explícita:** Alternador de modo **Web**, **App Mobile** e **Totem de Autoatendimento** com adaptação de layout e área de toque.
- **Cardápio dinâmico por unidade:** Regras e estoques distintos para *Recife (Cozinha Completa)*, *São Paulo Express (Formato Reduzido)* e *Caruaru (Cozinha Completa + Especial Junino)*.
- **Promoções, Campanhas e Fidelidade:** Cupons (`RAIZES15`, `SAOJOAO10`), níveis progressivos (Bronze, Prata, Ouro) e resgate de recompensas.
- **Pagamento Externo Desacoplado:** Fluxo de solicitação ao gateway externo com simulação de retorno **Aprovado** ou **Recusado/Timeout (`EXT-402`)**, sem armazenar dados sensíveis de cartão no front-end.
- **Acompanhamento de Pedido e Visão KDS/Matriz:** Stepper em tempo real (*Recebido → Pagamento Confirmado → Em Preparo → Pronto para Retirada → Entregue*) integrado à fila da cozinha e trilha de auditoria.
- **LGPD na Interface:** Banner de privacidade, checkboxes de consentimento granular (obrigatório vs. marketing opcional), modo anônimo no Totem, exportação (JSON) e anonimização de dados.

## Como Publicar Gratuitamente (Obrigatório para Entrega)
O roteiro exige **link público do repositório Git** e **URL pública funcional**:

1. Crie um repositório público no GitHub (ex.: `raizes-do-nordeste-frontend`).
2. Na pasta do projeto, execute:
   ```bash
   git init
   git add .
   git commit -m "Projeto Multidisciplinar Front-End - Raizes do Nordeste"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/raizes-do-nordeste-frontend.git
   git push -u origin main
   ```
3. No GitHub, acesse **Settings → Pages → Branch: `main` / `/ (root)` → Save**.
4. Aguarde ~1 minuto e copie a URL publicada (`https://SEU_USUARIO.github.io/raizes-do-nordeste-frontend/`).
5. Cole ambos os links no documento `docs/Projeto_Front_End_Raizes_do_Nordeste.html` antes de gerar o PDF final.
