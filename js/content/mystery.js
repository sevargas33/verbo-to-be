/* Bis · Misterio: ¿Quién se llevó la calavera?
   Para interrogar hay que construir bien cada pregunta en inglés.
   build: 'tiles' ordenar piezas · 'pick' elegir el verbo · 'type' escribirla entera */
(function () {
  'use strict';
  const Bis = window.Bis;

  Bis.mystery = {
    id: 'calavera',
    title: '¿Quién se llevó la calavera?',
    en: 'The missing skull',
    blurb: 'Falta una hora para estrenar *Hamlet* y la calavera ha desaparecido. Interroga a la compañía en inglés y encuéntrala.',
    intro: [
      { who: 'nora', en: 'The skull was in the dressing room at seven. It was on the table. Now it is eight and it is not there!', es: 'La calavera estaba en el camerino a las siete. Estaba en la mesa. Ahora son las ocho y no está.' },
      { who: 'nora', en: 'There were only four people in the theater. Please be quick. The show is at nine!', es: 'Solo había cuatro personas en el teatro. Por favor, date prisa. ¡La función es a las nueve!' },
    ],
    cast: {
      nora: { name: 'Nora', role: 'Directora', fig: 'you' },
      marta: { name: 'Marta', role: 'La reina', fig: 'she' },
      omar: { name: 'Omar', role: 'El rey', fig: 'he' },
      leo: { name: 'Leo', role: 'Hamlet', fig: 'I' },
      cat: { name: 'Yorick', role: 'La gata del teatro', fig: 'it' },
    },
    order: ['nora', 'marta', 'omar', 'leo'],

    questions: [
      /* Nora */
      { id: 'n1', to: 'nora', build: 'tiles', es: '¿Dónde estaba la calavera a las siete?', q: 'Where {was} the skull at seven?', x: ['were', 'did'],
        en: 'It was on the table, next to the mirror. I am sure!', tr: 'Estaba en la mesa, junto al espejo. ¡Estoy segura!', clue: 'A las siete, la calavera estaba en la mesa del camerino.' },
      { id: 'n2', to: 'nora', build: 'pick', es: '¿Estaba abierta la puerta?', q: '{Was} the door open?', o: ['Was', 'Were', 'Did'],
        en: 'Yes, it was. The door was open and there was nobody inside.', tr: 'Sí. La puerta estaba abierta y no había nadie dentro.', clue: 'La puerta del camerino estaba abierta.' },
      { id: 'n3', to: 'nora', build: 'type', es: '¿Dónde estabas a las siete y media?', hint: 'siete y media = half past seven', q: 'Where {were} you at half past seven?', a: ['Where were you at half past seven?', 'Where were you at seven thirty?', 'Where were you at 7:30?'],
        en: 'I was in my office. I was on the phone with a journalist.', tr: 'Estaba en mi oficina. Estaba al teléfono con un periodista.', clue: 'A las siete y media, Nora estaba en su oficina, al teléfono.' },
      /* Marta */
      { id: 'm1', to: 'marta', build: 'pick', es: '¿Dónde estabas a las siete y media?', q: 'Where {were} you at half past seven?', o: ['were', 'was', 'did'],
        en: 'I was in the café. I was very hungry.', tr: 'Estaba en la cafetería. Tenía mucha hambre.', clue: 'A las siete y media, Marta estaba en la cafetería.' },
      { id: 'm2', to: 'marta', build: 'type', es: '¿Estabas sola?', hint: 'sola = alone', q: '{Were} you alone?', a: ['Were you alone?'],
        en: "No, I wasn't. Omar was with me. We were there from seven to eight.", tr: 'No. Omar estaba conmigo. Estuvimos allí de siete a ocho.', clue: 'Marta y Omar estuvieron juntos en la cafetería, de siete a ocho.' },
      { id: 'm3', to: 'marta', build: 'tiles', es: '¿Estaba Leo con ustedes?', q: '{Was} Leo with you?', x: ['Were', 'is'],
        en: "Leo? No, he wasn't. There were only two chairs at our table.", tr: '¿Leo? No. En nuestra mesa solo había dos sillas.', clue: 'Leo no estaba en la cafetería con Marta y Omar.', key: true },
      /* Omar */
      { id: 'o1', to: 'omar', build: 'tiles', es: '¿Estabas con Marta?', q: '{Were} you with Marta?', x: ['Was', 'Did'],
        en: 'Yes, I was. We were in the café. The soup was cold!', tr: 'Sí. Estábamos en la cafetería. ¡La sopa estaba fría!', clue: 'Omar lo confirma: estaba con Marta en la cafetería.' },
      { id: 'o2', to: 'omar', build: 'pick', es: '¿Había alguien en el escenario?', q: '{Was there} anybody on the stage?', o: ['Was there', 'There was', 'Were there'],
        en: 'Yes, there was. It was dark, but there was one person there. And the cat!', tr: 'Sí. Estaba oscuro, pero había una persona. ¡Y la gata!', clue: 'A esa hora había una persona en el escenario. Y la gata.' },
      { id: 'o3', to: 'omar', build: 'type', es: '¿Dónde está la gata ahora?', hint: 'gata = cat, ahora = now', q: 'Where {is} the cat now?', a: ['Where is the cat now?', 'Where is the cat?'],
        en: "She's in her box, behind the curtain. She's been there since eight.", tr: 'Está en su caja, detrás del telón. Lleva allí desde las ocho.', clue: 'La gata está en su caja, detrás del telón, desde las ocho.' },
      /* Leo */
      { id: 'l1', to: 'leo', build: 'type', es: '¿Dónde estabas a las siete y media?', hint: 'siete y media = half past seven', q: 'Where {were} you at half past seven?', a: ['Where were you at half past seven?', 'Where were you at seven thirty?', 'Where were you at 7:30?'],
        en: 'Me? I was… I was in the café. With Marta and Omar.', tr: '¿Yo? Estaba… estaba en la cafetería. Con Marta y Omar.', clue: 'Leo dice que estaba en la cafetería con Marta y Omar.', key: true },
      { id: 'l2', to: 'leo', build: 'tiles', es: '¿Por qué estás nervioso?', q: 'Why {are} you nervous?', x: ['is', 'do'],
        en: "I'm not nervous! OK, I am. It's my first Hamlet.", tr: '¡No estoy nervioso! Bueno, sí. Es mi primer Hamlet.', clue: 'Leo está muy nervioso: es su primer Hamlet.' },
      { id: 'l3', to: 'leo', build: 'pick', es: '¿Estaban encendidas las luces del escenario?', q: '{Were} the stage lights on?', o: ['Were', 'Was', 'Are'],
        en: "No, they weren't. It was very dark… I mean, I wasn't there!", tr: 'No. Estaba muy oscuro… O sea, ¡yo no estaba allí!', clue: 'Leo sabe que el escenario estaba a oscuras.' },
    ],
    pair: ['m3', 'l1'],

    pairWrong: 'Esas dos cosas pueden ser verdad a la vez. Busca dos que se contradigan.',
    confront: {
      ask: 'Díselo a la cara: «No estabas en la cafetería».',
      a: ["You weren't in the café.", 'You were not in the café.', "You weren't in the café with Marta and Omar."],
      en: "OK, OK! I wasn't in the café. I was on the stage, alone with the skull. I was nervous, and it was my only audience. At a quarter to eight it was on the red chair. And then… it wasn't there!",
      es: '¡Vale, vale! No estaba en la cafetería. Estaba en el escenario, a solas con la calavera. Tenía nervios, y ella era mi único público. A las ocho menos cuarto estaba en la silla roja. Y de repente… ¡ya no estaba!',
    },
    find: {
      ask: 'Leo la sacó del camerino, pero alguien más se la llevó del escenario. Repasa tus notas. ¿Dónde está ahora?',
      o: [
        ['It is on the red chair.', false, 'Leo la dejó ahí a las ocho menos cuarto, pero después ya no estaba.'],
        ["It is in the cat's box, behind the curtain.", true],
        ["It is in Nora's office.", false, 'Nora estuvo en su oficina al teléfono. En el escenario había alguien más.'],
      ],
    },
    outro: {
      en: 'There it is! The skull was in the box, under the cat. She was cold, and it was a perfect pillow.',
      es: '¡Ahí está! La calavera estaba en la caja, debajo de la gata. Tenía frío, y era una almohada perfecta.',
      last: 'Thank you, detective. The show will be on time!',
      last_es: 'Gracias, detective. ¡La función empezará a su hora!',
    },
  };
})();
