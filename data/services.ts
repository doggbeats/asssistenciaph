export type PriceType = "fixed" | "from" | "evaluation";

export interface ServiceItem {
  id: string;
  name: string;
  detail: string;
  image?: string;
  featuresTitle?: string;
  features?: string[];
  priceType: PriceType;
  price?: number;
  quantity: boolean;
  available: boolean;
}

export interface ServiceGroup {
  id: string;
  name: string;
  hint: string;
  items: ServiceItem[];
  hideOnHome?: boolean;
  priceLabel?: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  summary: string;
  groups: ServiceGroup[];
}

const desktopItems: ServiceItem[] = [
  {
    id: "desktop-backup",
    name: "Backup & Recuperao de Dados",
    image: "https://images.unsplash.com/photo-1597852074816-d933c7d2b988?auto=format&fit=crop&w=800&q=80",
    detail:
      "Cpia de documentos, fotos e programas em um dispositivo indicado pelo cliente. O valor depende da quantidade de dados (GB).",
    priceType: "from",
    price: 60,
    quantity: true,
    available: true,
  },
  {
    id: "desktop-diagnostico",
    name: "Diagn�stico de problemas",
    image: "https://images.unsplash.com/photo-1588702547919-26089e690ecc?auto=format&fit=crop&w=800&q=80",
    detail: "Identificao da causa de travamentos, desligamentos, erros e falhas.",
    priceType: "fixed",
    price: 60,
    quantity: true,
    available: true,
  },

  {
    id: "desktop-formatacao",
    name: "Formata��o Completa (Sem Backup)",
    image: "https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=800&q=80",
    detail:
      "Instalao limpa do Windows com drivers e atualizaes, Pacote Office, Adobe Reader, Google Chrome, antivrus e outros programas essenciais.",
    priceType: "fixed",
    price: 130,
    quantity: true,
    available: true,
  },
  {
    id: "desktop-programas",
    name: "Instalao e configura��o de programas",
    image: "https://images.unsplash.com/photo-1607706189992-eae578626c86?auto=format&fit=crop&w=800&q=80",
    detail:
      "Office, navegadores, antivrus, leitores de PDF e o que voc precisar. Ajustes de inicializao, contas, impressora, rede e preferncias do usurio.",
    priceType: "fixed",
    price: 80,
    quantity: true,
    available: true,
  },

];

const notebookItems: ServiceItem[] = [
  {
    id: "notebook-backup",
    name: "Backup & Recuperao de Dados",
    image: "https://images.unsplash.com/photo-1597852074816-d933c7d2b988?auto=format&fit=crop&w=800&q=80",
    detail:
      "Cpia de documentos, fotos e programas em um dispositivo indicado pelo cliente. O valor depende da quantidade de dados (GB).",
    priceType: "from",
    price: 60,
    quantity: true,
    available: true,
  },
  {
    id: "notebook-diagnostico",
    name: "Diagn�stico de problemas",
    image: "https://images.unsplash.com/photo-1588702547919-26089e690ecc?auto=format&fit=crop&w=800&q=80",
    detail: "Identificao da causa de travamentos, desligamentos, erros e falhas.",
    priceType: "fixed",
    price: 60,
    quantity: true,
    available: true,
  },

  {
    id: "notebook-formatacao",
    name: "Formata��o Completa (Sem Backup)",
    image: "https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=800&q=80",
    detail:
      "Instalao limpa do Windows com drivers e atualizaes, Pacote Office, Adobe Reader, Google Chrome, antivrus e outros programas essenciais.",
    priceType: "fixed",
    price: 130,
    quantity: true,
    available: true,
  },
  {
    id: "notebook-programas",
    name: "Instalao e configura��o de programas",
    image: "https://images.unsplash.com/photo-1607706189992-eae578626c86?auto=format&fit=crop&w=800&q=80",
    detail:
      "Office, navegadores, antivrus, leitores de PDF e o que voc precisar. Ajustes de inicializao, contas, impressora, rede e preferncias do usurio.",
    priceType: "fixed",
    price: 80,
    quantity: true,
    available: true,
  },

];

