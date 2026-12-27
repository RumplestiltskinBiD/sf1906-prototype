// Design-only data, never imported by the game engine.
export const TILE_DRAFT_PROJECTS=Object.freeze([Object.freeze({
 id:'family_farm',name:'Семейное фермерское хозяйство',types:Object.freeze(['Жилое','Промышленное']),type:'Жильё / Промышленность',
 open:3,materials:Object.freeze(['Lumber','Lumber','Steel']),income:2,prestige:1,risk:Object.freeze({earthquake:0,fire:1}),
 requires:'Только Inner/Outer Richmond и Inner/Outer Sunset',effect:'Доход +$2/год · 2 розовых товара/год по общим правилам',
 benefit:'Поставка сельскохозяйственной продукции (общие правила розовых товаров)',
 allowedDistricts:Object.freeze(['innerrichmond','outerrichmond','innersunset','sunset']),
 draft:true,labApproved:true
 }),Object.freeze({
 id:'livery_stable',name:'Конный двор',types:Object.freeze(['Промышленное','Торговое']),type:'Промышленность / Торговля',
 open:4,materials:Object.freeze(['Lumber','Lumber','Steel']),income:2,prestige:0,risk:Object.freeze({earthquake:0,fire:1}),
 requires:'Только Inner/Outer Richmond и Inner/Outer Sunset',
 effect:'Для всех перевозчиков въезд и выезд из района бесплатны',
 benefit:'Бесплатное пересечение любой границы района для всех грузовых рейсов; без выплат за рейс',
 allowedDistricts:Object.freeze(['innerrichmond','outerrichmond','innersunset','sunset']),
 draft:true,labApproved:true
})]);
