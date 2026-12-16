const role = 'Nutricionista'
// The ethics code requires nutritionists to show their registration number.
const crn = 'CRN-11 20771'

export const content = {
  // The public address, with no trailing slash.
  siteUrl: 'https://daianefernandes.ntr.br',
  // Digits only, country code included.
  whatsappNumber: '5585999328397',
  name: 'Daiane Fernandes',
  role,
  crn,
  city: 'Fortaleza',
  state: 'CE',
  instagram: {
    handle: '@daianefernandes.nutri',
    url: 'https://instagram.com/daianefernandes.nutri',
    label: 'Instagram @daianefernandes.nutri (abre em nova aba)',
  },
  whatsappMessage: 'Olá, Daiane! Gostaria de informações sobre o acompanhamento nutricional.',
  meta: {
    title: 'Daiane Fernandes | Nutricionista Online',
    description:
      'Daiane Fernandes, nutricionista online. Alimentação saudável, planejamento individualizado e orientação nutricional com equilíbrio e sem extremismos.',
    socialDescription: 'Acompanhamento nutricional online, individualizado e sem extremismos.',
  },
  header: {
    menuLabel: 'Menu principal',
    links: [
      { href: '#sobre', label: 'Sobre mim' },
      { href: '#atendimento', label: 'Como posso ajudar' },
      { href: '#processo', label: 'Acompanhamento' },
      { href: '#avaliacoes', label: 'Avaliações' },
      { href: '#duvidas', label: 'Dúvidas' },
    ],
    cta: 'Agendar consulta',
  },
  hero: {
    // Follows her role and registration number.
    eyebrowDetail: 'atendimento online',
    title: 'Comer bem pode ser mais simples do que parece.',
    subtitle:
      'Acompanhamento nutricional para melhorar sua alimentação, cuidar da saúde e alcançar seus objetivos — com equilíbrio, flexibilidade e sem extremismos.',
    cta: 'Quero cuidar da minha alimentação',
    note: 'Orientações que respeitam sua rotina e suas escolhas.',
    photoAlt: 'Daiane Fernandes, nutricionista',
  },
  about: {
    eyebrow: 'Muito prazer',
    title: 'Sou Daiane Fernandes, nutricionista.',
    paragraphs: [
      'Acredito que uma alimentação saudável precisa fazer sentido na vida real — não apenas no papel.',
      'Meu trabalho é compreender seus objetivos, sua rotina, suas preferências e suas necessidades para construir, com você, estratégias alimentares práticas e individualizadas.',
      'Uno educação nutricional, planejamento alimentar e conhecimento científico para ajudar você a cuidar da saúde com mais autonomia, sem regras desnecessárias.',
    ],
    cta: 'Conheça meu acompanhamento',
    caption: ['Ciência', 'Escuta', 'Equilíbrio'],
    photoAlt: 'Daiane Fernandes sorrindo, sentada em um ambiente claro e acolhedor',
  },
  help: {
    eyebrow: 'Para diferentes objetivos',
    title: 'Como posso ajudar você?',
    lead: 'Não existe um único caminho para comer melhor. O cuidado começa por entender o que é importante para você.',
    cards: [
      {
        art: 'plate',
        label: '01 / HÁBITOS',
        title: 'Alimentação saudável',
        text: 'Desenvolva hábitos e escolhas mais equilibradas, de forma possível para o seu dia a dia.',
      },
      {
        art: 'path',
        label: '02 / OBJETIVOS',
        title: 'Emagrecimento e composição corporal',
        text: 'Planejamento individualizado para objetivos estéticos, sem promessas ou restrições desnecessárias.',
      },
      {
        art: 'sprout',
        label: '03 / BEM-ESTAR',
        title: 'Saúde e qualidade de vida',
        text: 'Orientações nutricionais para prevenção e cuidado de necessidades clínicas dentro do escopo do atendimento.',
      },
      {
        art: 'planner',
        label: '04 / ROTINA',
        title: 'Organização alimentar',
        text: 'Estratégias práticas para organizar refeições e escolhas em meio a uma rotina corrida.',
      },
      {
        art: 'tangle',
        label: '05 / FLEXIBILIDADE',
        title: 'Menos regras, mais equilíbrio',
        text: 'Para quem se frustrou com orientações rígidas e busca uma forma mais sustentável de se alimentar.',
      },
      {
        art: 'book',
        label: '06 / CONHECIMENTO',
        title: 'Educação alimentar',
        text: 'Aprenda a entender os alimentos e a fazer escolhas com mais autonomia e segurança.',
      },
    ],
    note: 'Se você se identificou, podemos construir um caminho que faça sentido para sua realidade.',
    controls: {
      previous: 'Área anterior',
      next: 'Próxima área',
      goTo: 'Áreas: ir para a posição',
    },
  },
  approach: {
    eyebrow: 'Minha abordagem',
    title: 'Uma nutrição que se adapta à sua vida.',
    items: [
      {
        label: 'Individualidade',
        text: 'Orientações pensadas para suas necessidades, rotina e preferências.',
      },
      {
        label: 'Ciência',
        text: 'Condutas fundamentadas em evidências, sem modismos ou soluções milagrosas.',
      },
      {
        label: 'Flexibilidade',
        text: 'Uma alimentação equilibrada pode incluir os alimentos de que você gosta.',
      },
      {
        label: 'Autonomia',
        text: 'Conhecimento para fazer escolhas com confiança, dentro e fora da consulta.',
      },
    ],
  },
  howItWorks: {
    eyebrow: 'O processo',
    title: 'Como funciona o acompanhamento?',
    lead: 'Consultas online com atenção à sua história e ajustes ao longo do caminho.',
    steps: [
      {
        title: 'Primeira consulta',
        text: 'Conversamos sobre seus objetivos, histórico de saúde, alimentação, rotina e preferências. Realizamos a avaliação nutricional.',
      },
      {
        title: 'Planejamento alimentar',
        text: 'Definimos estratégias e, quando indicado, um plano alimentar individualizado, prático e flexível.',
      },
      {
        title: 'Acompanhamento',
        text: 'Nos retornos, avaliamos sua evolução, esclarecemos dúvidas e ajustamos o planejamento conforme necessário.',
      },
    ],
    cta: 'Agendar primeira consulta',
  },
  online: {
    eyebrow: 'Atendimento 100% online',
    title: 'Cuide da sua alimentação de onde estiver.',
    paragraphs: [
      'Consultas por videochamada, com privacidade e praticidade, para que o cuidado nutricional se encaixe na sua rotina.',
      'Você recebe orientações individualizadas e acompanhamento de acordo com suas necessidades.',
    ],
    cta: 'Saiba como agendar',
  },
  // Quoted word for word. The ethics code protects patients: publish a review only with written
  // consent, and never one that mentions weight, exams or body changes.
  reviews: {
    eyebrow: 'Avaliações',
    title: 'O que dizem as pessoas atendidas.',
    lead: 'Feedbacks sobre a experiência de consulta, escritos por quem já foi atendida.',
    starsLabel: 'Avaliação: 5 de 5 estrelas',
    items: [
      {
        name: 'Renata',
        date: '16 de outubro de 2026',
        isoDate: '2026-10-16',
        quote: 'Muito atenciosa e tem clareza nas falas',
      },
      {
        name: 'Emilly',
        date: '31 de agosto de 2026',
        isoDate: '2026-08-31',
        quote: 'Uma ótima profissional, atenciosa, delicada. Amei ela',
      },
      {
        name: 'Gabriela',
        date: '12 de agosto de 2026',
        isoDate: '2026-08-12',
        quote:
          'Amei a consulta com a Dai. A profissional tem uma excelente escuta ativa e proposição de acompanhamento e estratégia alimentar humanizada. Super recomendo!',
      },
      {
        name: 'Claudeni',
        date: '18 de julho de 2026',
        isoDate: '2026-07-18',
        quote: 'Super atenciosa, tira todas as suas dúvidas eu gostei',
      },
      {
        name: 'Karlla',
        date: '3 de julho de 2026',
        isoDate: '2026-07-03',
        quote: 'Uma excelente profissional',
      },
    ],
    note: 'Cada acompanhamento é individual: a experiência e os resultados podem variar de pessoa para pessoa.',
    controls: {
      previous: 'Avaliação anterior',
      next: 'Próxima avaliação',
      goTo: 'Avaliações: ir para a posição',
    },
  },
  faq: {
    eyebrow: 'Perguntas frequentes',
    title: 'Talvez você queira saber…',
    items: [
      {
        question: 'Você passa dieta?',
        answer:
          'Sim. Quando indicado, elaboro um plano alimentar individualizado, considerando suas necessidades, seus objetivos e sua rotina. Ele deve facilitar sua vida, não impor regras impossíveis.',
      },
      {
        question: 'Preciso querer emagrecer para consultar?',
        answer:
          'Não. Você pode buscar acompanhamento para melhorar a alimentação, organizar sua rotina ou cuidar da saúde, independentemente de um objetivo de peso.',
      },
      {
        question: 'Vou precisar deixar de comer o que gosto?',
        answer:
          'Não necessariamente. A proposta é construir uma alimentação equilibrada, que considere também suas preferências e seu contexto.',
      },
      {
        question: 'Como funcionam os retornos?',
        answer:
          'A frequência é definida de forma individual, conforme suas necessidades. Nos retornos, avaliamos a evolução e ajustamos as orientações.',
      },
      {
        question: 'Você atende por plano de saúde?',
        answer: 'Não. O atendimento é particular e não é coberto por planos de saúde.',
      },
      {
        question: 'Como funciona o pagamento?',
        answer:
          'As formas de pagamento incluem PIX, cartão e transferência. Para reservar o horário, é necessário antecipar 50% do valor da consulta; o restante é pago antes do atendimento. Os honorários são informados individualmente.',
      },
    ],
  },
  closing: {
    eyebrow: 'O primeiro passo',
    title: 'Vamos encontrar um jeito de comer melhor que faça sentido para você?',
    lead: 'Seus objetivos importam. Sua saúde, sua rotina e seu bem-estar também.',
    cta: 'Agendar consulta',
    line: 'Atendimento online • Agendamento pelo WhatsApp',
  },
  footer: {
    whatsapp: 'WhatsApp',
    service: 'Atendimento nutricional online',
    rights: 'Todos os direitos reservados.',
    // The ethics code asks the site to say it was made with AI support.
    developer: {
      credit: 'Site desenvolvido por',
      name: 'Riva Junior',
      aiNotice: 'com apoio de inteligência artificial.',
      url: 'https://www.linkedin.com/in/rivajunior/',
      label: 'Riva Junior no LinkedIn (abre em nova aba)',
    },
  },
} as const
