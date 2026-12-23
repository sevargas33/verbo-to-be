/* Bis · Gramática de consulta
   Los bloques usan el mismo formato que las tarjetas de las escenas:
   h, p[], ex[[inglés, español]], cols[] + rows[][], gloss[[es, en]], bad[mal, bien], flip[], tip */
(function () {
  'use strict';
  const Bis = window.Bis;

  Bis.guide = [
    {
      id: 'que-es', title: 'Qué es to be', k: 'ser estar verbo irregular formas significado', go: ['a1e1', 'a1e2'],
      blocks: [
        { p: ['[To be] es el verbo más usado del inglés. Equivale a *ser* y a *estar*, y también aparece donde el español usa «tener», «hacer» o «haber».', 'Es el más irregular de todos: tiene ocho formas. Los demás verbos tienen, como mucho, cinco.'],
          cols: ['Forma', 'Cuándo aparece', 'Ejemplo'],
          rows: [['{am}, {is}, {are}', 'presente', '[She {is} here.]'], ['{was}, {were}', 'pasado', '[She {was} here.]'], ['{be}', 'futuro, modales, órdenes, infinitivo', '[She will {be} here.]'], ['{been}', 'detrás de [have] o [has]', '[She has {been} here.]'], ['{being}', 'algo pasajero, ahora mismo', "[You{'re} {being} funny.]"]] },
        { h: '¿Ser o estar?', p: ['El inglés no los distingue. El significado lo aclara lo que viene detrás.'],
          ex: [['He {is} boring.', 'Es aburrido.'], ['He {is} bored.', 'Está aburrido.'], ['The soup {is} cold.', 'La sopa está fría.'], ['Ice {is} cold.', 'El hielo es frío.']] },
      ],
    },
    {
      id: 'presente', title: 'Presente: am, is, are', k: 'am is are soy eres es somos son estoy presente pronombres sujeto', go: ['a1e1', 'a1e2', 'a1e3', 'a1e4'],
      blocks: [
        { cols: ['Sujeto', 'Verbo', 'Ejemplo', 'En español'],
          rows: [['[I]', '{am}', '[I {am} ready.]', 'Estoy listo.'], ['[he]', '{is}', '[He {is} Leo.]', 'Él es Leo.'], ['[she]', '{is}', '[She {is} a doctor.]', 'Ella es médica.'], ['[it]', '{is}', '[It {is} new.]', 'Es nuevo.'], ['[you]', '{are}', '[You {are} right.]', 'Tienes razón.'], ['[we]', '{are}', '[We {are} friends.]', 'Somos amigos.'], ['[they]', '{are}', '[They {are} here.]', 'Están aquí.']] },
        { h: 'Cuando el sujeto es un nombre', p: ['Cámbialo por el pronombre que le corresponde. Una persona o cosa: {is}. Más de una: {are}.'],
          cols: ['Sujeto', 'Es lo mismo que', 'Verbo'],
          rows: [['[my sister]', '[she]', '{is}'], ['[the train]', '[it]', '{is}'], ['[my sister and I]', '[we]', '{are}'], ['[the trains]', '[they]', '{are}']] },
        { h: 'Palabras que engañan', cols: ['Palabra', 'Verbo', 'Motivo'],
          rows: [['[people]', '{are}', 'es plural: «personas»'], ['[children], [men], [women]', '{are}', 'plurales sin -s'], ['[everybody], [everyone], [nobody]', '{is}', 'son singulares'], ['[news], [mathematics]', '{is}', 'acaban en -s, pero son singulares'], ['[jeans], [glasses], [scissors]', '{are}', 'siempre en plural']] },
        { h: 'El sujeto no se omite', bad: ['Is raining.', 'It {is} raining.'], bad2: ['My mother is tired. Is at home.', "My mother is tired. She{'s} at home."] },
      ],
    },
    {
      id: 'contracciones', title: 'Contracciones', k: "I'm you're he's she's it's apóstrofo contraer corta", go: ['a2e1', 'a2e3'],
      blocks: [
        { p: ['El apóstrofo ocupa el sitio de la letra que desaparece. Al hablar, lo normal es contraer.'],
          cols: ['Larga', 'Contraída', 'Negativa'],
          rows: [['[I {am}]', "[I{'m}]", "[I{'m} not]"], ['[you {are}]', "[you{'re}]", "[you {aren't}], [you{'re} not]"], ['[he {is}]', "[he{'s}]", "[he {isn't}], [he{'s} not]"], ['[we {are}]', "[we{'re}]", "[we {aren't}], [we{'re} not]"], ['[they {are}]', "[they{'re}]", "[they {aren't}], [they{'re} not]"], ['[I {was}]', 'no se contrae', "[I {wasn't}]"], ['[they {were}]', 'no se contrae', "[they {weren't}]"], ['[I will {be}]', "[I'll {be}]", "[I won't {be}]"]] },
        { h: 'Cuándo no se contrae', p: ['Al final de la frase, porque ahí el verbo se pronuncia con fuerza.', 'En textos formales, como un examen o una carta de trabajo.'], bad: ["Yes, she's.", 'Yes, she {is}.'] },
        { h: "La 's puede ser tres cosas", cols: ['Ejemplo', "Qué es la 's"], rows: [["[Ana{'s} tired.]", '[Ana {is} tired]'], ["[Ana's {been} ill.]", '[Ana has {been} ill]'], ["[Ana's house]", 'la casa *de* Ana (posesivo)']] },
      ],
    },
    {
      id: 'negativa', title: 'Negativa', k: "not isn't aren't negar no don't doesn't", go: ['a2e2', 'a2e3'],
      blocks: [
        { p: ['Se pone [not] justo detrás del verbo. {Be} no necesita [do] ni [does].'], ex: [['She {is} not here.', 'No está aquí.'], ["We {aren't} ready.", 'No estamos listos.'], ["I{'m} not sure.", 'No estoy seguro.']] },
        { h: 'Errores frecuentes', bad: ['She no is here.', "She {isn't} here."], bad2: ["I don't am tired.", "I{'m} not tired."] },
        { h: 'La excepción', p: ["Solo en las órdenes {be} se niega con [don't]."], ex: [["Don't {be} late!", '¡No llegues tarde!']] },
      ],
    },
    {
      id: 'preguntas', title: 'Preguntas y respuestas cortas', k: 'preguntar inversión are you is she yes I am no respuesta corta do does', go: ['a3e1', 'a3e2'],
      blocks: [
        { p: ['Se cambia el orden: el verbo pasa delante del sujeto.'], flip: ['She', '{is}', 'at home'], ex: [['{Are} they ready?', '¿Están listos?'], ['{Was} it expensive?', '¿Fue caro?']] },
        { h: 'Respuestas cortas', p: ['Se repiten el sujeto y el verbo. En la afirmativa, sin contraer.'],
          cols: ['Pregunta', 'Sí', 'No'],
          rows: [['[{Are} you tired?]', '[Yes, I {am}.]', "[No, I{'m} not.]"], ['[{Is} he here?]', '[Yes, he {is}.]', "[No, he {isn't}.]"], ['[{Were} they late?]', '[Yes, they {were}.]', "[No, they {weren't}.]"], ['[Will it {be} hot?]', '[Yes, it will.]', "[No, it won't.]"]] },
        { h: 'Preguntas negativas', p: ['Sirven para mostrar sorpresa o pedir confirmación.'], ex: [["{Aren't} you cold?", '¿No tienes frío?'], ["{Isn't} she beautiful?", '¿No es preciosa?']] },
        { h: '¿Verdad? ¿No?', p: ['Al final de una frase se añade una pregunta corta con el signo contrario.'], ex: [["You{'re} from Chile, {aren't} you?", 'Eres de Chile, ¿no?'], ["It {isn't} far, {is} it?", 'No está lejos, ¿verdad?']], tip: "Con [I {am}] se dice [{aren't} I?]: [I{'m} late, {aren't} I?]" },
      ],
    },
    {
      id: 'wh', title: 'What, who, where, how', k: 'qué quién dónde cuándo por qué cómo cuánto edad precio how old how much whose', go: ['a3e3', 'a3e4'],
      blocks: [
        { p: ['Palabra de pregunta, verbo, sujeto. Siempre en ese orden.'], gloss: [['¿Dónde', 'Where'], ['está', '{is}'], ['la salida?', 'the exit?']] },
        { cols: ['Pregunta', 'Significa', 'Ejemplo'],
          rows: [['[what]', 'qué, cuál', "[What{'s} your name?]"], ['[who]', 'quién', '[Who {are} they?]'], ['[where]', 'dónde', '[Where {were} you?]'], ['[when]', 'cuándo', '[When {is} the show?]'], ['[why]', 'por qué', '[Why {are} you here?]'], ['[how]', 'cómo', '[How {was} your day?]'], ['[whose]', 'de quién', '[Whose {is} this bag?]'], ['[which]', 'cuál (de estos)', '[Which {is} your car?]']] },
        { h: 'How + adjetivo', cols: ['Inglés', 'Español'], rows: [['[How old {is} she?]', '¿Cuántos años tiene?'], ['[How much {is} it?]', '¿Cuánto cuesta?'], ['[How tall {are} you?]', '¿Cuánto mides?'], ['[How far {is} the beach?]', '¿A qué distancia está la playa?'], ['[How long {was} the movie?]', '¿Cuánto duró la película?']] },
        { h: 'What is he like?', p: ['Cuidado: tres preguntas parecidas piden cosas distintas.'], cols: ['Pregunta', 'Pide'], rows: [['[How {is} he?]', 'cómo está: [He{\'s} fine.]'], ['[What {is} he like?]', 'cómo es: [He{\'s} very funny.]'], ['[What {is} he?]', 'qué es, a qué se dedica: [He{\'s} a pilot.]']] },
      ],
    },
    {
      id: 'espanol', title: 'Ser, estar, tener, hacer, haber', k: 'tener hambre frío sueño miedo razón edad años hace calor clima hora traducir', go: ['a4e3', 'a4e4'],
      blocks: [
        { p: ['Cinco verbos del español que en inglés se resuelven con uno solo.'],
          cols: ['En español', 'En inglés', 'Ejemplo'],
          rows: [['*ser* médico', '{be} + a, an', '[She {is} a doctor.]'], ['*estar* en casa', '{be} + lugar', '[I{\'m} at home.]'], ['*tener* hambre', '{be} + adjetivo', '[I{\'m} hungry.]'], ['*tener* 20 años', '{be} + número', '[I{\'m} 20.]'], ['*hacer* frío', '[it] + {be}', '[It{\'s} cold.]'], ['*haber*: hay', '[there] + {be}', '[There{\'s} a problem.]']] },
        { h: 'Todo lo que se «tiene» con be', cols: ['Tener…', 'To be…'],
          rows: [['hambre, sed', '[hungry], [thirsty]'], ['frío, calor', '[cold], [hot]'], ['sueño', '[sleepy]'], ['miedo', '[afraid], [scared]'], ['prisa', '[in a hurry]'], ['razón', '[right]'], ['suerte', '[lucky]'], ['cuidado', '[careful]'], ['éxito', '[successful]'], ['vergüenza', '[embarrassed], [ashamed]']],
          tip: '«Estoy embarazada» no es [embarrassed], que significa «con vergüenza», sino [pregnant].' },
        { h: 'No todo lo que se tiene va con be', p: ['Lo que posees y lo que te duele sí usan [have]: «tengo una hermana» es [I have a sister], y «me duele la cabeza», [I have a headache].'] },
      ],
    },
    {
      id: 'hay', title: 'There is, there are', k: 'hay había hubo habrá any some many much cuántos existe', go: ['a5e1', 'a5e2', 'a5e3', 'a5e4'],
      blocks: [
        { cols: ['Tiempo', 'Uno', 'Varios'],
          rows: [['Hay', '[there {is}]', '[there {are}]'], ['Había, hubo', '[there {was}]', '[there {were}]'], ['Habrá', '[there will {be}]', '[there will {be}]'], ['Va a haber', "[there{'s} going to {be}]", '[there {are} going to {be}]'], ['Ha habido', '[there has {been}]', '[there have {been}]']] },
        { h: 'A, some, any, no', cols: ['Frase', 'Uno', 'Varios o incontable'], rows: [['Afirmativa', '[There{\'s} a bank.]', '[There {are} some eggs.]'], ['Negativa', "[There {isn't} a bank.]", "[There {aren't} any eggs.]"], ['Pregunta', '[{Is} there a bank?]', '[{Are} there any eggs?]'], ['Con [no]', '[There{\'s} no bank.]', '[There {are} no eggs.]']] },
        { h: 'There is presenta, it is describe', ex: [["There{'s} a park near here. It{'s} beautiful.", 'Hay un parque cerca. Es precioso.']], bad: ['Is a park near here.', "There{'s} a park near here."] },
      ],
    },
    {
      id: 'pasado', title: 'Pasado: was, were', k: 'era fue estaba estuvo ayer nací born ago was were pasado', go: ['a6e1', 'a6e2', 'a6e3', 'a6e4'],
      blocks: [
        { cols: ['Sujeto', 'Afirma', 'Niega', 'Pregunta'],
          rows: [['[I, he, she, it]', '{was}', "{wasn't}", '[{Was} she…?]'], ['[you, we, they]', '{were}', "{weren't}", '[{Were} you…?]']],
          tip: 'Los que acaban en -s van juntos: {is}, {was}. Los que acaban en -re también: {are}, {were}.' },
        { h: 'Una forma para cuatro', p: ['«Era», «fue», «estaba» y «estuvo» se dicen igual. El contexto lo aclara.'], ex: [['She {was} my teacher.', 'Era mi profesora.'], ['It {was} a great party.', 'Fue una gran fiesta.'], ['We {were} at home.', 'Estábamos en casa.']] },
        { h: 'Nacer y «hace»', ex: [['I {was} born in 1998.', 'Nací en 1998.'], ['He {was} here two hours ago.', 'Estuvo aquí hace dos horas.']], bad: ['I born in 1998.', 'I {was} born in 1998.'] },
        { h: 'If I were you', p: ['En situaciones imaginarias se usa {were} con todas las personas.'], ex: [['If I {were} rich…', 'Si yo fuera rico…'], ["If I {were} you, I'd {be} careful.", 'Yo en tu lugar tendría cuidado.']], tip: 'En el habla informal oirás también [if I {was}].' },
      ],
    },
    {
      id: 'futuro', title: 'Futuro: will be, going to be', k: 'será estará mañana will going to be futuro won\'t planes', go: ['a7e1', 'a7e2', 'a7e3', 'a7e4'],
      blocks: [
        { cols: ['', 'Will', 'Going to'],
          rows: [['Afirma', '[It will {be} hot.]', "[It{'s} going to {be} hot.]"], ['Niega', "[It won't {be} hot.]", "[It {isn't} going to {be} hot.]"], ['Pregunta', '[Will it {be} hot?]', '[{Is} it going to {be} hot?]']] },
        { h: 'Cuál elegir', p: ['[Will]: predicciones, promesas y decisiones del momento.', '[Going to]: planes ya decididos y cosas que ya se ven venir.'], ex: [["I'll {be} there in five minutes.", 'Estaré ahí en cinco minutos.'], ["Look at the clouds. It{'s} going to {be} a storm.", 'Mira las nubes. Va a haber tormenta.']] },
        { h: 'Después de will, siempre be', bad: ['She will is famous.', 'She will {be} famous.'] },
      ],
    },
    {
      id: 'continuo', title: 'Be + -ing', k: 'gerundio estoy haciendo ando iendo continuo presente progresivo ing', go: ['a8e1'],
      blocks: [
        { p: ['{Be} se junta con otro verbo en [-ing] para contar lo que está pasando.'], gloss: [['Estoy', 'I{\'m}'], ['leyendo', 'reading']],
          cols: ['Tiempo', 'Ejemplo', 'En español'], rows: [['Ahora', '[She {is} working.]', 'Está trabajando.'], ['Antes', '[She {was} working.]', 'Estaba trabajando.'], ['Después', '[She will {be} working.]', 'Estará trabajando.']] },
        { h: 'También para planes cercanos', ex: [['I{\'m} seeing Ana tomorrow.', 'Mañana veo a Ana.']] },
        { h: 'Verbos que no suelen llevar -ing', p: ['[Know], [want], [need], [like], [understand] van en presente normal.'], bad: ['I am wanting a coffee.', 'I want a coffee.'] },
        { h: 'You are being…', p: ['{Being} describe un comportamiento pasajero.'], ex: [["He{'s} {being} very kind today.", 'Está siendo muy amable hoy.']] },
      ],
    },
    {
      id: 'have-been', title: 'Have been', k: 'he estado he sido llevo desde for since been perfecto', go: ['a8e4'],
      blocks: [
        { cols: ['Sujeto', 'Afirma', 'Contraída', 'Pregunta'], rows: [['[I, you, we, they]', '[have {been}]', "[I've {been}]", '[Have you {been}…?]'], ['[he, she, it]', '[has {been}]', "[she's {been}]", '[Has she {been}…?]']] },
        { h: 'Lo que empezó antes y sigue', p: ['En español usamos el presente («llevo», «estoy desde»). El inglés no puede.'], bad: ['I am here since Monday.', 'I have {been} here since Monday.'],
          cols: ['Palabra', 'Va con'], rows: [['[for]', 'una duración: [for ten years]'], ['[since]', 'un inicio: [since 2015]']] },
        { h: 'Been to', p: ['Para viajes hechos: fuiste y volviste.'], ex: [['Have you {been} to Rome?', '¿Has estado en Roma?'], ["She's {been} to Japan twice.", 'Ha estado en Japón dos veces.']] },
      ],
    },
    {
      id: 'modales', title: 'Can be, must be, be!', k: 'puede ser debe ser debería sería imperativo órdenes to be infinitivo quiero ser', go: ['a8e2', 'a8e3'],
      blocks: [
        { p: ['Detrás de un verbo modal, {be} no cambia y no lleva [to].'], cols: ['Modal', 'Idea', 'Ejemplo'],
          rows: [['[can]', 'posibilidad', '[It can {be} dangerous.]'], ["[can't]", 'imposibilidad', "[It can't {be} true!]"], ['[must]', 'deducción o deber', '[You must {be} Ana.]'], ['[should]', 'consejo', '[You should {be} careful.]'], ['[may], [might]', 'quizá', '[She might {be} at home.]'], ['[would]', 'sería', '[That would {be} great.]'], ['[have to]', 'obligación', '[I have to {be} there at six.]']] },
        { h: 'To be', p: ['Detrás de [want], [need], [hope], [would like] y muchos adjetivos.'], ex: [['I want to {be} free.', 'Quiero ser libre.'], ["It{'s} nice to {be} here.", 'Es agradable estar aquí.']] },
        { h: 'Órdenes', ex: [['{Be} careful!', '¡Ten cuidado!'], ["Don't {be} silly.", 'No seas tonto.'], ["Let's {be} friends.", 'Seamos amigos.']] },
      ],
    },
    {
      id: 'parecidas', title: 'Palabras que se confunden', k: "its it's your you're their they're there where were bored boring homófonos", go: ['a2e4', 'a4e2'],
      blocks: [
        { h: 'Suenan igual', p: ['Si puedes decirlo entero con {is} o {are}, lleva apóstrofo.'], cols: ['Con verbo', 'Sin verbo'], rows: [["[it{'s}] = [it {is}]", '[its] = su (de una cosa)'], ["[you{'re}] = [you {are}]", '[your] = tu, su'], ["[they{'re}] = [they {are}]", '[their] = su (de ellos), [there] = allí'], ["[who{'s}] = [who {is}]", '[whose] = de quién'], ["[we{'re}] = [we {are}]", '[were] = pasado, [where] = dónde']] },
        { h: '-ed o -ing', p: ['[-ed] es cómo te sientes. [-ing] es cómo es algo.'], ex: [["I{'m} bored. The movie {is} boring.", 'Estoy aburrido. La película es aburrida.'], ["I{'m} interested. It{'s} interesting.", 'Estoy interesado. Es interesante.']] },
        { h: 'Good o well', ex: [["I{'m} good. / I{'m} well.", 'Estoy bien.'], ["It{'s} good.", 'Está bien. Es bueno.']], tip: '[I{\'m} good] es más coloquial. [Well] se refiere sobre todo a la salud.' },
      ],
    },
    {
      id: 'errores', title: 'Los doce errores típicos', k: 'errores fallos equivocaciones hispanohablantes traducir mal', go: [],
      blocks: [
        { p: ['Los que más se repiten al traducir del español. Todos se practican en «La caza del error».'],
          cols: ['Así no', 'Así sí', 'Por qué'],
          rows: [
            ['~Is late.~', "[It{'s} late.]", 'El sujeto es obligatorio.'], ['~I have 20 years.~', "[I{'m} 20.]", 'La edad va con {be}.'], ['~I have hungry.~', "[I{'m} hungry.]", 'El hambre también.'],
            ['~She no is here.~', "[She {isn't} here.]", 'Se niega con [not], detrás.'], ['~Do you are ready?~', '[{Are} you ready?]', '{Be} no usa [do].'], ['~Where you are?~', '[Where {are} you?]', 'El verbo se adelanta.'],
            ["~Yes, I'm.~", '[Yes, I {am}.]', 'Al final no se contrae.'], ['~I am engineer.~', "[I{'m} an engineer.]", 'Falta el artículo.'], ['~People is nice.~', '[People {are} nice.]', '[People] es plural.'],
            ['~They are talls.~', '[They {are} tall.]', 'El adjetivo no tiene plural.'], ['~Have a problem.~', '[There{\'s} a problem.]', '«Hay» es [there {is}].'], ['~I am here since May.~', "[I've {been} here since May.]", 'Empezó antes y sigue.'],
          ] },
      ],
    },
    {
      id: 'pronunciacion', title: 'Cómo suena', k: 'pronunciación sonido débil fuerte schwa acento escuchar hablar fonética', go: [],
      blocks: [
        { p: ['En una frase normal, {be} casi no se oye: se dice rápido y sin fuerza. Por eso cuesta tanto entenderlo.'],
          cols: ['Forma', 'Sin fuerza', 'Con fuerza', 'Truco'],
          rows: [['{am}', '/əm/, /m/', '/æm/', '[I{\'m}] suena «áim»'], ['{is}', '/ɪz/, /z/, /s/', '/ɪz/', '[it{\'s}] suena «its»'], ['{are}', '/ər/', '/ɑːr/', '[you{\'re}] suena «yor»'], ['{was}', '/wəz/', '/wʌz/', 'casi «ues», muy corto'], ['{were}', '/wər/', '/wɜːr/', 'casi «uer», muy corto'], ['{been}', '/bɪn/', '/biːn/', 'corto en Estados Unidos']] },
        { h: 'Cuándo lleva fuerza', p: ['Al final de la frase, en las respuestas cortas y cuando insistes en algo.'], ex: [['Yes, I {am}.', 'Sí.'], ['You {are} late!', '¡Sí que llegas tarde!']] },
        { h: "Isn't, aren't, wasn't, weren't", p: ['La [t] final apenas se oye. Lo que marca la negación es que el verbo se pronuncia entero y con fuerza.'], ex: [["She {isn't} here.", 'No está aquí.'], ["They {weren't} ready.", 'No estaban listos.']] },
      ],
    },
  ];
})();
