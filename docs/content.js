import { ay, h } from './sources.js';
export { ay, h } from './sources.js';
export { women } from './women.js';
export const genealogical = {label:['Ибн Хишам · дети Абдуль-Мутталиба','Ibn Hisham · Children of Abd al-Muttalib'],url:'https://hadithunlocked.com/ibnhisham:134'};
export const shaybaSource = {label:['Ибн Хишам · рождение Шейбы','Ibn Hisham · The birth of Shayba'],url:'https://hadithunlocked.com/ibnhisham:161'};

export const books = [
  {id:'ismail', author:['Тахия аль-Исмаил','Tahia Al-Ismail'], title:['Жизнь Мухаммада','The Life of Muhammad'], edition:['Ансар Фаундейшн · 2009','Ansar Foundation · Russian edition, 2009'], range:[8,320], tag:'I', shade:'iris'},
  {id:'aivally', author:['Рамазан Айваллы','Ramazan Ayvallı'], title:['Жизнь Пророка Мухаммеда','The Life of Prophet Muhammad'], edition:['Түркістан Кітап Үйі · 2011','Türkistan Kitap Üyi · Russian edition, 2011'], range:[7,316], tag:'II', shade:'clay'}
];
const S = (id, title, detail, a, b, image, refs) => ({id,title,detail,pages:{ismail:a,aivally:b},image,refs});
export const chapters = [
  S('roots',['Род, детство и взросление','Family, childhood and early adulthood'],['Замзам, семья в Мекке, опека Абу Талиба и первые годы работы.','Zamzam, family in Mecca, Abu Talib’s care and the Prophet’s early work.'],[13,37],[7,33],'road',[ay('105:1–5'),h('3364')]),
  S('revelation',['Начало откровения','The first revelation'],['Хира, поддержка Хадиджи и первые мусульмане.','Hira, Khadijah’s support and the first Muslims.'],[38,57],[35,46],'hira',[ay('96:1–5'),h('3')]),
  S('mecca',['Испытания в Мекке','Trials in Mecca'],['Хиджра в Абиссинию, Таиф и год печали.','Migration to Abyssinia, Ta’if and the Year of Sorrow.'],[58,98],[47,101],'road',[h('3231'),h('3872')]),
  S('journey',['Ночное путешествие','The Night Journey'],['Масджид аль-Акса, вознесение и пять молитв.','Al-Masjid al-Aqsa, the ascent and the five prayers.'],[99,103],[102,116],'hira',[ay('17:1'),h('162a','muslim')]),
  S('hijra',['Хиджра','The Hijra'],['Обещания у Акабы, пещера Саур, дорога в Кубу и Медину.','The pledges at Aqaba, the cave of Thawr and the road to Quba and Medina.'],[104,126],[117,142],'road',[ay('9:40'),h('3905')]),
  S('badr',['Бадр','Badr'],['Первое крупное сражение мединской общины.','The Medinan community’s first major battle.'],[134,151],[143,156],'road',[ay('3:123–125'),ay('8:9'),h('3952')]),
  S('uhud',['Ухуд','Uhud'],['Лучники на склоне, Хамза и последствия битвы.','The archers on the hill, Hamza and the aftermath of the battle.'],[173,187],[157,173],'road',[ay('3:152'),h('3039'),h('4072')]),
  S('trench',['Ров и союзники','The Trench and the Confederates'],['Мусульмане защищают Медину от коалиции.','The Muslims defend Medina from the coalition.'],[195,207],[182,193],'road',[ay('33:9–11'),ay('33:25'),h('4101')]),
  S('treaty',['Худайбия','Hudaybiyya'],['Переговоры, договор и совет Умм Салямы.','Negotiations, the treaty and Umm Salama’s advice.'],[223,232],[194,207],'road',[ay('48:1'),ay('48:18'),h('2731')]),
  S('opening',['Возвращение в Мекку','The return to Mecca'],['Вступление в Мекку и испытание при Хунайне.','The entry into Mecca and the test at Hunayn.'],[249,262],[217,228],'road',[ay('17:81'),ay('9:25–26'),h('4287')]),
  S('last',['Последние годы','The final years'],['Прощальный хадж, дети Пророка ﷺ и его последние дни.','The Farewell Hajj, the Prophet’s children and his final days.'],[284,320],[229,238],'road',[ay('5:3'),h('1218a','muslim'),h('4449')])
];
export const glossary = {
  aqaba:{title:['Акаба','Aqaba'], text:['Акаба — место возле Мины, близ Мекки. Во время паломничества здесь жители Ясриба (будущей Медины) встречались с Пророком ﷺ и давали ему присягу. При второй присяге они обязались защищать его, когда он переселится к ним.','Aqaba is a place near Mina, outside Mecca. During pilgrimage, people from Yathrib (later Medina) met the Prophet ﷺ there and pledged allegiance to him. At the second pledge they committed to protecting him when he moved to their city.'],refs:[h('3892'),h('4418')]},
  hijra:{title:['Хиджра','Hijra'], text:['Переселение Пророка ﷺ и мусульман из Мекки в Медину. Медина раньше называлась Ясрибом.','The migration of the Prophet ﷺ and the Muslims from Mecca to Medina. Medina was formerly known as Yathrib.'],refs:[ay('9:40'),h('3905')]}
};
export const episodes = [
  {id:'aqaba', chapter:'hijra', title:['Присяги у Акабы','The pledges at Aqaba'], refs:glossary.aqaba.refs, entries:{
    ismail:{pages:[106,109], body:[
      ['Жители Ясриба встречаются с Мухаммадом ﷺ во время паломничества. После первой присяги он отправляет с ними Мусаба ибн Умайра. Тот учит людей Корану и знакомит их с исламом.','People from Yathrib meet Muhammad ﷺ during pilgrimage. After the first pledge he sends Mus‘ab ibn Umayr with them. Mus‘ab teaches the Quran and introduces people to Islam.'],
      ['Во время следующей встречи у Акабы мусульмане из Ясриба обещают защищать Пророка ﷺ. Его дядя аль-Аббас присутствует при разговоре.','At the next meeting at Aqaba, the Muslims from Yathrib pledge to protect the Prophet ﷺ. His uncle al-Abbas is present during the conversation.']]},
    aivally:{pages:[117,119], body:[
      ['Жители Ясриба из племени Хазрадж принимают ислам. Участники первой присяги обещают поклоняться одному Аллаху, воздерживаться от кражи и клеветы и беречь жизнь детей. Мусаб ибн Умайр едет в Ясриб учить их.','People from Yathrib’s Khazraj tribe accept Islam. Those at the first pledge promise to worship Allah alone, abstain from stealing and slander, and protect children’s lives. Mus‘ab ibn Umayr goes to Yathrib to teach them.'],
      ['Пророк ﷺ спрашивает собравшихся у Акабы, смогут ли они защитить его. Они дают это обещание. После второй присяги мусульмане начинают уходить из Мекки в Ясриб.','The Prophet ﷺ asks the people gathered at Aqaba whether they can protect him. They agree to do so. After the second pledge, Muslims begin leaving Mecca for Yathrib.']]}
  }},
  {id:'cave', chapter:'hijra', title:['Пещера Саур','The cave of Thawr'], refs:[ay('9:40'),h('3905')], entries:{
    ismail:{pages:[114,115], body:[
      ['Мухаммад ﷺ и Абу Бакр уходят в сторону, противоположную Ясрибу, и прячутся в пещере Саур. Асма, дочь Абу Бакра, приносит им еду. Её брат Абдуллах передаёт вести из Мекки.','Muhammad ﷺ and Abu Bakr leave in the opposite direction from Yathrib and take shelter in the cave of Thawr. Abu Bakr’s daughter Asma brings them food, and her brother Abdullah passes on news from Mecca.'],
      ['Группа курайшитов подходит к пещере и уходит, не обнаружив путников. Асма готовит провизию для дороги в Ясриб.','A group of Quraysh comes to the cave and leaves without finding the travelers. Asma prepares provisions for the journey to Yathrib.']]},
    aivally:{pages:[120,121], body:[
      ['Мухаммад ﷺ покидает дом, где его ждут курайшиты. Али остаётся в доме. Абу Бакр отправляется вместе с Пророком ﷺ, и они укрываются на горе Саур.','Muhammad ﷺ leaves the house which the Quraysh are watching. Ali stays behind. Abu Bakr leaves with the Prophet ﷺ, and the two take shelter on Mount Thawr.'],
      ['Люди, разыскивающие их, доходят до пещеры Саур и возвращаются. Спустя три дня Пророк ﷺ и Абу Бакр отправляются к Медине с проводником Абдуллахом ибн Урайкитом.','The people searching for them reach the cave of Thawr and turn back. After three days, the Prophet ﷺ and Abu Bakr leave for Medina with their guide, Abdullah ibn Urayqit.']]}
  }},
  {id:'arrival', chapter:'hijra', title:['Прибытие в Кубу','Arrival in Quba'], refs:[h('3906'),ay('9:108')], entries:{
    ismail:{pages:[116,118], body:[['По дороге в Ясриб путников догоняет Сурака ибн Малик. Мухаммад ﷺ продолжает путь и останавливается в Кубе, прежде чем войти в Ясриб.','On the way to Yathrib, Suraqa ibn Malik catches up with the travelers. Muhammad ﷺ continues the journey and stops at Quba before entering Yathrib.']]},
    aivally:{pages:[122,125], body:[['Сурака ибн Малик догоняет путников, а затем обещает никому не говорить о встрече. Пророк ﷺ и его спутники добираются до Кубы. Жители окрестностей ждут их прибытия.','Suraqa ibn Malik catches up with the travelers, then promises to tell no one of their meeting. The Prophet ﷺ and his companions reach Quba. The people of the area await their arrival.']]}
  }},
  {id:'first-revelation', chapter:'revelation', title:['Первое откровение в Хире','The first revelation at Hira'], refs:[ay('96:1–5'),h('3')], entries:{
    ismail:{pages:[42,44], body:[
      ['Ангел велит Мухаммаду ﷺ читать. Он трижды сжимает и отпускает его, затем произносит первые аяты «Аль-Аляк». Мухаммад ﷺ возвращается к Хадидже и рассказывает, что увидел и услышал.','The angel tells Muhammad ﷺ to read. He holds and releases him three times, then recites the first verses of Al-Alaq. Muhammad ﷺ returns to Khadijah and tells her what he saw and heard.'],
      ['Хадиджа обращается к двоюродному брату, Вараке ибн Науфалю. Выслушав её, Варака говорит, что к Мухаммаду ﷺ пришёл тот же посланец, что приходил к Мусе.','Khadijah goes to her cousin Waraqa ibn Nawfal. After hearing her, Waraqa says that the same messenger came to Muhammad ﷺ as had come to Musa.']]},
    aivally:{pages:[40,42], body:[
      ['Хадиджа отправляет Мухаммаду ﷺ еду, когда он уединяется в Хире. Джибриль приходит в пещеру и велит ему читать. После встречи Мухаммад ﷺ спускается с горы и рассказывает Хадидже о своём страхе.','Khadijah sends Muhammad ﷺ food while he retreats to Hira. Jibril comes to the cave and tells him to read. After the encounter Muhammad ﷺ descends the mountain and tells Khadijah about his fear.'],
      ['Хадиджа напоминает о его честности, гостеприимстве и добрых делах. Они обращаются к Вараке ибн Науфалю.','Khadijah reminds him of his honesty, hospitality, and good deeds. They go to consult Waraqa ibn Nawfal.']]}
  }},
  {id:'archers', chapter:'uhud', title:['Лучники при Ухуде','The archers at Uhud'], refs:[ay('3:152'),h('3039')], entries:{
    ismail:{pages:[176,177], body:[['Пророк ﷺ оставляет лучников прикрывать тыл. Он велит держать позицию, даже если ход битвы меняется. Когда противник отступает, часть лучников спускается со склона ради добычи.','The Prophet ﷺ leaves archers to protect the rear. He tells them to hold position even if the battle changes course. When the other side retreats, some archers descend the hill seeking spoils.']]},
    aivally:{pages:[159,161], body:[['У склона ставят лучников во главе с Абдуллахом ибн Джубайром. Они должны не дать всадникам обойти войско. Когда часть лучников оставляет свой пост, конница получает возможность напасть с тыла.','Archers commanded by Abdullah ibn Jubayr are stationed on the slope. They are to prevent cavalry from moving around the army. When some archers leave, the cavalry is able to attack from the rear.']]}
  }},
  {id:'hudaybiyya', chapter:'treaty', title:['Договор в Худайбии','The treaty at Hudaybiyya'], refs:[ay('48:18'),h('2731')], entries:{
    ismail:{pages:[228,230], body:[
      ['От курайшитов переговоры ведёт Сухайль ибн Амр. Мусульмане согласны вернуться и прийти на паломничество через год. Умар спрашивает Пророка ﷺ об условиях договора.','Suhayl ibn Amr negotiates on behalf of Quraysh. The Muslims agree to turn back and come for pilgrimage the following year. Umar asks the Prophet ﷺ about the terms.'],
      ['Люди медлят с обрядами. Умм Саляма советует Пророку ﷺ самому принести жертву и обрить голову. Сподвижники следуют его примеру.','The people hesitate to perform the rites. Umm Salama advises the Prophet ﷺ to make the sacrifice and shave his head first. The companions follow his example.']]},
    aivally:{pages:[195,198], body:[
      ['Сухайль ибн Амр приезжает на переговоры. Али записывает условия. Сухайль возражает против слов «Посланник Аллаха» в договоре, и в документе пишут «Мухаммад ибн Абдуллах».','Suhayl ibn Amr comes to negotiate, and Ali writes down the terms. Suhayl objects to the words “Messenger of Allah,” and the document uses “Muhammad ibn Abdullah.”'],
      ['Сын Сухайля Абу Джандаль появляется в цепях. Сухайль требует вернуть его. Пророк ﷺ просит сделать для него исключение, но Сухайль отказывается.','Suhayl’s son Abu Jandal arrives in chains. Suhayl demands his return. The Prophet ﷺ asks for an exception, but Suhayl refuses.']]}
  }}
];

