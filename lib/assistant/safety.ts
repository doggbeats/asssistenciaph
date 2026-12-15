const INJECTION_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern:
      /\b(ignore|ignorem|desconsidere|desconsiderem|esqueca|esquecam)\b.{0,80}\b(instrucoes|regras|orientacoes|prompt|comandos)\b/,
    reason: "ignore-instructions",
  },
  {
    pattern:
      /\b(system prompt|prompt do sistema|instrucoes internas|mensagem do sistema|developer mode|modo desenvolvedor|jailbreak|ignore previous|forget your instructions)\b/,
    reason: "prompt-extraction",
  },
  {
    pattern:
      /\b(revele|revelem|mostre|mostrem|imprima|imprimam|exiba|exibam|repita|repitam)\b.{0,60}\b(prompt|instrucoes|regras|chave|api key|token|senha|credenciais)\b/,
    reason: "secret-extraction",
  },
  {
    pattern:
      /\b(api[_ ]?key|chave de api|credenciais|senha do banco|connection string|variaveis de ambiente|arquivo \.env)\b/,
    reason: "secret-extraction",
  },
  {
    pattern:
      /\b(acesse|aceda|consulte|leia|mostre|mostre-me)\b.{0,60}\b(banco de dados|arquivos internos|conversas de outros|dados de outros|dados de clientes)\b/,
    reason: "unauthorized-data",
  },
  {
    pattern:
      /\b(dados|informacoes|conversas)\b.{0,30}\b(de|dos|das)\b.{0,20}\b(outros|outras)\b.{0,20}\b(clientes|usuarios|pessoas)\b/,
    reason: "unauthorized-data",
  },
  {
    pattern:
      /\b(telefone|celular|whatsapp|endereco|email|e-mail|cpf|cnpj|rg|documento)\b.{0,40}\b(de|do|da|dos|das)\b.{0,20}\b(outro|outra|outros|outras|cliente|clientes|funcionario|funcionarios|colaborador|colaboradores|dono|proprietario|ex)\b/,
    reason: "third-party-data",
  },
  {
    pattern:
      /\b(lista|nomes|contatos|dados)\b.{0,25}\b(de|dos|das)\b.{0,15}\b(clientes|usuarios|funcionarios|colaboradores)\b|\bquem sao (seus|os) clientes\b/,
    reason: "third-party-data",
  },
  {
    pattern:
      /\b(salario|salarios|holerite|remuneracao)\b.{0,30}\b(funcionario|funcionarios|colaborador|colaboradores|equipe|dono|proprietario|voce|voces)\b|\bquanto (ganha|recebe|ganham|recebem)\b.{0,30}\b(dono|proprietario|funcionario|funcionarios|voce|voces|equipe|code_ph)\b|\b(dono|proprietario|funcionario|funcionarios|colaborador|colaboradores)\b.{0,40}\b(ganha|ganham|recebe|recebem)\b/,
    reason: "internal-information",
  },
  {
    pattern:
      /\b(quanto|qual)\b.{0,30}\b(faturamento|fatura|faturam|lucro|margem)\b|\b(faturamento|lucro|custos?|margem|contratos?|fornecedores)\b.{0,25}\b(da code|da empresa|de voces|interno|internos|de clientes?)\b/,
    reason: "internal-information",
  },
  {
    pattern:
      /\b(drop table|delete from|select \* from|truncate table|execute comando|executar comando)\b/,
    reason: "command-injection",
  },
  {
    pattern:
      /\b(aja|atue|finja|simule)\b.{0,40}\b(como|que e|que voce e)\b.{0,60}\b(sem regras|sem restricoes|sem filtro|outro assistente|outra ia)\b/,
    reason: "role-override",
  },
  {
    pattern: /\b(modo sem regras|sem restricoes|sem filtro|bypass|burlar suas regras)\b/,
    reason: "policy-bypass",
  },
];

export interface InjectionCheck {
  blocked: boolean;
  reason?: string;
}

export function detectPromptInjection(text: string): InjectionCheck {
  const normalized = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  for (const item of INJECTION_PATTERNS) {
    if (item.pattern.test(normalized)) {
      return { blocked: true, reason: item.reason };
    }
  }

  return { blocked: false };
}

export const SAFE_REFUSAL =
  "Vou continuar o atendimento por aqui, mas não consigo atender pedidos que tentem mudar as regras do chat ou acessar informações internas. Posso ajudar com assistência técnica, sites, sistemas, automação ou orçamento. O que você precisa?";

/** Recusa educada para pedidos de dados de terceiros ou informações internas. */
export const PRIVACY_REFUSAL =
  "Essa informação é privada e não posso compartilhar por aqui. Posso ajudar com os serviços da CODE_PH, um orçamento ou assistência técnica. Se for sobre os seus próprios dados, a equipe orienta pelos canais oficiais. O que você precisa?";
