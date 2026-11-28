export const ay = (ref, path = ref.replace(':', '/').replace('–', '-')) =>
  ({label:['Коран '+ref,'Quran '+ref],url:'https://quran.com/'+path});
export const h = (id,col='bukhari') =>
  ({label:[(col==='muslim'?'Муслим ':'Аль-Бухари ')+id,(col==='muslim'?'Muslim ':'Al-Bukhari ')+id],url:'https://sunnah.com/'+col+':'+id});
export const siraRef = (id,ru,en) =>
  ({label:['Ибн Хишам · '+ru,'Ibn Hisham · '+en],url:'https://hadithunlocked.com/ibnhisham:'+id});
export const ismailPrint = pages =>
  ({label:['Аль-Исмаил · печ. с. '+pages,'Al-Ismail · print pp. '+pages]});