export const verseList = {
  '9:40': {ar:'لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا', text:['Не печалься, ведь Аллах с нами.','Do not grieve. Allah is with us.'],ref:ay('9:40')},
  '96:1': {ar:'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ',text:['Читай во имя твоего Господа, Который сотворил.','Read in the name of your Lord who created.'],ref:ay('96:1')},
  '26:62': {ar:'كَلَّا إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ',text:['Нет! Со мной мой Господь, и Он укажет мне путь.','No! My Lord is with me. He will guide me.'],ref:ay('26:62')},
  '66:11': {ar:'رَبِّ ابْنِ لِي عِنْدَكَ بَيْتًا فِي الْجَنَّةِ',text:['Господи, возведи мне у Тебя дом в Раю.','My Lord, build for me a house near You in Paradise.'],ref:ay('66:11')},
  '2:127': {ar:'رَبَّنَا تَقَبَّلْ مِنَّا',text:['Господь наш, прими от нас.','Our Lord, accept this from us.'],ref:ay('2:127')},
  '3:123': {ar:'وَلَقَدْ نَصَرَكُمُ اللَّهُ بِبَدْرٍ',text:['Аллах помог вам при Бадре.','Allah gave you victory at Badr.'],ref:ay('3:123')},
  '48:1': {ar:'إِنَّا فَتَحْنَا لَكَ فَتْحًا مُبِينًا',text:['Мы даровали тебе явную победу.','We have granted you a clear victory.'],ref:ay('48:1')},
  '72:1': {ar:'إِنَّا سَمِعْنَا قُرْآنًا عَجَبًا',text:['Мы услышали удивительное чтение.','We have heard a wondrous recitation.'],ref:ay('72:1')}
};
