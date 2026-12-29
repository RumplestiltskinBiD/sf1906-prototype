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
    note: 'Выплата только при новой электрификации района, НЕ повторяющийся доход со старых маркеров. Сумма постоянной сделки максимум $10 при текущих пяти слотах.'
  },
  {
    id: 'T05',
    route: 'rail',
    name: 'American Bridge Company — стальные конструкции',
    status: 'approved-for-test',
    type: 'construction-contract-trip-and-partnership',
    oneOff: {
      text: 'После завершения 1 выбранного своего нового здания со сталью получите награду по рецепту.',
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
      text: 'Раз в год за 1 выбранное своё новое завершённое здание со сталью получите награду по рецепту.',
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
    name: 'Wells Fargo — экспресс-перевозки',
    status: 'approved-concept-carrier-numbers-provisional',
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
    implementationOpenQuestion: 'Параметры должны быть сверены после перехода с разнотипных перевозчиков на одного универсального. Это не действующий в main тип перевозчика.'
  }
]);

export function partnershipCardById(id) {
  return PARTNERSHIP_CARDS.find(card => card.id === id) || null;
}
