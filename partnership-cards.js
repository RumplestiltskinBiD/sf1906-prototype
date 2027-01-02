/**
 * SAN FRANCISCO 1906 — согласованные карты командировок / партнёрств, 2026-10-17.
 *
 * ТОЛЬКО ДАННЫЕ: никакие эффекты здесь не исполняются. Игровой движок
 * НЕ импортирует эти карты. Общие правила (черновые) — docs/card-rules-draft.md.
 * Для Wells Fargo численные параметры перевозчика предварительные до
 * утверждения одного универсального типа перевозчика.
 *
 * VP = победные очки.
 */
export const PARTNERSHIP_CARDS = Object.freeze([
  {
    id: 'T01',
    route: 'ferry',
    name: 'Саусалито — лесные поставки',
    status: 'approved-for-test',
    type: 'ferry-trip-and-partnership',
    oneOff: {
      text: 'Заполните до 3 свободных мест в портах кубиками дерева. Если добавили 3 кубика, получите $4.',
      effect: {
        type: 'add-public-node-supply',
        resource: 'Lumber',
        maxUnits: 3,
        onlyFreeSupplySlots: true,
        destination: 'any-city-port-node',
        rewardRequiresUnits: 3,
        playerReceivesMoney: 4,
        goesToPersonalStorage: false
      }
    },
    permanent: {
      requirementText: 'Минимум 1 завершённое промышленное здание.',
      text: 'Раз в год без рабочего: заполните до 3 свободных мест в портах кубиками дерева. Если добавили 3 кубика, получите $1. Поверните карту.',
      effect: {
        type: 'annual-public-node-lumber-supply',
        resource: 'Lumber',
        maxUnits: 3,
        onlyFreeSupplySlots: true,
        destination: 'any-city-port-node',
        rewardRequiresUnits: 3,
        playerReceivesMoney: 1,
        requiresWorkerAction: false,
        frequency: 'once-per-game-year',
        rotateOnUse: true
      },
      requirement: { completedOwnedIndustrialProjectsAtLeast: 1 }
    },
    note: 'Древесина поступает в общий запас портов, не игроку. За 1–2 кубика денежной выплаты нет. Если свободных мест нет, эффект не активируется.'
  },
  {
    id: 'T02',
    route: 'ferry',
    name: 'Вальехо — заказ Mare Island Navy Yard',
    status: 'approved-for-test',
    type: 'ferry-trip-and-partnership',
    exportPoint: { name: 'Gas House Cove', districtId: 'marina', role: 'export-only', tokenPlacedOnPermanentAgreement: true, tokenPersistsAfterReplacement: true, oneOffRequiresToken: false, tokenGrantsExportRights: false },
    oneOff: {
      text: 'Доставьте 1–2 кубика стали в Marina. Получите $8 за кубик.',
      effect: { type: 'steel-export', destinationDistrictId: 'marina', requiresExportPointToken: false, maxSteel: 2, moneyPerSteel: 8 }
    },
    permanent: {
      requirementText: 'Минимум 1 завершённое промышленное здание.',
      text: 'Выложите жетон Gas House Cove в Marina, если его ещё нет. Раз в год доставьте туда 1–2 кубика стали. Получите $7 за кубик; поверните карту. Без доп. действия рабочего.',
      effect: {
        type: 'annual-steel-export',
        maxSteel: 2,
        moneyPerSteel: 7,
        requiresWorkerActionForContractActivation: false,
        frequency: 'once-per-game-year',
        rotateOnUse: true
      },
      requirement: { completedOwnedIndustrialProjectsAtLeast: 1 }
    },
    logistics: {
      acceptedSteelSources: ['public-port', 'rail-node', 'own-warehouse'],
      normalDeliveryAndHaulerCostsApply: true,
      compatibleWithSameRunDeliveriesToOwnConstruction: true,
      steelRemovedFromGameOnExport: true,
      gasHouseCoveIsNotProcurementOrStorageNode: true
    },
    note: 'Жетон причала остаётся до конца партии. Экспортировать можно только по действующему договору; закупка и доставка оплачиваются по общим правилам.'
  },
  {
    id: 'T03',
    route: 'rail',
    name: 'Нью-Йорк — Восточный инвестиционный синдикат',
    status: 'approved-for-test',
    type: 'finance-trip-and-partnership',
    agreementEndYearExclusive: 1906,
    oneFinancialAgreementPerPlayerPerGame: true,
    oneOff: {
      text: 'Получите $8. Доход −1 до конца партии.',
      effect: {
        type: 'finance-agreement',
        amount: 8,
        annualIncomeDeduction: 1,
        principalRepaymentRequired: false,
        persistsAfterPartnershipReplacement: true
      }
    },
    permanent: {
      requirementText: 'Минимум 2 завершённых собственных здания.',
      text: 'Доход +3, пока партнёр в офисе.',
      effect: {
        type: 'partner-income-bonus',
        annualIncomeBonus: 3,
        activeWhilePartner: true,
        persistsAfterPartnershipReplacement: false
      },
      requirement: { completedOwnedBuildingsAtLeast: 2 }
    },
    note: 'Кредит снижает доход до конца партии, даже после смены партнёра; основной долг не возвращается. Инвестор даёт доход только пока находится в офисе. Один финансовый договор на игрока за партию.'
  },
  {
    id: 'T04',
    route: 'ferry',
    name: 'Окленд — Oakland Gas Light & Heat',
    status: 'approved-for-test',
    type: 'electric-grid-trip-and-partnership',
    sharedRules: {
      requiresDeliveredResource: 'Lumber',
      deliveredUnits: 1,
      normalLogisticsRulesApply: true,
      targetMinCompletedBuildings: 3,
      countBuildingsOfAllPlayers: true,
      completedBuildingsOnly: true,
      allPlayersShareElectrifiedDistrictMarkers: true,
      maxElectrificationsPerDistrictPerGame: 1,
      markerPersistsAfterPartnerReplacement: true,
      markerOccupiesConstructionSlot: false,
      affectsWorkerMovement: false,
      changesLandValue: false
    },
    oneOff: {
      text: 'Доставьте 1 кубик дерева в район с 3+ завершёнными зданиями. Получите $6. Установите маркер электросети.',
      effect: {
        type: 'electrify-district-once',
        moneyPerCompletedBuilding: 2,
        maxMoney: 6
      }
    },
    permanent: {
      text: 'Раз в год доставьте 1 Lumber в район с минимум 3 завершёнными зданиями. Получите $2 за здание и установите маркер электросети.',
      effect: {
        type: 'annual-electrify-new-district',
        moneyPerCompletedBuilding: 2,
        maxMoney: null,
        frequency: 'once-per-game-year'
      }
    },
    note: 'Выплата только при новой электрификации района; повторяющегося дохода со старых маркеров нет.'
  },
  {
    id: 'T05',
    route: 'rail',
    name: 'American Bridge Company — стальные конструкции',
    status: 'approved-for-test',
    type: 'construction-contract-trip-and-partnership',
    oneOff: {
      text: 'Завершите своё здание со сталью и получите:',
      effect: {
        type: 'pending-construction-completion-reward',
        eligibleProjectMinSteel: 1,
        rewardsBySteel: [{steel:1,money:2,vp:0},{steel:2,money:3,vp:1},{steel:3,money:4,vp:2}],
        trigger: 'after-new-eligible-building-completion',
        ownerOnly: true,
        optionalClaimOnCompletion: true,
        persistsUntilCompleted: true
      }
    },
    permanent: {
      requirementText: '1 своё завершённое здание со сталью.',
      text: 'Раз в год завершите своё здание со сталью и получите:',
      effect: {
        type: 'annual-construction-completion-reward',
        eligibleProjectMinSteel: 1,
        rewardsBySteel: [{steel:1,money:1,vp:0},{steel:2,money:2,vp:1},{steel:3,money:3,vp:2}],
        ownerOnly: true,
        optionalClaimOnCompletion: true,
        frequency: 'once-per-game-year'
      },
      requirement: { completedOwnedBuildingsWithSteelAtLeast: 1 }
    },
    sharedRule: 'Сталь считают по рецепту нового здания. Награду выбирают при завершении; пропуск сохраняет возможность на следующий подходящий проект. Разовый контракт остаётся до исполнения, постоянный — максимум раз в год. Материалы и логистика не меняются.'
  },
  {
    id: 'T06',
    route: 'rail',
    name: 'Sierra Dispatch',
    status: 'approved-for-test',
    type: 'transport-trip-and-partnership',
    oneOff: {
      text: 'Одна перевозка вместимостью 5 вместо стандартной; остальные правила и стоимость маршрута сохраняются.',
      effect: {
        type: 'one-off-special-carriage',
        capacity: 5,
        routeCostsUnchanged: true,
        bypassesRoadGraph: false,
        bypassesConstructionStaging: false
      }
    },
    permanent: {
      text: 'Раз в год одна перевозка вместимостью 5 по базовой стоимости $2; маршрут, загрузка и разгрузка по общим правилам.',
      effect: {
        type: 'annual-special-carriage',
        frequency: 'once-per-game-year',
        capacity: 5,
        baseCost: 2,
        routeCostsUnchangedBeyondBase: true,
        bypassesRoadGraph: false,
        bypassesConstructionStaging: false
      }
    },
    implementationOpenQuestion: 'Параметры согласованы для первого теста на универсальном перевозчике (3 места, $1). Проверить фактическую ценность увеличенной одновременной вместимости; не менять обычные правила маршрута и строительства. Подключено в тестовом OFFICE 51.'
  },
  {
    id: 'T07',
    route: 'ferry',
    name: 'Oakland Land',
    status: 'approved-for-test',
    type: 'land-development-trip-and-partnership',
    oneOff: {
      text: 'Следующее своё завершённое здание: стоимость земли +1 дополнительно. Получите $3 за каждый фактический шаг повышения.',
      effect: {type:'land-development-completion', extraLandChange:1, moneyPerIncrease:3, persistsUntilCompleted:true}
    },
    permanent: {
      text: 'При завершении каждого своего здания стоимость земли +1 дополнительно. Получите $1 за каждый фактический шаг повышения.',
      effect: {type:'land-development-completion', extraLandChange:1, moneyPerIncrease:1, frequency:'each-building-completion'}
    },
    note: 'Сложите изменение земли здания с +1 партнёра, затем примените предел 0–6. Выплата только за фактический рост. Разовая сделка исполняется следующим своим завершением, даже если роста нет. Название вымышленное, вдохновлено The Realty Syndicate (Oakland, 1895).'
  },
  {
    id:'T08',route:'ferry',name:'Raven Line',status:'approved-for-test',type:'private-contraband-shipment',
    oneOff:{text:'Выберите открытый морской порт в районе без полиции. Корабль привозит 2 кубика контрабанды только вам.',
      effect:{type:'private-contraband-arrival',units:2}},
    permanent:{text:'Раз в год выберите открытый морской порт в районе без полиции. Корабль привозит 1 кубик контрабанды только вам.',
      effect:{type:'private-contraband-arrival',units:1,frequency:'once-per-game-year'}},
    note:'Порт выбирается при прибытии; полиция, построенная позже, не убирает груз. Нет таких портов — рейса нет. Остатки уходят в конце года. Продажа обычной доставкой: максимум 1 контрабанда за активацию, обычные выплаты и подозрение.'
  },
  {
    id:'T09',route:'rail',name:'Basin Rail',status:'approved-for-test',type:'rail-freight-reallocation',
    oneOff:{text:'Заплатите $1. Обменяйте местами до 2 пар кубиков материалов между China Basin и другими ЖД-узлами.',
      effect:{type:'rail-supply-exchange',cost:1,maxPairs:2}},
    permanent:{text:'Раз в год после мэрии, до начала ходов, можете заплатить $1 и обменять местами до 2 пар кубиков материалов между China Basin и другими ЖД-узлами.',
      effect:{type:'rail-supply-exchange',cost:1,maxPairs:2,frequency:'once-per-game-year',startsNextYear:true}},
    note:'Одна пара — один кубик из China Basin в обмен на один из другого открытого ЖД-узла. Все остаются общедоступными. Число материалов в каждом узле и общие пропорции не меняются.'
  },
  {
    id:'T10',route:'rail',name:'Chicago Ice',status:'approved-for-test',type:'cold-storage-service',
    oneOff:{text:'Заплатите $1. Пополните запас одного своего готового производителя розовых товаров до вместимости.',
      effect:{type:'refill-own-pink-producer',cost:1}},
    permanent:{requirementText:'1 свой готовый склад.',text:'Платите $1 раз в год за лёд. Храните свои розовые товары на складах. После прекращения поставок остатки портятся в конце года.',
      effect:{type:'cold-storage-service',annualFee:1},requirement:{completedOwnedWarehousesAtLeast:1}},
    note:'Обычные доставки, общая вместимость с материалами. Сбыт со склада по обычным правилам. Разовая поставка льда даёт дополнительную партию продукции сразу, без права хранения. Без постоянных поставок новые товары не принимаются. Контрабанда не хранится. Холод защищает товары только от порчи, не от катастрофы.'
  },
  {
    id:'T11',route:'ferry',name:'Northern Supply',status:'approved-for-test',type:'northern-supply-export',
    oneOff:{text:'Доставьте в любой открытый морской порт 1 дерево, 1 сталь и 1 розовый товар. Получите $14 и 1 ВП.',
      effect:{type:'mixed-export-kit',materials:['Lumber','Steel'],pinkGoods:1,money:14,vp:1}},
    permanent:{text:'Раз в год доставьте в любой открытый морской порт 1 дерево, 1 сталь и 1 розовый товар. Получите $12 и 1 ВП.',
      effect:{type:'mixed-export-kit',materials:['Lumber','Steel'],pinkGoods:1,money:12,vp:1,frequency:'once-per-game-year'}},
    note:'Полный комплект за одну обычную доставку. Производителю товара стандартный $1; перевозчику выплата карты вместо обычной оплаты за товар. Порт не получает кубики в общий запас. Исторический прообраз — снабжение приисков Аляски из Сан-Франциско (Alaska Commercial Company, 1900); название вымышленное.'
  },
  {
    id:'T12',route:'rail',name:'French Relief Fund',status:'approved-for-test',type:'medical-charitable-fund',
    oneOff:{requirementText:'1 своё готовое медучреждение.',text:'Пожертвуйте $1–3. Получите 1 ВП за каждый $1.',
      effect:{type:'one-off-charitable-donation',maxDonation:3,vpPerDollar:1}},
    permanent:{requirementText:'1 своё готовое медучреждение.',text:'Раз в год представитель в своём медучреждении: внесите $1–3 в фонд. За каждые накопленные $5 +1 Влияние. В конце игры $1 фонда = 1 ВП.',
      effect:{type:'annual-charitable-donation',maxDonation:3,vpPerDollar:1,influenceThreshold:5,frequency:'once-per-game-year'},requirement:{completedOwnedMedicalAtLeast:1}},
    note:'Кладите монеты на карту; это безвозвратные пожертвования на медицинскую помощь. При смене партнёра сразу обменяйте накопленные монеты на ВП. Разовая сделка исполняется при заключении; постоянный сбор требует основного действия представителя. Исторический прообраз — Société Française de Bienfaisance Mutuelle, больница на Geary Boulevard с 1895 года. Название вымышленное.'
  },
  {
    id:'T13',route:'rail',name:'Arctic Club',status:'approved-for-test',type:'expedition-patronage',
    oneOff:{text:'При финансировании следующего исследования пожертвуйте $1 на экспедицию и получите +1 влияние.',effect:{type:'expedition-patronage',cost:1,influence:1,persistsUntilFunded:true,requiresWorkerAction:false}},
    permanent:{text:'При финансировании исследования можете пожертвовать $1 на экспедицию и получить +1 влияние.',effect:{type:'expedition-patronage',cost:1,influence:1,requiresWorkerAction:false}},
    note:'Исторический прообраз — Peary Arctic Club (Нью-Йорк, 1898). Награда исследования сохраняется; пожертвование отдельно из своих денег, в том числе через Финансовый отдел III. Разовый договор действует до следующего финансирования, если от пожертвования отказались — истекает. Постоянный договор действует при каждом финансировании; без годового лимита.'
  }
]);

export function partnershipCardById(id) {
  return PARTNERSHIP_CARDS.find(card => card.id === id) || null;
}
