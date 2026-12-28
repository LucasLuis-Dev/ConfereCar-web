export type TransmissionVerdict = 'AVOID' | 'CAUTION' | 'RELIABLE';

export interface TransmissionNavStep {
  readonly id: string;
  readonly num: string;
  readonly label: string;
}

export interface TransmissionCardData {
  readonly id: string;
  readonly name: string;
  readonly typeLabel: string;
  readonly verdict: TransmissionVerdict;
  readonly verdictLabel: string;
  readonly models: string;
  readonly fluidCost: string;
  readonly fluidInterval: string;
  readonly repairCost: string;
  readonly pros: string;
  readonly risks: string;
  readonly testDriveTip: string;
}

export interface TransmissionSection {
  readonly id: string;
  readonly num: string;
  readonly title: string;
  readonly description: string;
  readonly ruleTitle: string;
  readonly ruleText: string;
  readonly items: readonly TransmissionCardData[];
}

export interface CarTransmissionLookup {
  readonly id: string;
  readonly model: string;
  readonly yearVersion: string;
  readonly sectionId: string;
  readonly transmissionName: string;
  readonly verdict: TransmissionVerdict;
  readonly verdictLabel: string;
  readonly summary: string;
  readonly watchout: string;
}

export const TRANSMISSION_NAV_STEPS: readonly TransmissionNavStep[] = [
  { id: 'cambios-evitar', num: '01', label: 'Automatizados (Evitar)' },
  { id: 'cambios-atencao', num: '02', label: 'Automáticos de atenção' },
  { id: 'cambios-at-confiaveis', num: '03', label: 'Automáticos confiáveis' },
  { id: 'cambios-cvt', num: '04', label: 'Câmbios CVT' },
  { id: 'cambios-manuais', num: '05', label: 'Manuais confiáveis' },
  { id: 'comparativo-cambios', num: '06', label: 'Comparativo rápido' },
];

