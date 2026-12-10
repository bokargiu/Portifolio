/**
 * Configurações gerais do site.
 * Altere aqui para mudar contato, redes sociais, menu e proteção contra spam
 * sem precisar mexer nos componentes.
 */

export interface ContactSubject {
  id: string;
  label: string;
}

export interface NavLink {
  /** id do elemento na página para onde o link rola */
  id: string;
  label: string;
}

export const siteConfig = {
  brand: 'Bokargiu',

  owner: {
    name: 'Erick Julio Staack',
    firstName: 'Erick',
  },

  social: {
    github: 'https://github.com/bokargiu',
    linkedin: 'https://www.linkedin.com/in/erick-julio-staack/',
  },

  /** Itens do menu do header */
  nav: [
    { id: 'sobre', label: 'Sobre' },
    { id: 'tecnologias', label: 'Tecnologias' },
    { id: 'projetos', label: 'Projetos' },
  ] as NavLink[],

  contact: {
    whatsapp: {
      /** Formato internacional, só números: 55 (Brasil) + DDD + número */
      number: '5547997615154',
      display: '(47) 99761-5154',
    },

    /** Opções do campo "Assunto" no formulário */
    subjects: [
      { id: 'orcamento', label: 'Orçamento' },
      { id: 'contato', label: 'Contato' },
      { id: 'outro', label: 'Outro' },
    ] as ContactSubject[],

    /** Texto que chega no WhatsApp */
    buildMessage: (name: string, subject: string, message: string): string =>
      `Olá! Me chamo ${name} e vim pelo seu portfólio.\n` +
      `*Assunto:* ${subject}\n\n` +
      `${message}`,
  },

  antiSpam: {
    /** Tempo mínimo (segundos) entre abrir o formulário e enviar. Bots costumam ser instantâneos. */
    minSecondsBeforeSend: 4,
    /** Intervalo mínimo (segundos) entre um envio e outro no mesmo navegador */
    cooldownSeconds: 120,
    /** Tamanho mínimo e máximo da mensagem */
    minMessageLength: 10,
    maxMessageLength: 1000,
  },
};

/** Monta o link do WhatsApp já com a mensagem preenchida */
export function whatsappLink(text: string): string {
  return `https://wa.me/${siteConfig.contact.whatsapp.number}?text=${encodeURIComponent(text)}`;
}
