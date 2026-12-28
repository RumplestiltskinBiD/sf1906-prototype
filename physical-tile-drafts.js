// Design-only data, never imported by the game engine.
export const TILE_DRAFT_PROJECTS=Object.freeze([Object.freeze({
 id:'distillery',name:'Винно-спиртовой завод',types:Object.freeze(['Промышленное']),type:'Промышленность',
 open:5,materials:Object.freeze(['Lumber','Lumber','Masonry','Steel','Steel']),income:3,prestige:2,risk:Object.freeze({earthquake:0,fire:2}),
 contrabandStockCapacity:1,requires:'Нет дополнительных требований',
 effect:'Доход +$3/год · 2 розовых и 1 бирюзовый товар/год',
 benefit:'Легальная продукция и необлагаемый акцизом нелегальный оборот; обычные правила сбыта розовых товаров и контрабанды.',
 draft:true,labApproved:true
 }),Object.freeze({
 id:'gambling_club',name:'Игорный клуб',types:Object.freeze(['Бизнес','Торговое']),type:'Бизнес / Торговля',
 open:5,materials:Object.freeze(['Lumber','Masonry','Masonry','Steel']),income:3,prestige:1,risk:Object.freeze({earthquake:0,fire:1}),
 acceptsContraband:true,requires:'Нет дополнительных требований',
 effect:'Доход +$3/год · приём контрабанды по общим правилам',
 benefit:'Игорный клуб принимает контрабанду без отдельного лимита или ячейки запаса. Общая выплата владельцу +$1 за успешную продажу.',
 draft:true,labApproved:true
 }),Object.freeze({
 id:'fishery',contrabandStockCapacity:1,name:'Рыбные промыслы',types:Object.freeze(['Промышленное','Торговое']),type:'Промышленность / Торговля',
 open:5,materials:Object.freeze(['Lumber','Lumber','Steel']),income:1,prestige:1,risk:Object.freeze({earthquake:0,fire:1}),
 freeLandDistricts:Object.freeze(['marina','northbeach']),requires:'Бесплатная земля в Marina и North Beach; в других районах обычная цена',
 effect:'Доход +$1/год · выпуск 2 розовых + 1 бирюзовый товар/год · земля $0 в Marina и North Beach',
 benefit:'Рыболовная компания: закупка улова, обработка и доставка на городские рынки. Общие правила розовых товаров и контрабанды.',
 draft:true,labApproved:true
 }),Object.freeze({
 id:'coastal_resort',name:'Курортный комплекс',types:Object.freeze(['Бизнес','Общественное']),type:'Бизнес / Общественное',
 open:4,materials:Object.freeze(['Lumber','Masonry','Masonry','Steel']),income:2,prestige:2,risk:Object.freeze({earthquake:0,fire:1}),
 freeLandDistricts:Object.freeze(['marina','northbeach']),requires:'Бесплатная земля в Marina и North Beach; в других районах обычная цена',
 effect:'Доход +$2/год · приём 2 розовых товаров/год · земля $0 в Marina и North Beach',
 benefit:'Комплекс купален, отдыха и ресторана. Обычный приём розовых товаров, без отдельной ячейки действия.',
 goodsBuyerCapacity:2,draft:true,labApproved:true
 }),Object.freeze({
 id:'lumber_yard',name:'Лесоторговая компания',types:Object.freeze(['Торговое']),type:'Коммерция',
 open:3,materials:Object.freeze(['Lumber','Masonry','Steel']),income:2,prestige:2,risk:Object.freeze({earthquake:0,fire:1}),
 requires:'Только Inner/Outer Richmond',effect:'Доход +$2/год · древесина без ограничения по $3 за единицу для всех',
 benefit:'Бесконечный запас Lumber по $3 за единицу. Без ячейки рабочего и комиссий владельцу.',
 allowedDistricts:Object.freeze(['innerrichmond','outerrichmond']),
 supply:Object.freeze({resource:'Lumber',unitPrice:3,unlimited:true}),draft:true,labApproved:true
 }),Object.freeze({
 id:'family_farm',name:'Семейное фермерское хозяйство',types:Object.freeze(['Жилое','Промышленное']),type:'Жильё / Промышленность',
 open:3,materials:Object.freeze(['Lumber','Lumber','Steel']),income:2,prestige:1,risk:Object.freeze({earthquake:0,fire:1}),
 requires:'Только Inner/Outer Richmond и Inner/Outer Sunset',effect:'Доход +$2/год · 2 розовых товара/год по общим правилам',
 benefit:'Поставка сельскохозяйственной продукции (общие правила розовых товаров)',
 allowedDistricts:Object.freeze(['innerrichmond','outerrichmond','innersunset','sunset']),
 draft:true,labApproved:true
 }),Object.freeze({
 id:'livery_stable',name:'Конный двор',types:Object.freeze(['Промышленное','Торговое']),type:'Промышленность / Торговля',
 open:4,materials:Object.freeze(['Lumber','Lumber','Steel']),income:2,prestige:1,risk:Object.freeze({earthquake:0,fire:1}),
 requires:'Только Inner/Outer Richmond и Inner/Outer Sunset',
 effect:'Для всех перевозчиков въезд и выезд из района бесплатны',
 benefit:'Бесплатное пересечение любой границы района для всех грузовых рейсов; без выплат за рейс',
 allowedDistricts:Object.freeze(['innerrichmond','outerrichmond','innersunset','sunset']),
 draft:true,labApproved:true
})]);

// Published OFFICE overrides; only the root physical lab uses this registry.
// Unreviewed artwork remains unreviewed; its catalog values are shown in the VP test summary.
export const TILE_LAB_PROJECT_OVERRIDES=Object.freeze({
 skyscraper:Object.freeze({prestige:6,requiresLocalWarehouse:true}),
 hotel:Object.freeze({prestige:6}),
 luxury:Object.freeze({prestige:5}),
 factory:Object.freeze({prestige:2}),
 firehouse:Object.freeze({prestige:2}),
 police:Object.freeze({prestige:2}),
 clinic:Object.freeze({prestige:2}),
 school:Object.freeze({prestige:1}),
 cottages:Object.freeze({prestige:1}),
 club:Object.freeze({prestige:1}),
 bank:Object.freeze({prestige:2,income:3,effect:'Доход +3 · Действие «Банковский кредит»',benefit:'Доход +3 / раунд'}),
 customs_warehouse:Object.freeze({prestige:2,income:2,effect:'Доход +$2 навсегда · 2 контрабандных товара/год · владелец +$1 за сбыт'}),
 hall_of_justice:Object.freeze({prestige:3}),
 cannery:Object.freeze({prestige:2}),

 brickworks:Object.freeze({income:3,landChange:-1,materialPricing:'public',effect:'Доход +3 · земля −1 при завершении · 2 Masonry/год; $1/шт. для всех'}),
 foundry:Object.freeze({prestige:2,income:4,landChange:-1,materialPricing:'public',effect:'Доход +4 · земля −1 при завершении · 1 Steel/год; $2/шт. для всех'})
});