export const TRANSMISSION_SECTIONS: readonly TransmissionSection[] = [
  {
    id: 'cambios-evitar',
    num: '01',
    title: 'Automatizados e dupla embreagem a seco',
    description:
      'Sistemas que costumam gerar dor de cabeça e desvalorização forte no Brasil. Só valem se o preço estiver muito abaixo da média e com histórico completo de oficina especializada.',
    ruleTitle: 'Regra de ouro (automatizados)',
    ruleText:
      'Para uso diário sem surpresas, prefira a versão manual equivalente desses modelos ou um automático convencional com conversor de torque.',
    items: [
      {
        id: 'powershift',
        name: 'Ford PowerShift (DPS6)',
        typeLabel: 'Dupla embreagem a seco (6 marchas)',
        verdict: 'AVOID',
        verdictLabel: 'Evitar',
        models: 'New Fiesta, Focus, EcoSport (2013–2019)',
        fluidCost: 'R$ 600 a R$ 900',
        fluidInterval: 'Embreagens a seco (revisão periódica)',
        repairCost: 'R$ 6.000 a R$ 14.000',
        pros: 'Trocas rápidas e bom consumo quando 100% em dia.',
        risks: 'Superaquecimento no trânsito, trepidação crônica, falha no módulo TCM e vazamento nos retentores para as embreagens.',
        testDriveTip: 'Arranque em subidas leves e engate ré devagar: qualquer vibração ou demora é sinal claro de desgaste.',
      },
      {
        id: 'dualogic',
        name: 'Fiat Dualogic / Dualogic Plus / GSR',
        typeLabel: 'Automatizado monoembreagem (5 marchas)',
        verdict: 'AVOID',
        verdictLabel: 'Evitar',
        models: 'Palio, Punto, Bravo, Linea, Idea, Argo/Cronos GSR',
        fluidCost: 'R$ 700 a R$ 1.200',
        fluidInterval: 'Fluido do robô a cada 30–40 mil km',
        repairCost: 'R$ 3.500 a R$ 7.500',
        pros: 'Mesma mecânica interna do manual com atuador robótico; consumo próximo ao manual.',
        risks: 'Trancos perceptíveis nas trocas, desgaste do acumulador de pressão, vazamento no robô e falha de bomba.',
        testDriveTip: 'Fique atento se a bomba do robô fica acionando toda hora ao abrir a porta ou em ponto morto.',
      },
      {
        id: 'imotion',
        name: 'VW I-Motion (ASG)',
        typeLabel: 'Automatizado monoembreagem (5 marchas)',
        verdict: 'AVOID',
        verdictLabel: 'Evitar',
        models: 'Gol, Fox, Voyage, Polo, SpaceFox, up!',
        fluidCost: 'R$ 600 a R$ 1.000',
        fluidInterval: 'Fluido do atuador a cada 40 mil km',
        repairCost: 'R$ 3.500 a R$ 7.000',
        pros: 'Baixo consumo na estrada e caixa mecânica simples.',
        risks: 'Acionamento lento em subidas, desgaste de embreagem e atuador eletro-hidráulico caro para revisar.',
        testDriveTip: 'Teste em subida de baixa velocidade; patinação ou aviso "N" piscando no painel indicam falha.',
      },
      {
        id: 'easyr',
        name: "Renault Easy'R",
        typeLabel: 'Automatizado monoembreagem (5 marchas)',
        verdict: 'AVOID',
        verdictLabel: 'Evitar',
        models: 'Sandero e Logan (2015–2018)',
        fluidCost: 'R$ 500 a R$ 900',
        fluidInterval: 'Revisão do atuador e embreagem preventiva',
        repairCost: 'R$ 3.000 a R$ 6.500',
        pros: 'Atuação elétrica (sem vazamento hidráulico de óleo do robô) e bom preço de compra.',
        risks: 'Baixa liquidez na revenda, trocas lentas, dificuldade de encontrar mecânico especializado e embreagem cara.',
        testDriveTip: 'Verifique se há hesitação ou tranco ao reduzir de 2ª para 1ª em lombadas.',
      },
    ],
  },
  {
    id: 'cambios-atencao',
    num: '02',
    title: 'Automáticos que exigem atenção ao histórico',
    description:
      'Não são bombas garantidas como os automatizados a seco, mas pedem comprovação real de troca de fluido e cuidado com o sistema de arrefecimento.',
    ruleTitle: 'Regra de ouro (automáticos de atenção)',
    ruleText:
      'Nunca compre esses câmbios sem testar o carro bem quente (mínimo 20 minutos rodando) e sem separar reserva imediata para troca preventiva de fluido.',
    items: [
      {
        id: 'al4',
        name: 'PSA AL4 / AT8 (DP0)',
        typeLabel: 'Automático convencional (4 marchas)',
        verdict: 'CAUTION',
        verdictLabel: 'Atenção',
        models: 'Peugeot 206, 207, 208 até 2017, 307, 308, C3, C4, Duster/Sandero 2.0 4AT',
        fluidCost: 'R$ 750 a R$ 1.200',
        fluidInterval: 'A cada 40 mil km (parcial ou completa)',
        repairCost: 'R$ 3.500 a R$ 7.500',
        pros: 'Confortável na cidade e com mão de obra especializada já conhecida nos grandes centros.',
        risks: 'Superaquecimento do fluido, desgaste das eletroválvulas (solenoides) e entrada em modo de emergência ("trava em 3ª marcha").',
        testDriveTip: 'Rode quente até passar de 3ª para 4ª; observe se há tranco forte ou mensagem de anomalia no câmbio.',
      },
      {
        id: 'gf6',
        name: 'GM GF6 (6T30 / 6T40)',
        typeLabel: 'Automático convencional (6 marchas)',
        verdict: 'CAUTION',
        verdictLabel: 'Atenção',
        models: 'Onix, Prisma, Cobalt, Spin, Cruze, Tracker antiga (2012–2019)',
        fluidCost: 'R$ 900 a R$ 1.400',
        fluidInterval: 'A cada 50–60 mil km (Dexron VI)',
        repairCost: 'R$ 5.000 a R$ 10.000',
        pros: '6 marchas suaves com bom escalonamento na estrada.',
        risks: 'Unidades sem troca de fluido (muito comum por falta de aviso no manual) sofrem desgaste no corpo de válvulas e trancos entre 2ª e 3ª.',
        testDriveTip: 'Com o carro quente, acelere suave e depois forte observando a passagem de 2ª para 3ª e reduções.',
      },
      {
        id: 'aisin-fiat-jeep',
        name: 'Aisin AT6 (TF-72SC) na linha Fiat / Jeep',
        typeLabel: 'Automático convencional (6 marchas)',
        verdict: 'CAUTION',
        verdictLabel: 'Atenção',
        models: 'Renegade 1.8 AT, Compass 2.0 Flex, Toro 1.8 AT (2016–2021)',
        fluidCost: 'R$ 1.100 a R$ 1.600',
        fluidInterval: 'Trocador de calor preventivo: R$ 1.200 a R$ 2.200',
        repairCost: 'R$ 8.000 a R$ 16.000',
        pros: 'Ótima suavidade e robustez interna quando protegido contra contaminação.',
        risks: 'Risco conhecido de rompimento do trocador de calor, misturando líquido de arrefecimento no óleo do câmbio.',
        testDriveTip: 'Abra o reservatório de água do radiador (frio): procure qualquer vestígio de "borra" ou líquido leitoso/rosado.',
      },
    ],
  },
  {
    id: 'cambios-at-confiaveis',
    num: '03',
    title: 'Automáticos convencionais confiáveis',
    description:
      'Caixas com conversor de torque bem dimensionadas e excelente histórico de durabilidade no Brasil quando recebem troca periódica do fluido especificado.',
    ruleTitle: 'Dica prática',
    ruleText:
      'Mesmo nos câmbios mais confiáveis do mercado, não existe "fluido vitalício" na prática. Troque a cada 40–60 mil km para passar dos 200 mil km tranquilo.',
    items: [
      {
        id: 'aisin-6',
        name: 'Aisin 6 marchas (TF-71SC / AQ160 / AQ250)',
        typeLabel: 'Automático convencional (6 marchas)',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'Polo, Virtus, T-Cross, Nivus, Gol/Voyage 1.6 AT, Peugeot 208/2008/C4 Lounge 2018+',
        fluidCost: 'R$ 950 a R$ 1.500',
        fluidInterval: 'A cada 60 mil km (fluido WS / JWS 3309)',
        repairCost: 'R$ 4.500 a R$ 8.500',
        pros: 'Excelente casamento com motores turbo e aspirados, trocas suaves e ótima durabilidade.',
        risks: 'Custo de troca do fluido e eventuais trancos apenas em unidades muito rodadas sem manutenção.',
        testDriveTip: 'Confira passagens de P para R e D com pé no freio: devem ser suaves e imediatas.',
      },
      {
        id: 'honda-5at',
        name: 'Honda Automático 5 marchas',
        typeLabel: 'Automático convencional (5 marchas)',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'Fit 2009–2014, City 2009–2014, Civic 2007–2016, CR-V',
        fluidCost: 'R$ 700 a R$ 1.100',
        fluidInterval: 'A cada 40–50 mil km (Honda DW-1)',
        repairCost: 'R$ 4.500 a R$ 8.000',
        pros: 'Um dos automáticos mais robustos vendidos no Brasil; muito resistente se usado o óleo original.',
        risks: 'Uso de fluido genérico causa patinação ou trepidação leve.',
        testDriveTip: 'Peça nota fiscal do fluido DW-1 e teste retomadas firmes na estrada.',
      },
      {
        id: 'hyundai-6at',
        name: 'Hyundai / Kia 6 marchas (A6GF1 / A6MF1)',
        typeLabel: 'Automático convencional (6 marchas)',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'HB20 1.6 AT, Creta 1.6/2.0 AT, ix35, Sportage, Cerato',
        fluidCost: 'R$ 850 a R$ 1.300',
        fluidInterval: 'A cada 60 mil km (fluido SP-IV)',
        repairCost: 'R$ 4.500 a R$ 8.000',
        pros: 'Trocas lineares, baixo índice de falha e ótima resistência no uso urbano severo.',
        risks: 'Histórico raro de sensor de temperatura em unidades com muita quilometragem.',
        testDriveTip: 'Avalie se o câmbio mantém a marcha sem ficar "caçando" em subidas médias.',
      },
      {
        id: 'toyota-4at',
        name: 'Toyota Automático 4 marchas (U341E)',
        typeLabel: 'Automático convencional (4 marchas)',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'Corolla 2009–2014, Etios AT, RAV4 antiga',
        fluidCost: 'R$ 800 a R$ 1.200',
        fluidInterval: 'A cada 50–60 mil km (Toyota WS)',
        repairCost: 'R$ 4.000 a R$ 7.500',
        pros: 'Confiabilidade lendária e mecânica extremamente simples.',
        risks: 'Apenas 4 marchas elevam um pouco o giro e o consumo rodoviário frente aos mais novos.',
        testDriveTip: 'Observe se a vareta (quando presente) ou o óleo drenado tem cor vermelha limpa e sem cheiro de queimado.',
      },
    ],
  },
  {
    id: 'cambios-cvt',
    num: '04',
    title: 'Câmbios CVT (conforto e economia)',
    description:
      'Excelentes para quem busca economia e suavidade no trânsito urbano. São confiáveis quando o fluido específico é trocado no prazo, mas o reparo de uma polia ou correia metálica é caro.',
    ruleTitle: 'Regra de ouro (CVT)',
    ruleText:
      'Em câmbios CVT, sempre pergunte quando foi a última troca de fluido original. A economia errada no óleo genérico pode custar mais de R$ 10 mil.',
    items: [
      {
        id: 'toyota-cvt',
        name: 'Toyota CVT (Multidrive / Direct Shift)',
        typeLabel: 'CVT continuamente variável',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'Corolla 2015+, Yaris 1.3/1.5 CVT',
        fluidCost: 'R$ 900 a R$ 1.400',
        fluidInterval: 'A cada 50–60 mil km (Toyota CVT FE)',
        repairCost: 'R$ 7.000 a R$ 13.000',
        pros: 'Referência de longevidade entre os CVTs e excelente eficiência urbana.',
        risks: 'Custo alto em caso de dano interno por falta de troca de óleo.',
        testDriveTip: 'Escute qualquer zumbido metálico crescente ao acelerar entre 40 e 80 km/h.',
      },
      {
        id: 'honda-cvt',
        name: 'Honda CVT',
        typeLabel: 'CVT continuamente variável',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'Fit 2015+, City 2015+, Civic 2017+, HR-V',
        fluidCost: 'R$ 750 a R$ 1.200',
        fluidInterval: 'A cada 40 mil km (Honda HCF-2)',
        repairCost: 'R$ 7.000 a R$ 13.000',
        pros: 'Excelente resposta urbana, economia muito boa e revenda forte.',
        risks: 'Troca de fluido exige o especificado HCF-2 sem mistura com fluidos de geração antiga.',
        testDriveTip: 'Verifique trepidação leve ao arrancar em ladeira e histórico de revisões Honda.',
      },
      {
        id: 'nissan-cvt',
        name: 'Nissan / Renault Xtronic CVT (Jatco)',
        typeLabel: 'CVT continuamente variável',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'March, Versa, Kicks, Sentra, Duster/Captur 1.6 CVT',
        fluidCost: 'R$ 950 a R$ 1.500',
        fluidInterval: 'A cada 40–50 mil km (NS-2 / NS-3)',
        repairCost: 'R$ 7.500 a R$ 14.000',
        pros: 'Muito suave no trânsito e ótima eficiência em modelos leves como Kicks e Versa.',
        risks: 'Modelos mais antigos (Sentra pré-2014) são mais sensíveis ao superaquecimento em uso severo.',
        testDriveTip: 'Rode em trânsito ou subida prolongada e cheire/verifique se há perda de força.',
      },
    ],
  },
  {
    id: 'cambios-manuais',
    num: '05',
    title: 'Manuais confiáveis (menor custo de manutenção)',
    description:
      'Para quem quer paz de espírito, orçamento previsível e facilidade de venda, os câmbios manuais das linhas populares ainda são imbatíveis em custo por quilômetro.',
    ruleTitle: 'Dica na vistoria',
    ruleText:
      'No manual, o foco principal é a embreagem: pedal muito alto ou duro demais indica troca próxima (custo médio entre R$ 650 e R$ 1.300).',
    items: [
      {
        id: 'vw-mq200',
        name: 'VW MQ200 (5 marchas)',
        typeLabel: 'Manual (5 marchas)',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'Gol, Fox, Voyage, Polo, Virtus, up!, Saveiro',
        fluidCost: 'R$ 200 a R$ 350',
        fluidInterval: 'Inspeção a cada 60 mil km',
        repairCost: 'R$ 750 a R$ 1.300 (kit embreagem)',
        pros: 'Considerado um dos melhores engates da categoria: curto, preciso e extremamente durável.',
        risks: 'Apenas desgaste natural de trambulador e kit de embreagem.',
        testDriveTip: 'Teste o engate de 1ª e ré em movimento lento para checar sincronizadores.',
      },
      {
        id: 'gm-fiat-manual',
        name: 'GM F15 / F17 e Fiat C513 / C510',
        typeLabel: 'Manual (5 marchas)',
        verdict: 'RELIABLE',
        verdictLabel: 'Confiável',
        models: 'Onix, Celta, Corsa, Prisma, Uno, Palio, Siena, Argo, Strada',
        fluidCost: 'R$ 180 a R$ 320',
        fluidInterval: 'Inspeção a cada 50–60 mil km',
        repairCost: 'R$ 650 a R$ 1.200 (kit embreagem)',
        pros: 'Peças encontradas em qualquer autopeças do Brasil e manutenção super acessível.',
        risks: 'Vazamento leve no retentor do eixo seletor (fácil e barato de resolver) e buchas do trambulador.',
        testDriveTip: 'Observe se a alavanca vibra excessivamente ou se escapa alguma marcha em desaceleração.',
      },
    ],
  },
];

