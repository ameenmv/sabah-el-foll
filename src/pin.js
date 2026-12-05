// نهاية السكشن المثبّت محسوبة من طوله وطول الـ .stick (اللي بـ lvh ثابت)،
// مش من طول الشاشة: على الآيفون الشاشة بتتغير لما شريط المتصفح يظهر ويختفي
export const pinEnd = (el) => () => '+=' + Math.max(1, el.offsetHeight - (el.querySelector('.stick')?.offsetHeight || innerHeight))
export const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
