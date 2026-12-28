/**
 * SAN FRANCISCO 1906 — R01–R08, первый публичный исследовательский релиз 20.11.2026.
 * Один реестр для общего движка получения, финансирования, профинансированных
 * эффектов Фазы I и специальных интерфейсов. Результаты этапов 1–9 проверены.
 * R08: бонус Фазы II работает ТОЛЬКО в отдельной лаборатории катастрофы;
 * автоматический финал землетрясения 1906 из Phase I ещё не интегрирован.
 * Нормативные карты и цены ниже утверждены для первой тестовой партии.
 * P22: немедленные эффекты регистрируются в game-core по effect.type.
 * VP = победные очки (в UI не писать «престиж»).
 */
export const RESEARCH_CARDS = Object.freeze([
  {
    id: 'R01',
    name: 'Геологическое исследование Эндрю Лоусона',
    fundingCost: 3,
    sponsorReward: { vp: 2, influence: 1 },
    requirementText: 'Нет.',
    effectText: 'Однократно: стоимость земли в Marina, Financial District, SoMa, Mission и Mission Bay −1; в Pacific Heights и Chinatown +1.',
    effect: {
      type: 'land-revaluation-once',
      poorGroundDistricts: ['marina', 'financial', 'soma', 'mission', 'missionbay'],
      stableGroundDistricts: ['pacific', 'chinatown'],
      poorGroundDelta: -1,
      stableGroundDelta: 1,
      minLandValue: 0,
      maxLandValue: 6,
      appliesTo: 'current-land-value',
      existingLandPayments: 'no-retroactive-adjustment'
    }
  },
  {
    id: 'R02',
    name: 'Укреплённые конструкции',
    fundingCost: 4,
    sponsorReward: { vp: 3, influence: 1 },
    requirementText: 'Нет.',
    effectText: 'При завершении строительства здания с положительным приростом У можно дополнительно заплатить $2 и уменьшить прирост У этого здания на 1. Пожароопасность не меняется.',
    effect: {
      type: 'optional-building-earthquake-reinforcement',
      extraCost: 2,
      earthquakeDeltaReduction: 1,
      eligibleWhenProjectEarthquakeDeltaPositive: true,
      fireDeltaReduction: 0,
      repeatableForSameBuilding: false,
      paymentTiming: 'on-construction-completion-before-risk-applies'
    },
    implementationStatus: 'implemented-in-main'
  },
  {
    id: 'R03',
    name: 'Модернизация пожарного оборудования',
    fundingCost: 5,
    sponsorReward: { vp: 2, influence: 2 },
    requirementText: 'В городе завершены минимум 2 пожарных учреждения (посты или полноценные части, любого владельца).',
    effectText: 'Общегородская модернизация: действующие пожарные части снижают Пожароопасность своего района на 2 вместо 1. Радиус действия не расширяется.',
    requirement: { completedCitywide: { serviceFamily: 'firehouse', projectIds: ['firehouse','std_fire'], count: 2 } },
    effect: {
      type: 'citywide-firehouse-upgrade',
      fireProtectionInOwnDistrictBefore: 1,
      fireProtectionInOwnDistrictAfter: 2,
      extendsProtectionRadius: false,
      appliesToExistingAndFutureStations: true
    },
    implementationStatus: 'implemented-in-main'
  },
  {
    id: 'R04',
    name: 'Городская санитарная программа',
    fundingCost: 4,
    sponsorReward: { vp: 2, influence: 1 },
    requirementText: 'В городе завершено минимум 1 медицинское учреждение (амбулатория или клиника, любого владельца).',
    effectText: 'Каждая завершённая клиника приносит владельцу дополнительно $1 ежегодно, если в её районе или соседнем районе есть хотя бы одно завершённое жилое здание.',
    requirement: { completedCitywide: { serviceFamily: 'clinic', projectIds: ['clinic','std_clinic'], count: 1 } },
    effect: {
      type: 'clinic-income-if-near-residential',
      annualIncomePerEligibleClinic: 1,
      maxIncomePerClinicPerYear: 1,
      residenceCanBelongToAnyPlayer: true,
      eligibleDistrictScope: 'own-or-adjacent',
      eligibleResidentialStatus: 'complete'
    },
    implementationStatus: 'implemented-in-main',
    note: 'Существующая защита клиник от газетных событий «Болезнь» сохраняется; исследование её не дублирует.'
  },
  {
    id: 'R05',
    name: 'Телеграфная координация грузовых поставок',
    fundingCost: 4,
    sponsorReward: { vp: 3, influence: 1 },
    requirementText: 'Нет.',
    effectText: 'Все игроки заранее видят состав поставок материалов в снабженческие узлы на следующий игровой год.',
    effect: {
      type: 'reveal-next-year-logistics-supply',
      sharedInformation: true,
      mustPreGenerateAndPersistForecast: true,
      changesResourceQuantity: false,
      reservesResources: false
    },
    yearRestriction: null,
    note: 'Проведение в 1905 году разрешено: дополнительного запрета по годам нет.'
  },
  {
    id: 'R06',
    name: 'Муниципальное финансирование подрядов',
    fundingCost: 4,
    sponsorReward: { vp: 2, influence: 1 },
    requirementText: 'Нет.',
    effectText: 'При получении новой городской цели можно взять аванс $3 из денежной награды. При успехе выплата уменьшается на $3; при провале дополнительно −3 VP. Только одна активная цель с авансом на игрока.',
    effect: {
      type: 'city-goal-advance-option',
      advanceAmount: 3,
      grantTiming: 'when-taking-new-city-goal',
      onSuccessMoneyRewardReduction: 3,
      onFailureAdditionalVpPenalty: 3,
      maxActiveAdvancedGoalsPerPlayer: 1,
      extraWorkerActionRequiredForAdvance: false
    }

  },
  {
    id: 'R07',
    name: 'Европейская реформа сейсмостойкого строительства',
    fundingCost: 4,
    sponsorReward: { vp: 3, influence: 1 },
    requirementText: 'Нет.',
    effectText: 'После финансирования покупка каждого Lumber у любого источника стоит на $1 дороже до конца партии. Уже купленное дерево не затрагивается. Рецепты зданий и У районов не меняются.',
    effect: {
      type: 'citywide-lumber-purchase-price-increase',
      resource: 'Lumber',
      unitPriceIncrease: 1,
      appliesToSources: ['logistics-node', 'neutral-supplier'],
      appliesToAllPlayers: true,
      starts: 'immediately-after-financing',
      ends: 'end-of-game',
      previouslyPurchasedMaterials: 'unchanged',
      constructionRecipes: 'unchanged',
      earthquakeRisk: 'unchanged'
    },
    historicalBasis: 'Португальская gaiola pombalina после 1755 года и калабрийская casa baraccata после 1783 года; вымышленная муниципальная программа Сан-Франциско 1900–1905 годов повышает спрос на древесину.',
    implementationStatus: 'implemented-in-main'
  },
  {
    id: 'R08',
    name: 'Модернизация городской службы скорой помощи',
    fundingCost: 4,
    sponsorReward: { vp: 2, influence: 1 },
    requirementText: 'Нет.',
    effectText: 'Фаза I: после открытия исследования цена стандартной Районной амбулатории при начале строительства увеличивается с $2 до $3. Фаза II: каждое сохранившееся медицинское учреждение приносит владельцу 2 VP, если хотя бы один соседний район повреждён или разрушен землетрясением.',
    effect: {
      type: 'citywide-ambulance-service-modernization',
      phase1: {
        type: 'standard-project-fee-increase',
        projectId: 'std_clinic',
        baseStandardProjectFee: 2,
        extraFee: 1,
        standardClinicFeeAfterResearch: 3,
        feeTiming: 'on-construction-start-after-research',
        affectsPreviouslyStartedConstruction: false,
        affectsOtherStandardProjects: false
      },
      phase2: {
        type: 'medical-survivor-neighbor-earthquake-award',
        eligibleMedicalProjects: ['std_clinic', 'clinic'],
        pointsPerEligibleBuilding: 2,
        onlyOncePerBuilding: true,
        requiresCompletedBuilding: true,
        requiresSurvivingBuilding: true,
        survivingMeans: 'not-destroyed-by-earthquake-and-not-burned',
        adjacentDistrictOnly: true,
        neighboringEarthquakeStatuses: ['damaged', 'destroyed'],
        fireOnlyDamageDoesNotQualify: true,
        appliesToBuildingsCompletedBeforeResearch: true
      },
      appliesToAllPlayers: true
    },
    historicalBasis: 'Опыт конной скорой помощи Сан-Франциско (с 1895 года) и развитие городской экстренной медицинской службы; конкретная исследовательская программа — альтернативно-историческая игровая реконструкция.',
    implementationStatus: 'implemented-in-main'
  },
  {
    id: 'R09',
    name: 'Страховые карты Санборна',
    fundingCost: 4,
    sponsorReward: { vp: 2, influence: 1 },
    requirementText: 'Нет.',
    effectText: 'Однократно при финансировании: во всех районах с П ≥ 5 снизить текущую П на 1. Дополнительных платежей нет; У и стоимость земли не меняются.',
    effect: {
      type: 'fire-risk-remediation-once',
      minimumCurrentFireRisk: 5,
      fireRiskDelta: -1,
      appliesToAllDistricts: true
    },
    historicalBasis: 'Реальные пожарно-страховые карты Санборна Сан-Франциско (1900 и 1904). Финансирование обследования и устранения выявленных нарушений — игровая реконструкция, не историческая обязательная программа.',
    implementationStatus: 'office-experiment'
  }
]);

export function researchCardById(id) {
  return RESEARCH_CARDS.find(card => card.id === id) || null;
}