export const ALL_TRANSMISSIONS: readonly TransmissionCardData[] = TRANSMISSION_SECTIONS.flatMap(
  (section) => section.items,
);

export const CAR_TRANSMISSION_LOOKUPS: readonly CarTransmissionLookup[] = [
  { id: 'fiesta-ps', model: 'New Fiesta / Focus / EcoSport', yearVersion: '2013 a 2019 (PowerShift)', sectionId: 'cambios-evitar', transmissionName: 'Ford PowerShift (DPS6)', verdict: 'AVOID', verdictLabel: 'Evitar', summary: 'Dupla embreagem a seco com alto índice de trepidação e falha de TCM.', watchout: 'Prefira sempre as versões com câmbio manual.' },
  { id: 'fiesta-mt', model: 'New Fiesta / Focus / EcoSport', yearVersion: '2013 a 2019 (Manual)', sectionId: 'cambios-manuais', transmissionName: 'Ford Manual IB5', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Conjunto confiável e barato de manter comparado ao PowerShift.', watchout: 'Checar altura do pedal de embreagem e trambulador.' },
  { id: 'fiat-dualogic', model: 'Palio / Punto / Bravo / Argo', yearVersion: 'Dualogic / GSR (Automatizado)', sectionId: 'cambios-evitar', transmissionName: 'Fiat Dualogic / GSR', verdict: 'AVOID', verdictLabel: 'Evitar', summary: 'Automatizado monoembreagem com trancos e manutenção cara no robô.', watchout: 'Verifique se a bomba do atuador aciona continuamente.' },
  { id: 'fiat-manual', model: 'Uno / Palio / Siena / Argo / Strada', yearVersion: 'Manual 5 marchas', sectionId: 'cambios-manuais', transmissionName: 'Fiat C513 / C510', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Excelente custo de manutenção e peças abundantes.', watchout: 'Retentor da alavanca/seletor e kit de embreagem.' },
  { id: 'vw-imotion', model: 'Gol / Fox / Voyage / up!', yearVersion: 'I-Motion (Automatizado)', sectionId: 'cambios-evitar', transmissionName: 'VW I-Motion (ASG)', verdict: 'AVOID', verdictLabel: 'Evitar', summary: 'Trocas lentas e reparo custoso no atuador eletro-hidráulico.', watchout: 'Na dúvida, prefira sempre o câmbio manual MQ200.' },
  { id: 'vw-mq200', model: 'Gol / Fox / Voyage / up! / Polo', yearVersion: 'Manual 5 marchas', sectionId: 'cambios-manuais', transmissionName: 'VW MQ200', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Engates precisos, robusto e manutenção simples.', watchout: 'Teste 1ª e ré suaves e altura da embreagem.' },
  { id: 'vw-at6', model: 'Polo / Virtus / T-Cross / Nivus / Gol AT', yearVersion: '2018+ (Automático 6 marchas)', sectionId: 'cambios-at-confiaveis', transmissionName: 'Aisin AQ160 / AQ250 (6AT)', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Automático convencional muito confiável e bem casado com EA211/TSI.', watchout: 'Troca preventiva de fluido a cada 60 mil km.' },
  { id: 'renault-easyr', model: 'Sandero / Logan', yearVersion: "2015 a 2018 (Easy'R)", sectionId: 'cambios-evitar', transmissionName: "Renault Easy'R", verdict: 'AVOID', verdictLabel: 'Evitar', summary: 'Automatizado com pouca procura na revenda e mão de obra restrita.', watchout: 'Procure versões manuais ou CVT.' },
  { id: 'renault-al4', model: 'Duster / Sandero / Logan 2.0 / Peugeot / Citroën', yearVersion: 'Automático 4 marchas (AL4 / AT8)', sectionId: 'cambios-atencao', transmissionName: 'PSA AL4 / AT8', verdict: 'CAUTION', verdictLabel: 'Atenção', summary: 'Automático de 4 marchas sensível a calor e atraso na troca de óleo.', watchout: 'Exija teste longo com carro quente e histórico de eletroválvulas.' },
  { id: 'psa-at6', model: 'Peugeot 208 / 2008 / C4 Lounge / 308', yearVersion: '2018+ (Automático 6 marchas)', sectionId: 'cambios-at-confiaveis', transmissionName: 'Aisin TF-71SC (AT6)', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Excelente evolução que aposentou o AL4; suave e durável.', watchout: 'Troca preventiva de fluido a cada 60 mil km.' },
  { id: 'gm-gf6', model: 'Onix / Prisma / Cruze / Spin / Cobalt / Tracker', yearVersion: '2012 a 2019 (Automático 6 marchas)', sectionId: 'cambios-atencao', transmissionName: 'GM GF6 (6T30 / 6T40)', verdict: 'CAUTION', verdictLabel: 'Atenção', summary: 'Suave, mas sofre desgaste se rodar acima de 60 mil km sem trocar Dexron VI.', watchout: 'Atenção a trancos entre 2ª e 3ª com câmbio quente.' },
  { id: 'gm-manual', model: 'Onix / Prisma / Celta / Corsa', yearVersion: 'Manual 5 marchas', sectionId: 'cambios-manuais', transmissionName: 'GM F15 / F17', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Mecânica acessível e muito fácil de manter.', watchout: 'Conferir folgas do trambulador e retentor do seletor.' },
  { id: 'jeep-at6', model: 'Renegade / Compass Flex / Toro Flex', yearVersion: '2016 a 2021 (Automático 6 marchas)', sectionId: 'cambios-atencao', transmissionName: 'Aisin TF-72SC (AT6)', verdict: 'CAUTION', verdictLabel: 'Atenção', summary: 'Bom câmbio, mas vulnerável ao rompimento do trocador de calor.', watchout: 'Verifique reservatório de água por óleo e avalie troca preventiva.' },
  { id: 'corolla-4at', model: 'Corolla / Etios AT', yearVersion: 'Corolla 2009–2014 / Etios AT', sectionId: 'cambios-at-confiaveis', transmissionName: 'Toyota 4AT (U341E)', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Altíssima durabilidade e baixa incidência de falhas graves.', watchout: 'Troca de fluido Toyota WS a cada 50–60 mil km.' },
  { id: 'corolla-cvt', model: 'Corolla / Yaris', yearVersion: 'Corolla 2015+ / Yaris CVT', sectionId: 'cambios-cvt', transmissionName: 'Toyota CVT', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Um dos CVTs mais confiáveis e econômicos do Brasil.', watchout: 'Use sempre fluido original Toyota CVT FE no prazo.' },
  { id: 'honda-5at', model: 'Fit / City / Civic / CR-V', yearVersion: '2007 a 2016 (Automático 5 marchas)', sectionId: 'cambios-at-confiaveis', transmissionName: 'Honda 5AT', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Caixa muito robusta com trocas suaves.', watchout: 'Fluido original Honda DW-1 a cada 40–50 mil km.' },
  { id: 'honda-cvt', model: 'Fit / City / Civic / HR-V', yearVersion: '2015+ (CVT)', sectionId: 'cambios-cvt', transmissionName: 'Honda CVT', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Ótima suavidade e consumo exemplar na cidade.', watchout: 'Troca rigorosa do fluido HCF-2 a cada 40 mil km.' },
  { id: 'nissan-cvt', model: 'March / Versa / Kicks / Sentra / Duster CVT', yearVersion: 'Xtronic CVT (Jatco)', sectionId: 'cambios-cvt', transmissionName: 'Nissan Xtronic CVT', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Confortável e econômico quando revisado no intervalo correto.', watchout: 'Troque NS-2/NS-3 a cada 40–50 mil km e evite aquecimento severo.' },
  { id: 'hyundai-6at', model: 'HB20 / Creta / ix35 / Sportage', yearVersion: 'Automático 6 marchas', sectionId: 'cambios-at-confiaveis', transmissionName: 'Hyundai/Kia 6AT (A6GF1/A6MF1)', verdict: 'RELIABLE', verdictLabel: 'Confiável', summary: 'Excelente histórico de confiabilidade na categoria.', watchout: 'Troca preventiva de fluido SP-IV a cada 60 mil km.' },
];
