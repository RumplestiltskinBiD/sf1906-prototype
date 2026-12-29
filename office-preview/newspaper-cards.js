// Newspaper editorials are fictional in-game headlines, not historical quotes.
// Standalone data module; Phase I, Phase II and UI import it without cycles.
// A successful newspaper operation via a rival-owned public service.
export const SERVICE_OPERATION_OWNER_INFLUENCE=1;
export const NEWS_CARDS=Object.freeze([
  {
    "id": "F01",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_F01_V2.md",
      "title": "КТО ЗАПЛАТИТ ЗА ПОЖАРНУЮ ОПАСНОСТЬ?!",
      "eventType": "one-year-fire-safety-collective-levy-or-personal-violation",
      "duration": "current-year-only",
      "complaint": {
        "firstFilerOnly": true,
        "requiresMainWorkerAction": true,
        "district": "any-current-max-fire-risk",
        "maxDistrictTie": "filer-selects",
        "target": "other-player-completed-building-with-positive-personal-fire-contribution",
        "oneAccusationPerEvent": true,
        "mayReassignTarget": false,
        "workerMustBeInTargetDistrict": null
      },
      "endOfYearIfActivePersonalNotice": {
        "accusedOwnerOnly": true,
        "capitalDelta": -6,
        "influenceSteps": -1,
        "allOtherPlayersExempt": true
      },
      "endOfYearIfNoActiveNotice": {
        "appliesToEveryPlayer": true,
        "capitalDeltaPerPlayer": -2,
        "influenceStepsPerPlayer": -1,
        "evenIfNoPlayersBuildingsInHighestRiskDistrict": true
      },
      "noticeCancelledOnlyIfAccusedBuildingFireContributionNonPositive": true,
      "districtWideFireRiskReductionDoesNotClearPersonalNotice": true,
      "noFireDestructionOrFirePropagation": true,
      "noImmediateRewardForFiler": true
    },
    "category": "Пожар",
    "title": "КТО ЗАПЛАТИТ ЗА ПОЖАРНУЮ ОПАСНОСТЬ?!",
    "article": "Горожане требуют срочных противопожарных работ! Городская управа намерена взыскать расходы на гидранты и безопасность опасных кварталов со всех крупных застройщиков. Но если инспекторы найдут конкретного виновника, весь счёт предъявят ему. Предприниматели спешат предоставить документы против конкурентов!",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "F02",
    "designV2": {
      "foreignServiceOwnerInfluence": SERVICE_OPERATION_OWNER_INFLUENCE,
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_F02_V2.md",
      "title": "ОН ПРЕДУПРЕДИЛ РЕДАКЦИЮ. ГОРОД В ОГНЕ!",
      "eventType": "one-year-arson-two-independent-operations",
      "fireStartsImmediatelyOnReveal": true,
      "locationDistrictIdsByD6": ["northbeach", "chinatown", "financial", "soma", "mission", "marina"],
      "stateMarkers": ["fire", "manhunt"],
      "operationsIndependent": true,
      "eitherOrderAllowed": true,
      "operations": {
        "suppressFire": {
          "requiresMainWorkerAction": true,
          "sourceProjectIds": ["std_fire", "firehouse"],
          "mayUseAnyPlayersCompletedService": true,
          "routeCostPerRoadEdge": 1,
          "reward": {"prestige": 2, "influence": 1},
          "removesMarker": "fire",
          "maxCompletions": 1
        },
        "catchArsonist": {
          "requiresMainWorkerAction": true,
          "sourceProjectIds": ["std_police", "police"],
          "mayUseAnyPlayersCompletedService": true,
          "routeCostPerRoadEdge": 1,
          "reward": {"prestige": 2, "influence": 1},
          "removesMarker": "manhunt",
          "maxCompletions": 1
        }
      },
      "endOfYear": {
        "ifFireMarkerRemains": {"allPlayersCapitalDelta": -3},
        "ifManhuntMarkerRemains": {"allPlayersInfluenceSteps": -1},
        "penaltiesIndependent": true,
        "duration": "current-year-only",
        "alwaysExpires": true
      },
      "noReserveMunicipalTeams": true,
      "noPassiveServiceResolution": true,
      "noBuildingDamageOrFireSpread": true
    },
    "category": "Пожар",
    "title": "ОН ПРЕДУПРЕДИЛ РЕДАКЦИЮ. ГОРОД В ОГНЕ!",
    "article": "Накануне выпуска в редакцию пришло анонимное письмо: «Когда этот номер окажется на улицах, я подожгу один из торговых кварталов». Письмо передали полиции. Но едва газета поступила в продажу, раздалась пожарная тревога. Торговцы спасают имущество, а город требует поймать поджигателя.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "F03",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_F03_V2.md",
      "title": "ПОЖАР ПАРАЛИЗОВАЛ ОДИН ИЗ ПОРТОВ ГОРОДА!",
      "eventType": "one-year-port-fire-material-redistribution",
      "affectedPortIdByD6": ["broadway", "pacificmail", "pacificmail", "chinabasin", "chinabasin", "unioniron"],
      "redistributionPriorityPortIds": ["pacificmail", "chinabasin", "broadway", "unioniron"],
      "distribution": {
        "startsWithLargestAvailablePort": true,
        "tieBreak": "north-to-south",
        "drawMaterialsRandomlyFromClosedPort": true,
        "oneMaterialPerOpenPortPerPass": true,
        "repeatPriorityOrderUntilExhausted": true,
        "closedPortSupply": 0,
        "preserveMaterialTypesAndTotalCount": true,
        "recipientMayExceedNormalThroughput": true,
        "southernPacificUnchanged": true
      },
      "duration": "current-year-only",
      "noExtraActionsPenaltiesOrRewards": true
    },
    "category": "Пожар",
    "title": "ПОЖАР ПАРАЛИЗОВАЛ ОДИН ИЗ ПОРТОВ ГОРОДА!",
    "article": "Крупный пожар уничтожил складские помещения одного из портов Сан-Франциско! Разгрузка судов остановлена, а торговые компании вынуждены срочно перенаправлять грузы на другие причалы. Городские перевозчики готовятся к перебоям в снабжении.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "F04",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_F04_V2.md",
      "title": "ИНСПЕКТОРЫ БОЛЬШЕ НЕ ЗАКРЫВАЮТ ГЛАЗА!",
      "eventType": "one-year-individual-fire-safety-audit",
      "inspection": {
        "oneNoticePerPlayer": true,
        "onEventReveal": true,
        "eligibility": "own-completed-unmodernized-building-with-positive-personal-fire-contribution",
        "selection": "highest-personal-fire-contribution",
        "tieBreak": "affected-owner-selects",
        "noEligibleBuildingMeansNoNotice": true
      },
      "noticeResolution": {
        "emergencyRepairs": {
          "requiresMainWorkerAction": true,
          "capitalCost": 4,
          "targetFireContributionChange": -1,
          "setsFireSafetyModernized": true,
          "closesNotice": true
        },
        "bribeInspector": {
          "quickCriminalAction": true,
          "capitalCost": 2,
          "suspicionGain": 1,
          "standardArrestRulesAtMaxSuspicion": true,
          "fireContributionUnchanged": true,
          "closesNotice": true
        },
        "standardFirehouseModernization": {
          "alsoClosesNotice": true,
          "usesExistingPriceAndRequirements": true,
          "noAdditionalEventCost": true
        }
      },
      "endOfYearIfOpenNotice": {
        "capitalDeltaPerAffectedPlayer": -4,
        "influenceStepsPerAffectedPlayer": -1,
        "noFireRiskChange": true
      },
      "duration": "current-year-only",
      "noNoticeForNewlyCompletedBuildingsAfterReveal": true,
      "newsArticleDoesNotDiscussBribery": true
    },
    "category": "Пожар",
    "title": "ИНСПЕКТОРЫ БОЛЬШЕ НЕ ЗАКРЫВАЮТ ГЛАЗА!",
    "article": "После многочисленных жалоб городская управа начала внезапные проверки пожарной безопасности. Инспекторы обнаружили загромождённые выходы, ветхие лестницы и недостаточное противопожарное оборудование. Владельцам опасных зданий предписано устранить нарушения.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "C01",
    "designV2": {
      "foreignServiceOwnerInfluence": SERVICE_OPERATION_OWNER_INFLUENCE,
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_C01_V2.md",
      "originDistrictIdsByD6": ["northbeach","northbeach","chinatown","chinatown","soma","soma"],
      "threatRadius": 1,
      "capitalLossPerExposedOwnerDistrict": 2,
      "standardPoliceRadius": 0,
      "marketPoliceRadius": 1,
      "policeProtectionInfluencePerDistrict": 1,
      "raidReward": {"prestige": 2, "influence": 1}
    },
    "category": "Преступность",
    "title": "ГРАБИТЕЛИ ХОЗЯЙНИЧАЮТ НА УЛИЦАХ ГОРОДА!",
    "article": "Вооружённые банды совершают налёты на жилые кварталы, предприятия и склады. Горожане требуют вмешательства полиции, пока преступность не вышла из-под контроля.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "C02",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_C02_V2.md",
      "title": "ЦЕЛАЯ ПАРТИЯ ГРУЗА БЕССЛЕДНО ИСЧЕЗЛА!",
      "eventType": "stolen-port-materials-full-lot-buyout",
      "dicePorts": ["broadway", "pacificmail", "pacificmail", "chinabasin", "chinabasin", "unioniron"],
      "stolenExistingMaterialsCount": 2,
      "displayStolenLotOnNewspaperCard": true,
      "allOrNothingLot": true,
      "lotPrice": 1,
      "returnToPort": {
        "requiresMainActionInAffectedPort": true,
        "capitalCost": 1,
        "returnsFullLotToOriginalPort": true,
        "reward": {"prestige": 1, "influence": 1}
      },
      "keepForYourself": {
        "requiresDeliveryFromAffectedPort": true,
        "capitalCost": 1,
        "loadsEntireLotIntoDelivery": true,
        "suspicionGain": 1,
        "applyExistingCriminalActionAndArrestRules": true
      },
      "purchaseOccursAtMostOnce": true,
      "notConnectedToGameEngine": false,
      "unapprovedEdges": ["unclaimedLotAtNextYear","originHasFewerThanTwoCubes"]
    },
    "category": "Преступность",
    "title": "ЦЕЛАЯ ПАРТИЯ ГРУЗА БЕССЛЕДНО ИСЧЕЗЛА!",
    "article": "Из одного из портов Сан-Франциско похищена партия строительных материалов. Вскоре неизвестные посредники предлагают продать груз за бесценок. Городские власти призывают предпринимателей помочь вернуть украденное.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "C03",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_C03_V2.md",
      "title": "В МЭРИИ СКРЫВАЮТ ФИКТИВНЫЕ ЗАЯВКИ!",
      "eventType": "corrupt-transfer-of-unallocated-project-permits",
      "timing": "before-normal-city-hall",
      "oncePerPlayer": true,
      "voluntary": true,
      "grant": {
        "source": "shuffled-market-project-deck",
        "cardsDrawn": 1,
        "cardSelection": "random-no-choice",
        "capitalCost": 0,
        "extraCardBeyondUsualCityHallPurchase": true,
        "doesNotStartConstruction": true,
        "existingPortfolioLimit": 5
      },
      "suspicionGainOnAcceptedProject": 1,
      "usesExistingCriminalActionAndArrestRules": true,
      "noAnnualCrimeAssessmentBeforeCityHall": true,
      "normalCityHallAuctionUnchanged": true,
      "normalAnnualCrimeAssessmentAtYearEnd": true,
      "notConnectedToGameEngine": false
    },
    "category": "Преступность",
    "title": "В МЭРИИ СКРЫВАЮТ ФИКТИВНЫЕ ЗАЯВКИ!",
    "article": "После жалоб на подставных застройщиков в мэрии назначена ревизия строительных дел. По сведениям редакции, причастные чиновники спешат бесплатно переоформить сомнительные разрешения на настоящих предпринимателей, чтобы скрыть следы махинаций до проверки.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "C04",
    "designV2": {
      "status": "approved-for-playtest",
      "specification": "docs/NEWSPAPER_C04_V2.md",
      "title": "КОРРУПЦИОННЫЙ СКАНДАЛ ПОТРЯС ПОЛИЦИЮ!",
      "eventType": "one-year-police-corruption-settlement-premium",
      "duration": "current-year-only",
      "ordinarySettlement": {"capitalCost": 4, "influenceSteps": 2},
      "eventSettlement": {"capitalCost": 7, "influenceSteps": 3},
      "requiresCompletedPoliceCoverage": true,
      "anyOwnersPoliceAccepted": true,
      "standardPoliceRadius": 0,
      "marketPoliceRadius": 1,
      "anyNonJailedWorkerPositionAccepted": true,
      "noExtraWorkerAction": true,
      "settlementSuspicionChange": -1,
      "noLegacyHousingPenaltyOrProtectionRecognition": true
    },
    "category": "Преступность",
    "title": "КОРРУПЦИОННЫЙ СКАНДАЛ ПОТРЯС ПОЛИЦИЮ!",
    "article": "После разоблачений в прессе городская управа начала проверку полицейских управлений. Посредники, ранее улаживавшие дела влиятельных предпринимателей, опасаются расследования и требуют значительно больших сумм.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerPlayer",
    "defense": null
  },
  {
    "id": "H01",
    "designV2": {
      "foreignServiceOwnerInfluence": SERVICE_OPERATION_OWNER_INFLUENCE,
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_H01_V2.md",
      "title": "Эпидемия охватывает городские кварталы",
      "originDistrictIdsByD6": ["chinatown", "northbeach", "missionbay", "potrero", "bernal", "innerrichmond"],
      "outbreakCount": 1,
      "initialRadius": 0,
      "annualRadiusGrowth": 1,
      "sanitationReward": {"prestige": 2, "influence": 1}
    },
    "category": "Болезнь",
    "title": "ЭПИДЕМИЯ ОХВАТЫВАЕТ ГОРОДСКИЕ КВАРТАЛЫ!",
    "article": "В Сан-Франциско распространяется опасная лихорадка. Больницы переполнены, рабочие не выходят на смены, предприятия несут убытки. Врачи предупреждают: без срочных санитарных мер болезнь продолжит распространяться по городу.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "H02",
    "designV2": {
      "foreignServiceOwnerInfluence": SERVICE_OPERATION_OWNER_INFLUENCE,
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_H02_V2.md",
      "title": "Зараза в городских конюшнях",
      "originDistrictIdsByD6": ["northbeach", "financial", "civic", "soma", "mission", "missionbay"],
      "outbreakCount": 1,
      "citywide": true,
      "roadEdgeCost": 2,
      "applicableRoadRoutes": ["cargo", "paid-special-operations"],
      "sanitationReward": {"prestige": 3, "influence": 1}
    },
    "category": "Болезнь",
    "title": "ЗАРАЗА В ГОРОДСКИХ КОНЮШНЯХ!",
    "article": "Неизвестная болезнь охватила городские конюшни. Перевозчики сообщают о нехватке здоровых упряжек и повышают дорожные тарифы. Пока врачи не остановят распространение заразы, перевозки по всему Сан-Франциско будут стоить дороже.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "H03",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_H03_V2.md",
      "title": "Заморские грузы задержаны",
      "eventTiming": "before-current-year-supply-refresh",
      "duration": "current-year-only",
      "seaLogisticsNodeIds": ["broadway", "pacificmail", "chinabasin", "unioniron"],
      "supplySlotsReductionPerNode": 1,
      "unaffectedRailNodeIds": ["southernpacific"],
      "resolutionAction": null,
      "reward": null
    },
    "category": "Болезнь",
    "title": "ЗАМОРСКИЕ ГРУЗЫ ЗАДЕРЖАНЫ!",
    "article": "На прибывшем пароходе обнаружены больные матросы. Санитарные власти задерживают суда для проверки. Поставки строительных материалов в город сокращаются.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "H04",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_H04_V2.md",
      "title": "Врачи требуют спасти младенцев",
      "eventType": "temporary-one-year-charity",
      "donationCost": 10,
      "reward": {"prestige": 4, "influence": 2},
      "requiresWorkerAction": false,
      "maxDonationsPerPlayer": 1,
      "requiresMedicalBuilding": false,
      "duration": "current-year-only"
    },
    "category": "Болезнь",
    "title": "ВРАЧИ ТРЕБУЮТ СПАСТИ МЛАДЕНЦЕВ!",
    "article": "В Нью-Йорке благотворители открывают медицинские пункты для борьбы со смертельными кишечными инфекциями у младенцев. Врачи Сан-Франциско требуют таких же мер, однако власти не выделяют средства. Газеты призывают состоятельных инвесторов взять инициативу в свои руки.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "E01",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_E01_V2.md",
      "title": "Работодатели ищут жильё для новых рабочих",
      "eventType": "one-year-limited-rental-contracts",
      "contractPool": 2,
      "maxContractsPerPlayer": 1,
      "trigger": "newly-completed-own-residential-building",
      "eligibleProjectTypesIncludes": "Жилое",
      "includesMixedTypeProjects": true,
      "constructionStartCanPrecedeEventYear": true,
      "rewardChoice": [
        {"capital": 6},
        {"prestige": 1, "influence": 1}
      ],
      "requiresExtraWorkerAction": false,
      "duration": "current-year-only"
    },
    "category": "Экономика",
    "title": "РАБОТОДАТЕЛИ ИЩУТ ЖИЛЬЁ ДЛЯ НОВЫХ РАБОЧИХ!",
    "article": "Крупные предприятия и торговые компании привлекают в город работников. Чтобы разместить прибывающие семьи, работодатели предлагают владельцам новых жилых зданий выгодные долгосрочные арендные контракты.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "E02",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_E02_V2.md",
      "title": "Городская торговая неделя",
      "eventType": "one-year-trade-week",
      "duration": "current-year-only",
      "requiresMainWorkerAction": true,
      "maxEventsPerPlayer": 1,
      "eligibleProjectTypesIncludes": "Торговое",
      "includesMixedTypeProjects": true,
      "countOnlyCompletedBuildings": true,
      "venueMayBeOwnedByOtherPlayer": true,
      "venueMayBeReusedByOtherPlayers": true,
      "organizerRewards": [
        {"minCompletedTradeBuildings": 1, "maxCompletedTradeBuildings": 1, "capital": 4, "prestige": 1},
        {"minCompletedTradeBuildings": 2, "maxCompletedTradeBuildings": 2, "capital": 5, "prestige": 1},
        {"minCompletedTradeBuildings": 3, "capital": 6, "prestige": 1}
      ],
      "selectedVenueOwnerReward": {"influence": 1},
      "selectedVenueCanBeOwnedByOrganizer": true
    },
    "category": "Экономика",
    "title": "ГОРОДСКАЯ ТОРГОВАЯ НЕДЕЛЯ!",
    "article": "Купеческие объединения и торговые предприятия объявляют неделю выставок, оптовых торгов и распродаж. Организаторы привлекают покупателей, а владельцы выбранных площадок получают признание в городе.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "E03",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_E03_V2.md",
      "title": "Западные кварталы просят помощи",
      "eventType": "one-year-community-material-aid",
      "duration": "current-year-only",
      "contractDistrictIds": ["outerrichmond", "sunset"],
      "maxContractsPerPlayer": 1,
      "maxClaimsPerDistrict": 1,
      "materialsRequired": 2,
      "differentMaterialTypesRequired": true,
      "eligibleMaterialTypes": ["Lumber", "Masonry", "Steel"],
      "acceptNewDelivery": true,
      "acceptOwnCompletedWarehouseInventoryInSameDistrict": true,
      "acceptConstructionStaging": false,
      "removeDeliveredMaterials": true,
      "requiresExtraMainWorkerAction": false,
      "rewardEachDistrict": {"capital": 13, "prestige": 2, "influence": 1}
    },
    "category": "Экономика",
    "title": "ЗАПАДНЫЕ КВАРТАЛЫ ПРОСЯТ ПОМОЩИ!",
    "article": "Рабочим семьям западных окраин не хватает средств на строительство и ремонт жилья. Газета призывает состоятельных горожан помочь с доставкой материалов; благотворительный фонд возместит расходы.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "E04",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_E04_V2.md",
      "title": "Забастовка на набережной",
      "eventType": "one-year-waterfront-strike",
      "duration": "current-year-only-or-until-resolved",
      "marineNodeIds": ["broadway", "pacificmail", "chinabasin", "unioniron"],
      "excludedRailNodeIds": ["southernpacific"],
      "marinePickupSurchargePerDelivery": 2,
      "marinePickupSurchargeChargedOncePerRoute": true,
      "resolution": {
        "requiresMainWorkerAction": true,
        "eligibleDistrictProperty": "port",
        "cashCost": 5,
        "reward": {"prestige": 3, "influence": 1},
        "resolutionScope": "entire-city",
        "maxResolutionsPerEvent": 1
      },
      "automaticEndAtYearClose": true
    },
    "category": "Экономика",
    "title": "ЗАБАСТОВКА НА НАБЕРЕЖНОЙ!",
    "article": "Докеры требуют справедливой оплаты и безопасного труда. Суда простаивают, семьи рабочих остались без заработка. Газета призывает горожан помочь разрешить конфликт.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "E05",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_E05_V2.md",
      "title": "Город благодарит своих защитников",
      "eventType": "one-year-community-service-commemoration",
      "duration": "current-year-only",
      "eligibleDiscountedStandardProjects": ["std_clinic", "std_fire", "std_police"],
      "excludeStandardWarehouseFromDiscount": true,
      "freeLandCostForEligibleNewStandardProjects": true,
      "freeStandardProjectFeeForEligibleNewStandardProjects": true,
      "otherBuildingAndDeliveryCostsUnchanged": true,
      "discountAppliesOnConstructionStartDuringEvent": true,
      "endOfYearReward": {
        "countOnlyOwnerCompletedProjects": true,
        "eligibleProjectIds": ["std_clinic", "clinic", "std_fire", "firehouse", "std_police", "police"],
        "includeCompletedInPreviousYears": true,
        "includeCompletedThisYear": true,
        "influencePerCompletedService": 1,
        "maxServicesPerPlayer": null,
        "awardedOncePerEvent": true
      }
    },
    "category": "Общественная жизнь",
    "title": "ГОРОД БЛАГОДАРИТ СВОИХ ЗАЩИТНИКОВ!",
    "article": "Жители требуют поддержать врачей, пожарных и полицейских. По их инициативе мэрия оплачивает участки и оформление новых служб, а прежних благотворителей отмечают общественным признанием.",
    "target": "none",
    "resource": "influence",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  },
  {
    "id": "E06",
    "designV2": {
      "status": "implemented-for-playtest",
      "specification": "docs/NEWSPAPER_E06_V2.md",
      "title": "Деньги для безработных под угрозой",
      "headlineTheme": "гражданский фонд, общественные работы и скандал с поддельными зарплатными ведомостями",
      "eventType": "one-year-relief-fund-moral-choice",
      "duration": "current-year-only",
      "frequency": "oncePerPlayer",
      "requiresMainAction": true,
      "fundTrancheEntrustedPerParticipant": 8,
      "fundTrancheNotPlayerCapitalUntilMisappropriated": true,
      "mutuallyExclusiveChoices": {
        "honestReliefWork": {
          "personalCapitalCost": 6,
          "vp": 3,
          "influenceSteps": 2,
          "suspicionDelta": 0
        },
        "misappropriateFund": {
          "personalCapitalGain": 8,
          "vp": 0,
          "influenceSteps": -1,
          "suspicionDelta": 1,
          "useStandardCrimeArrestRules": true
        }
      },
      "noInsuranceOrFireRiskRequirements": true,
      "noMandatorySpecificDistrictOrBuildingApproved": true,
      "noOtherPlayerDependency": true
    },
    "category": "Экономика",
    "title": "ДЕНЬГИ ДЛЯ БЕЗРАБОТНЫХ ПОД УГРОЗОЙ!",
    "article": "Гражданский комитет собрал пожертвования для трудоустройства нуждающихся семей. Частным подрядчикам доверены деньги на зарплаты, но газета сообщает о подозрениях в подделке ведомостей.",
    "target": "none",
    "resource": "capital",
    "delta": 0,
    "frequency": "oncePerYear",
    "defense": null
  }
]);
export const NEWS_CATEGORIES=Object.freeze({
  'Пожар':'Пожар','Преступность':'Преступность','Болезнь':'Болезнь',
  'Экономика':'Экономика','Общественная жизнь':'Общественная жизнь'
});
export function newsCard(id){return NEWS_CARDS.find(c=>c.id===id)||null;}
export function newsYear(round){return 1899+Math.max(1,Math.floor(Number(round)||1));}