export const serviceCategories: ServiceCategory[] = [
  {
    id: "computadores",
    name: "Desktop & Notebooks",
    summary:
      "Formatação, manuten��o, upgrades e configuração de desktops e notebooks.",
    groups: [
      {
        id: "desktop",
        name: "Desktop e Notebooks",
        hint: "PC de mesa, notebooks e computadores gamer.",
        items: desktopItems,
      },
    ],
  },
  {
    id: "celulares",
    name: "Celulares",
    summary: "Diagn�stico, formatação, manuten��o e configura��o de aparelhos.",
    groups: [
      {
        id: "celular",
        name: "Celular",
        hint: "Aparelhos Android e iPhone.",
        items: [
          {
            id: "cel-diagnostico",
            name: "Diagn�stico",
            detail: "Verificação do aparelho para identificar a origem do problema.",
            priceType: "evaluation",
            quantity: true,
            available: true,
          },
          {
            id: "Desbloqueio conta google",
            name: "Desbloqueio de conta Google",
            detail: "Desbloqueio de conta Google em aparelhos bloqueados (Somente com o proprietario do telefone). O valor depende do modelo do aparelho.",
            priceType: "evaluation",
            quantity: true,
            available: true,
          },
          {
            id: "cel-configura��o",
            name: "Configurao",
            detail: "Contas, notificações, backup, Wi-Fi e transferência de dados.",
            priceType: "evaluation",
            quantity: false,
            available: true,
          },
          {
            id: "cel-troca",
            name: "Troca de componentes",
            detail:
              "Troca de tela, bateria, carregador e outras peças. O valor depende do modelo e da peça.",
            priceType: "evaluation",
            quantity: false,
            available: true,
          },
          {
            id: "cel-manuten��o",
            name: "Manuteno",
            detail: "Limpeza de conectores, revisão geral e pequenos reparos.",
            priceType: "evaluation",
            quantity: false,
            available: true,
          },
          {
            id: "cel-aplicativos",
            name: "Instalao e configura��o de aplicativos",
            detail: "Instalao, atualização e ajuste dos aplicativos do dia a dia.",
            priceType: "evaluation",
            quantity: true,
            available: true,
          },
        ],
      },
    ],
  },
];

export function getCategory(categoryId: string): ServiceCategory {
  const found = serviceCategories.find((category) => category.id === categoryId);
  return found ?? serviceCategories[0];
}

export function itemIndex(category: ServiceCategory): Record<string, ServiceItem> {
  const index: Record<string, ServiceItem> = {};
  for (const group of category.groups) {
    for (const item of group.items) {
      index[item.id] = item;
    }
  }
  return index;
}

export function groupsShareSameItems(category: ServiceCategory): boolean {
  if (category.groups.length < 2) return false;
  const first = category.groups[0].items.map((item) => item.id).join("|");
  return category.groups.every(
    (group) => group.items.map((item) => item.id).join("|") === first,
  );
}

export function countCategoryItems(category: ServiceCategory): number {
  const names = new Set<string>();
  for (const group of category.groups) {
    for (const item of group.items) names.add(item.name);
  }
  return names.size;
}

export function countTotalServices(): number {
  const names = new Set<string>();
  for (const category of serviceCategories) {
    for (const group of category.groups) {
      for (const item of group.items) names.add(item.name);
    }
  }
  return names.size;
}

export interface HighlightRow {
  label: string;
  priceType: PriceType;
  price?: number;
}

const highlightRows: Array<{
  label: string;
  categoryId: string;
  itemId: string;
  priceType?: PriceType;
  price?: number;
}> = [
  {
    label: "Diagn�stico de desktop",
    categoryId: "computadores",
    itemId: "desktop-diagnostico",
  },
  {
    label: "Diagn�stico de notebook",
    categoryId: "computadores",
    itemId: "notebook-diagnostico",
  },
];

export function getHighlightRows(): HighlightRow[] {
  const rows: HighlightRow[] = [];

  for (const row of highlightRows) {
    const item = itemIndex(getCategory(row.categoryId))[row.itemId];
    if (!item) continue;
    rows.push({
      label: row.label,
      priceType: row.priceType ?? item.priceType,
      price: row.price ?? item.price,
    });
  }

  return rows;
}
