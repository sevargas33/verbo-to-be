/* Bis · El curso, actos 1 a 4
   Marcado: {is} forma del verbo o hueco · [text] inglés · ~x~ incorrecto · *x* énfasis
   Tipos de ejercicio:
     P elegir   G escribir el hueco   O ordenar   T traducir   F corregir   H dictado
     U transformar   R responder   M emparejar   S clasificar */
(function () {
  'use strict';
  const Bis = window.Bis;

  const list = (o) => (Array.isArray(o) ? o : o.split('|'));
  const D = (Bis.dsl = {
    P: (s, es, o, k, x) => ({ t: 'pick', s, es, o: list(o), k, ...x }),
    G: (s, es, k, x) => ({ t: 'gap', s, es, k, ...x }),
    O: (s, es, k, x) => ({ t: 'order', s, es, k, ...x }),
    T: (es, a, k, x) => ({ t: 'say', es, a: [].concat(a), k, ...x }),
    F: (bad, a, es, k, x) => ({ t: 'fix', bad, a: [].concat(a), es, k, ...x }),
    H: (s, es, k, x) => ({ t: 'hear', s, es, k, ...x }),
    U: (from, ask, a, es, k, x) => ({ t: 'turn', from, ask, a: [].concat(a), es, k, ...x }),
    R: (q, o, es, k, x) => ({ t: 'reply', q, o: list(o), es, k, ...x }),
    M: (pairs, k, x) => ({ t: 'match', pairs, k, ...x }),
    S: (bins, words, k, x) => ({ t: 'sort', bins, words, k, ...x }),
  });
  const { P, G, O, T, F, H, U, R, M, S } = D;

  Bis.SKILLS = {
    am: { name: 'I am', act: 1 }, is: { name: 'he, she, it is', act: 1 }, are: { name: 'you, we, they are', act: 1 }, subj: { name: 'El sujeto', act: 1 },
    short: { name: 'Contracciones', act: 2 }, neg: { name: 'Negar', act: 2 }, homo: { name: "it's o its", act: 2 },
    ask: { name: 'Preguntar', act: 3 }, yesno: { name: 'Responder', act: 3 }, wh: { name: 'what, who, where', act: 3 },
    job: { name: 'Quién eres', act: 4 }, place: { name: 'Cómo y dónde', act: 4 }, have: { name: 'Tener', act: 4 }, it: { name: 'Clima y hora', act: 4 },
    there: { name: 'Hay', act: 5 }, thereq: { name: '¿Hay? No hay', act: 5 },
    was: { name: 'was, were', act: 6 }, wasnt: { name: 'No era, ¿era?', act: 6 },
    will: { name: 'will be', act: 7 }, going: { name: 'going to be', act: 7 },
    ing: { name: 'be + -ing', act: 8 }, modal: { name: 'can be, be!', act: 8 }, been: { name: 'have been', act: 8 },
  };

  const acts = [];

  /* ═════════════ ACTO 1 ═════════════ */
  acts.push({
    n: 1, title: 'Tres trajes', en: 'am, is, are', art: 'trajes',
    blurb: 'Un solo verbo para *ser* y *estar*. En presente tiene tres formas, y el sujeto decide cuál se pone.',
    scenes: [
      {
        title: 'Yo soy, yo estoy', en: 'I am', goal: 'Hablar de ti: quién eres, cómo estás y dónde.',
        learn: [
          {
            h: 'Un verbo que vale por dos', fig: 'I', v: 'am',
            p: ['[To be] significa *ser* y también *estar*. El inglés no los distingue: lo aclara el resto de la frase.', 'Cuando hablas de ti, el verbo siempre es {am}.'],
            ex: [['I {am} Leo.', 'Soy Leo.'], ['I {am} at home.', 'Estoy en casa.'], ['I {am} happy.', 'Estoy feliz. Soy feliz.']],
          },
          {
            h: 'El sujeto nunca falta', fig: 'I', v: 'am',
            p: ['En español basta con «soy». En inglés hay que decir también quién: [I].'],
            gloss: [['(yo)', 'I'], ['soy', '{am}'], ['actor', 'an actor']],
            bad: ['Am an actor.', 'I {am} an actor.'],
            tip: '[I] se escribe siempre con mayúscula, aunque vaya en mitad de la frase.',
          },
        ],
        items: [
          P('I {am} a student.', 'Soy estudiante.', 'am|is|are', 'am'),
          P('I {am} tired.', 'Estoy cansado.', 'am|is|are', 'am', { why: 'Ser o estar, da igual: con [I] siempre es {am}.' }),
          P('Hello! {I} am Leo.', '¡Hola! Soy Leo.', 'I|Me|My', 'subj', { why: 'El sujeto es [I]. [Me] es «a mí» y [my] es «mi».' }),
          O('I am from Mexico.', 'Soy de México.', 'am'),
          G('I {am} at home.', 'Estoy en casa.', 'am'),
          F('Am very happy.', 'I am very happy.', 'Estoy muy feliz.', 'subj'),
          G('My name is Ana and I {am} a nurse.', 'Me llamo Ana y soy enfermera.', 'am'),
          H('I am a teacher.', 'Soy profesora.', 'am'),
          F('I are a doctor.', 'I am a doctor.', 'Soy médico.', 'am'),
          T('Estoy en el trabajo.', 'I am at work.', 'am'),
          T('Soy de España.', 'I am from Spain.', 'am'),
        ],
      },
      {
        title: 'Él, ella, eso', en: 'he is, she is, it is', goal: 'Hablar de una persona, un animal o una cosa.',
        learn: [
          {
            h: 'Uno solo: {is}', fig: 'she', v: 'is',
            p: ['Para hablar de una sola persona o cosa, el verbo es {is}.'],
            ex: [['He {is} the king.', 'Él es el rey.'], ['She {is} at school.', 'Ella está en la escuela.'], ['It {is} a cat.', 'Es un gato.']],
          },
          {
            h: 'It, el sujeto que el español esconde', fig: 'it', v: 'is',
            p: ['[It] sirve para cosas, animales, lugares e ideas. En español casi nunca se dice. En inglés es obligatorio.'],
            gloss: [['—', 'It'], ['es', '{is}'], ['un libro', 'a book']],
            bad: ['Is a book.', 'It {is} a book.'],
          },
        ],
        items: [
          P('She {is} my sister.', 'Ella es mi hermana.', 'am|is|are', 'is'),
          P('He {is} in the car.', 'Él está en el coche.', 'am|is|are', 'is'),
          P('{It} is a big city.', 'Es una ciudad grande.', 'It|He|They', 'subj', { why: 'Una ciudad es una cosa: [it].' }),
          M([['He is tall', 'Él es alto'], ['She is tall', 'Ella es alta'], ['It is new', 'Es nuevo'], ['I am new', 'Soy nuevo']], 'is'),
          F('Is my book.', 'It is my book.', 'Es mi libro.', 'subj'),
          O('He is a good actor.', 'Es un buen actor.', 'is', { why: 'El adjetivo va delante del nombre: [a good actor].' }),
          P('Marta {is} the queen.', 'Marta es la reina.', 'am|is|are', 'is', { why: '[Marta] = [she].' }),
          G('The coffee is good, but it {is} very hot.', 'El café está bueno, pero está muy caliente.', 'is'),
          H('It is a small theater.', 'Es un teatro pequeño.', 'is'),
          F('She are happy.', 'She is happy.', 'Ella está feliz.', 'is'),
          T('Ella está en casa.', 'She is at home.', 'is'),
          T('Es un gato.', 'It is a cat.', 'is'),
        ],
      },
      {
        title: 'Tú, nosotros, ellos', en: 'you are, we are, they are', goal: 'Hablar con otra persona y hablar de grupos.',
        learn: [
          {
            h: 'Los grupos llevan {are}', fig: 'we', v: 'are',
            p: ['{are} acompaña a [we] (nosotros) y a [they] (ellos, ellas).', 'Y también a [you], aunque sea una sola persona.'],
            ex: [['We {are} friends.', 'Somos amigos.'], ['They {are} in Madrid.', 'Están en Madrid.'], ['You {are} very kind.', 'Eres muy amable.']],
          },
          {
            h: 'You vale para todos', fig: 'you', v: 'are',
            p: ['[You] es tú, usted y ustedes. El verbo no cambia nunca.'],
            ex: [['You {are} my best friend.', 'Eres mi mejor amigo.'], ['You {are} all invited.', 'Están todos invitados.']],
          },
          {
            h: 'They también son las cosas', fig: 'they', v: 'are',
            p: ['[They] no distingue entre ellos y ellas, y sirve además para cosas en plural.'],
            ex: [['Where are the keys? They {are} on the table.', '¿Dónde están las llaves? Están en la mesa.']],
          },
        ],
        items: [
          P('We {are} in the same class.', 'Estamos en la misma clase.', 'am|is|are', 'are'),
          P('You {are} very funny.', 'Eres muy gracioso.', 'am|is|are', 'are'),
          P('They {are} my parents.', 'Son mis padres.', 'am|is|are', 'are'),
          S(['am', 'is', 'are'], [['we', 'are'], ['she', 'is'], ['you', 'are'], ['I', 'am'], ['it', 'is'], ['they', 'are'], ['he', 'is']], 'are'),
          P('Look at the shoes! {They} are beautiful.', '¡Mira los zapatos! Son preciosos.', 'They|It|We', 'subj', { why: 'Cosas en plural: [they].' }),
          O('We are at the airport.', 'Estamos en el aeropuerto.', 'are'),
          F('They is late.', 'They are late.', 'Llegan tarde.', 'are'),
          G('Nora and I are actors. We {are} very busy.', 'Nora y yo somos actores. Estamos muy ocupados.', 'are'),
          H('They are on the stage.', 'Están en el escenario.', 'are'),
          F('You is my friend.', 'You are my friend.', 'Eres mi amigo.', 'are'),
          T('Somos de Colombia.', 'We are from Colombia.', 'are'),
          T('Eres muy amable.', ['You are very kind.', 'You are very nice.'], 'are'),
        ],
      },
      {
        title: '¿Quién es quién?', en: 'my brother is, my parents are', goal: 'Elegir el verbo cuando el sujeto no es un pronombre.',
        learn: [
          {
            h: 'Busca el pronombre escondido', fig: 'they', v: 'are',
            p: ['Si el sujeto es un nombre, cámbialo en tu cabeza por un pronombre. El verbo sale solo.'],
            cols: ['Sujeto', 'Es lo mismo que', 'Verbo'],
            rows: [['[my brother]', '[he]', '{is}'], ['[the house]', '[it]', '{is}'], ['[Ana and Leo]', '[they]', '{are}'], ['[Ana and I]', '[we]', '{are}']],
          },
          {
            h: 'Tres trampas', fig: 'it', v: 'is',
            p: ['El inglés no siempre cuenta igual que el español.'],
            cols: ['En inglés', 'Por qué'],
            rows: [['[People {are} kind.]', '[People] es plural, como «personas».'], ['[Everybody {is} here.]', '«Todo el mundo» es singular.'], ['[The news {is} good.]', '[News] acaba en -s, pero es singular.']],
          },
          {
            h: 'El adjetivo no cambia', fig: 'we', v: 'are',
            p: ['En inglés el adjetivo no tiene plural ni femenino.'],
            bad: ['They are talls.', 'They {are} tall.'],
          },
        ],
        items: [
          P('My brother {is} in London.', 'Mi hermano está en Londres.', 'am|is|are', 'is', { why: '[My brother] = [he].' }),
          P('Ana and Leo {are} married.', 'Ana y Leo están casados.', 'am|is|are', 'are', { why: 'Dos personas = [they].' }),
          P('My friends and I {are} here.', 'Mis amigos y yo estamos aquí.', 'am|is|are', 'are', { why: 'Otros y yo = [we]. No te dejes engañar por la [I] final.' }),
          S(['is', 'are'], [['my mother', 'is'], ['the children', 'are'], ['the door', 'is'], ['Tom and Nora', 'are'], ['the actors', 'are'], ['the cat', 'is'], ['people', 'are'], ['everybody', 'is']], 'are'),
          P('People {are} very friendly here.', 'La gente es muy simpática aquí.', 'am|is|are', 'are', { why: '[People] es plural en inglés, como «personas».' }),
          F('My sisters are talls.', 'My sisters are tall.', 'Mis hermanas son altas.', 'are'),
          G('Everybody {is} ready.', 'Todo el mundo está listo.', 'is'),
          O('The children are in the garden.', 'Los niños están en el jardín.', 'are'),
          F('The people is happy.', 'The people are happy.', 'La gente está feliz.', 'are'),
          G('The news {is} good.', 'Las noticias son buenas.', 'is', { why: '[News] parece plural, pero es singular.' }),
          T('Mis padres están en casa.', 'My parents are at home.', 'are'),
          T('Los actores son muy jóvenes.', 'The actors are very young.', 'are'),
        ],
      },
    ],
  });

  /* ═════════════ ACTO 2 ═════════════ */
  acts.push({
    n: 2, title: 'Cortar y negar', en: "I'm, isn't, aren't", art: 'tijeras',
    blurb: 'Las contracciones hacen que suenes natural. Y para decir que no, basta con una palabra: [not].',
    scenes: [
      {
        title: 'El apóstrofo', en: "I'm, you're, she's", goal: 'Unir el sujeto y el verbo como al hablar.',
        learn: [
          {
            h: 'Así se habla de verdad', fig: 'I', v: 'am',
            p: ['Al hablar, el inglés junta el sujeto y el verbo. El apóstrofo ocupa el sitio de la letra que desaparece.'],
            cols: ['Larga', 'Contraída'],
            rows: [['[I {am}]', "[I{'m}]"], ['[he {is}]', "[he{'s}]"], ['[she {is}]', "[she{'s}]"], ['[it {is}]', "[it{'s}]"], ['[you {are}]', "[you{'re}]"], ['[we {are}]', "[we{'re}]"], ['[they {are}]', "[they{'re}]"]],
          },
          {
            h: 'También con nombres', fig: 'she', v: 'is',
            p: ['{is} se une a casi cualquier sujeto. {am} y {are}, al escribir, solo a los pronombres.'],
            ex: [["Ana{'s} here.", 'Ana está aquí.'], ["The door{'s} open.", 'La puerta está abierta.']],
          },
        ],
        items: [
          M([['I am', "I'm"], ['you are', "you're"], ['she is', "she's"], ['we are', "we're"], ['they are', "they're"], ['it is', "it's"]], 'short'),
          P("{I'm} from Peru.", 'Soy de Perú.', "I'm|Im|I'am", 'short', { why: 'El apóstrofo ocupa el sitio de la [a] que desaparece.' }),
          P("{They're} at the door.", 'Están en la puerta.', "They're|Theyr'e|They'are", 'short', { why: 'Desaparece la [a] de {are}, y ahí va el apóstrofo.' }),
          U('She is my teacher.', 'contrae', "She's my teacher.", 'Ella es mi profesora.', 'short', { form: 'short' }),
          P("Ana{'s} here.", 'Ana está aquí.', "'s|'re|'m", 'short'),
          U('We are late.', 'contrae', "We're late.", 'Llegamos tarde.', 'short', { form: 'short' }),
          U("It's a good idea.", 'larga', 'It is a good idea.', 'Es una buena idea.', 'short', { form: 'long' }),
          H("You're right.", 'Tienes razón.', 'short'),
          F('Shes a doctor.', "She's a doctor.", 'Ella es médica.', 'short', { form: 'short' }),
          T('Estoy listo.', "I'm ready.", 'short', { form: 'short', ask: 'Traduce con la contracción' }),
          H("They're my friends.", 'Son mis amigos.', 'short'),
        ],
      },
      {
        title: 'Decir que no', en: 'am not, is not, are not', goal: 'Negar cualquier frase con [not].',
        learn: [
          {
            h: 'Not va detrás del verbo', fig: 'he', v: 'is',
            p: ['En español «no» va delante. En inglés [not] va justo detrás del verbo, y no necesita ayuda de nadie.'],
            ex: [['She {is} not here.', 'Ella no está aquí.'], ['We {are} not ready.', 'No estamos listos.'], ['I {am} not a doctor.', 'No soy médico.']],
          },
          {
            h: 'Dos errores muy nuestros', fig: 'she', v: 'is',
            p: ['No traduzcas «no» palabra por palabra, y olvida [do] y [does]: {be} se niega solo.'],
            bad: ['She no is here.', 'She {is} not here.'],
            bad2: ["She doesn't be here.", 'She {is} not here.'],
          },
        ],
        items: [
          P('I am {not} from here.', 'No soy de aquí.', "not|no|don't", 'neg'),
          O('He is not my boss.', 'Él no es mi jefe.', 'neg', { x: ['no', "doesn't"] }),
          P('They {are not} at school.', 'No están en la escuela.', "are not|no are|don't are", 'neg'),
          F('I no am tired.', 'I am not tired.', 'No estoy cansado.', 'neg'),
          U('The theater is open.', 'niega', 'The theater is not open.', 'El teatro no está abierto.', 'neg'),
          F("We don't are ready.", 'We are not ready.', 'No estamos listos.', 'neg'),
          G('It is {not} a problem.', 'No es un problema.', 'neg'),
          O('My keys are not on the table.', 'Mis llaves no están en la mesa.', 'neg'),
          U('You are alone.', 'niega', 'You are not alone.', 'No estás solo.', 'neg'),
          H('This is not my coat.', 'Este no es mi abrigo.', 'neg'),
          T('No soy médico.', 'I am not a doctor.', 'neg'),
          T('Ella no está en la oficina.', ['She is not in the office.', 'She is not at the office.'], 'neg'),
        ],
      },
      {
        title: "Isn't y aren't", en: "she isn't, we aren't", goal: 'Contraer también las negativas.',
        learn: [
          {
            h: 'Dos maneras de contraer', fig: 'we', v: 'are',
            p: ['Puedes unir el verbo con [not] o con el sujeto. Las dos son correctas y significan lo mismo.'],
            cols: ['Larga', 'Verbo + not', 'Sujeto + verbo'],
            rows: [['[she {is} not]', "[she {isn't}]", "[she{'s} not]"], ['[we {are} not]', "[we {aren't}]", "[we{'re} not]"], ['[I {am} not]', '—', "[I{'m} not]"]],
          },
          {
            h: 'Con I solo hay una opción', fig: 'I', v: 'am',
            p: ['{am} no se une a [not] en el inglés estándar.'],
            bad: ["I amn't sure.", "I{'m} not sure."],
          },
        ],
        items: [
          P("She {isn't} at home.", 'Ella no está en casa.', "isn't|aren't|amn't", 'neg'),
          P("We {aren't} tired.", 'No estamos cansados.', "isn't|aren't|amn't", 'neg'),
          P("I{'m not} sure.", 'No estoy seguro.', "'m not| amn't| aren't", 'neg'),
          M([['She is not here', "She isn't here"], ['We are not here', "We aren't here"], ['I am not here', "I'm not here"], ['It is not here', "It isn't here"]], 'neg'),
          U('They are at work.', 'niega', ["They aren't at work.", "They're not at work."], 'No están en el trabajo.', 'neg', { form: 'short', ask2: 'Pásala a negativa, con contracción' }),
          F("I amn't ready.", "I'm not ready.", 'No estoy lista.', 'neg'),
          F("He aren't angry.", "He isn't angry.", 'No está enojado.', 'neg'),
          G("The shops {aren't} open today.", 'Las tiendas no están abiertas hoy.', 'neg'),
          H("You aren't late.", 'No llegas tarde.', 'neg'),
          O("It isn't a good day.", 'No es un buen día.', 'neg'),
          T('No es mi culpa.', ["It isn't my fault.", "It's not my fault."], 'neg'),
          T('No estoy listo.', "I'm not ready.", 'neg'),
        ],
      },
      {
        title: 'Suenan igual', en: "it's o its, you're o your", goal: 'No confundir palabras que suenan igual.',
        learn: [
          {
            h: "It's o its", fig: 'it', v: 'is',
            p: ["Con apóstrofo hay un verbo escondido: [it{'s}] = [it {is}]. Sin apóstrofo, [its] es el «su» de una cosa o un animal."],
            ex: [["It{'s} a cat. Its name is Yorick.", 'Es un gato. Su nombre es Yorick.']],
            tip: 'Prueba rápida: si puedes decir [it {is}], lleva apóstrofo.',
          },
          {
            h: 'Las otras parejas', fig: 'they', v: 'are',
            p: ['La misma prueba sirve para todas: ¿hay un verbo dentro?'],
            cols: ['Con verbo', 'Sin verbo'],
            rows: [["[you{'re}] = [you {are}]", '[your] = tu, su'], ["[they{'re}] = [they {are}]", '[their] = su (de ellos), [there] = allí'], ["[we{'re}] = [we {are}]", '[where] = dónde']],
          },
        ],
        items: [
          P("{It's} very late.", 'Es muy tarde.', "It's|Its", 'homo', { why: '[It {is}] very late: lleva apóstrofo.' }),
          P('The theater has {its} own café.', 'El teatro tiene su propia cafetería.', "its|it's", 'homo', { why: '«Su propia cafetería»: es un posesivo, sin apóstrofo.' }),
          P("{You're} my hero.", 'Eres mi héroe.', "You're|Your", 'homo'),
          P('Is this {your} seat?', '¿Es este tu asiento?', "your|you're", 'homo'),
          P("{They're} in the second row.", 'Están en la segunda fila.', "They're|Their|There", 'homo'),
          P('That is {their} house.', 'Esa es su casa (de ellos).', "their|they're|there", 'homo'),
          P("{We're} from the same town.", 'Somos del mismo pueblo.', "We're|Were|Where", 'homo'),
          F('Its a beautiful song.', "It's a beautiful song.", 'Es una canción preciosa.', 'homo'),
          F('Your very funny.', "You're very funny.", 'Eres muy gracioso.', 'homo'),
          F('Their not at home.', "They're not at home.", 'No están en casa.', 'homo'),
          H("They're in their car.", 'Están en su coche.', 'homo'),
          T('Es tu turno.', "It's your turn.", 'homo'),
        ],
      },
    ],
  });

  /* ═════════════ ACTO 3 ═════════════ */
  acts.push({
    n: 3, title: 'El verbo se adelanta', en: 'are you? where is it?', art: 'pregunta',
    blurb: 'En español la pregunta se nota en la voz. En inglés se nota en el orden: el verbo pasa delante del sujeto.',
    scenes: [
      {
        title: 'Cambia dos piezas', en: 'Are you ready?', goal: 'Convertir cualquier frase en pregunta.',
        learn: [
          {
            h: 'El verbo pasa delante', fig: 'you', v: 'are',
            p: ['Toma la frase y cambia dos piezas de sitio. Nada más.'],
            flip: ['You', '{are}', 'ready'],
            ex: [['{Is} she at home?', '¿Está ella en casa?'], ['{Are} they here?', '¿Están aquí?']],
          },
          {
            h: 'Ni do ni does', fig: 'he', v: 'is',
            p: ['Otros verbos necesitan [do] para preguntar. {Be} no: es el único verbo que se mueve solo de un sitio a otro sin cambiar de forma.'],
            bad: ['Do you are ready?', '{Are} you ready?'],
          },
        ],
        items: [
          O('Are you ready?', '¿Estás listo?', 'ask'),
          P('{Is} she your sister?', '¿Ella es tu hermana?', 'Is|Are|Does', 'ask'),
          P('{Are} they from Argentina?', '¿Son de Argentina?', 'Are|Is|Do', 'ask'),
          U('He is at work.', 'pregunta', 'Is he at work?', '¿Está en el trabajo?', 'ask'),
          F('You are a student?', 'Are you a student?', '¿Eres estudiante?', 'ask'),
          G('{Am} I late?', '¿Llego tarde?', 'ask'),
          F('Do you are ready?', 'Are you ready?', '¿Estás lista?', 'ask'),
          O('Is the theater open today?', '¿Está abierto el teatro hoy?', 'ask'),
          U('The actors are nervous.', 'pregunta', 'Are the actors nervous?', '¿Están nerviosos los actores?', 'ask'),
          H('Are we in the right place?', '¿Estamos en el lugar correcto?', 'ask'),
          T('¿Estás en casa?', ['Are you at home?', 'Are you home?'], 'ask'),
          T('¿Es caro?', 'Is it expensive?', 'ask'),
        ],
      },
      {
        title: 'Yes, I am', en: "Yes, I am. No, he isn't.", goal: 'Responder como responden en inglés.',
        learn: [
          {
            h: 'Sí, y algo más', fig: 'I', v: 'am',
            p: ['Un [Yes] a secas suena cortante. Lo natural es repetir el sujeto y el verbo.'],
            ex: [['{Are} you tired? Yes, I {am}.', '¿Estás cansado? Sí.'], ["{Is} she here? No, she {isn't}.", '¿Está ella aquí? No.']],
            tip: 'Si te preguntan con [you], respondes con [I].',
          },
          {
            h: 'En el sí no se contrae', fig: 'they', v: 'are',
            p: ["La contracción necesita algo detrás. Si la frase termina en el verbo, va entero.", "En el no puedes contraer: [No, I{'m} not]. [No, they {aren't}]."],
            bad: ["Yes, I'm.", 'Yes, I {am}.'],
          },
        ],
        items: [
          R('Are you a doctor?', "Yes, I am.|Yes, I'm.|Yes, you are.", '¿Eres médico?', 'yesno'),
          R('Is Leo at home?', "No, he isn't.|No, he not is.|No, isn't.", '¿Está Leo en casa?', 'yesno'),
          R('Are your parents here?', "Yes, they are.|Yes, they're.|Yes, we are.", '¿Están aquí tus padres?', 'yesno'),
          P("Is the water cold? No, it {isn't}.", '¿Está fría el agua? No.', "isn't|not|aren't", 'yesno'),
          G('Are you and Ana friends? Yes, {we are}.', '¿Ana y tú son amigas? Sí.', 'yesno', { why: '«Ana y tú» responden como «nosotras»: [we].', hint: 'Son dos palabras.' }),
          F("Are you ready? Yes, I'm.", 'Are you ready? Yes, I am.', '¿Estás lista? Sí.', 'yesno'),
          R('Is the cat hungry?', 'Yes, it is.|Yes, it has.|Yes, is.', '¿El gato tiene hambre?', 'yesno'),
          G("Am I late? No, you {aren't}.", '¿Llego tarde? No.', 'yesno'),
          U('Is she your boss?', 'si', 'Yes, she is.', '¿Es tu jefa? Sí.', 'yesno'),
          U('Are they brothers?', 'no', ["No, they aren't.", "No, they're not."], '¿Son hermanos? No.', 'yesno'),
          H('Yes, we are.', 'Sí (nosotros).', 'yesno'),
          U('Are you tired?', 'no', "No, I'm not.", '¿Estás cansado? No.', 'yesno'),
        ],
      },
      {
        title: 'What, who, where', en: 'Where are you?', goal: 'Preguntar qué, quién, dónde, cuándo y por qué.',
        learn: [
          {
            h: 'La palabra de pregunta abre la frase', fig: 'you', v: 'are',
            p: ['Primero la palabra de pregunta, luego el verbo y luego el sujeto.'],
            gloss: [['¿Dónde', 'Where'], ['están', '{are}'], ['mis llaves?', 'my keys?']],
            bad: ['Where you are?', 'Where {are} you?'],
          },
          {
            h: 'Las seis que más se usan', fig: 'it', v: 'is',
            p: ["Con {is} se contraen al hablar: [What{'s} this?], [Where{'s} the exit?]"],
            cols: ['Inglés', 'Español'],
            rows: [['[what]', 'qué, cuál'], ['[who]', 'quién'], ['[where]', 'dónde'], ['[when]', 'cuándo'], ['[why]', 'por qué'], ['[how]', 'cómo']],
          },
        ],
        items: [
          P('{Where} are my glasses? On your head.', '¿Dónde están mis gafas? En tu cabeza.', 'Where|What|Who', 'wh'),
          P('{Who} is that woman? The director.', '¿Quién es esa mujer? La directora.', 'Who|What|Where', 'wh'),
          P('{When} is your birthday? In May.', '¿Cuándo es tu cumpleaños? En mayo.', 'When|Where|Why', 'wh'),
          M([['What is it?', '¿Qué es?'], ['Who is it?', '¿Quién es?'], ['Where is it?', '¿Dónde está?'], ['When is it?', '¿Cuándo es?'], ['How is it?', '¿Cómo está?']], 'wh'),
          O('What is your phone number?', '¿Cuál es tu número de teléfono?', 'wh'),
          F('Where you are?', 'Where are you?', '¿Dónde estás?', 'wh'),
          P("{Why} are you sad? Because I'm alone.", '¿Por qué estás triste? Porque estoy solo.', 'Why|Who|When', 'wh'),
          F('What your name is?', 'What is your name?', '¿Cómo te llamas?', 'wh'),
          G('How {are} your parents?', '¿Cómo están tus padres?', 'wh'),
          H('Why are you late?', '¿Por qué llegas tarde?', 'wh'),
          T('¿Dónde está el baño?', ['Where is the bathroom?', 'Where is the toilet?', 'Where is the restroom?'], 'wh'),
          T('¿Quién es tu profesora?', 'Who is your teacher?', 'wh'),
        ],
      },
      {
        title: 'How old, how much', en: 'How old are you?', goal: 'Preguntar edad, precio, distancia y duración.',
        learn: [
          {
            h: 'How se une a un adjetivo', fig: 'she', v: 'is',
            p: ['[How] + adjetivo pregunta «cuánto». El verbo sigue en su sitio: justo detrás.'],
            cols: ['Inglés', 'Español'],
            rows: [['[How old {are} you?]', '¿Cuántos años tienes?'], ['[How much {is} it?]', '¿Cuánto cuesta?'], ['[How far {is} it?]', '¿A qué distancia está?'], ['[How long {is} the play?]', '¿Cuánto dura la obra?'], ['[How tall {is} he?]', '¿Cuánto mide?']],
          },
          {
            h: 'Este, ese, estos, esos', fig: 'they', v: 'are',
            p: ['[This] y [that] van con {is}. [These] y [those] van con {are}.'],
            ex: [['{Is} this your bag?', '¿Es este tu bolso?'], ['Whose {are} these keys?', '¿De quién son estas llaves?']],
          },
        ],
        items: [
          P('How {old} is your son? He is five.', '¿Cuántos años tiene tu hijo? Cinco.', 'old|many years|age', 'wh', { why: 'La edad se pregunta con [how old], no con «cuántos años».' }),
          P('How {much} is this book? Ten dollars.', '¿Cuánto cuesta este libro? Diez dólares.', 'much|many|price', 'wh'),
          P('How {far} is the station? Two kilometers.', '¿A qué distancia está la estación? Dos kilómetros.', 'far|long|much', 'wh'),
          P('{These} are my shoes.', 'Estos son mis zapatos.', 'These|This|That', 'are', { why: '[Shoes] es plural: [these].' }),
          G('How old {are} you?', '¿Cuántos años tienes?', 'wh'),
          O('How tall is your brother?', '¿Cuánto mide tu hermano?', 'wh'),
          F('How many years are you?', 'How old are you?', '¿Cuántos años tienes?', 'wh', { why: 'La edad se pregunta con [how old].' }),
          P('Whose {are} those keys?', '¿De quién son esas llaves?', 'are|is|am', 'wh'),
          F('This are my friends.', 'These are my friends.', 'Estos son mis amigos.', 'are'),
          H('How long is the play?', '¿Cuánto dura la obra?', 'wh'),
          T('¿Cuánto cuesta?', ['How much is it?', 'How much does it cost?', 'How much is this?'], 'wh'),
          T('¿De quién es este abrigo?', ['Whose coat is this?', 'Whose is this coat?'], 'wh'),
        ],
      },
    ],
  });

  /* ═════════════ ACTO 4 ═════════════ */
  acts.push({
    n: 4, title: 'Ser, estar y tener', en: 'a doctor, at home, hungry', art: 'mascaras',
    blurb: 'Dónde usa {be} el inglés y el español no: la edad, el hambre, el frío, la hora. Aquí se esconden los errores más comunes.',
    scenes: [
      {
        title: 'Quién eres', en: "I'm a doctor, I'm Mexican", goal: 'Decir tu profesión, tu origen y tu nacionalidad.',
        learn: [
          {
            h: 'Las profesiones llevan artículo', fig: 'she', v: 'is',
            p: ['En español dices «soy médico». En inglés, en singular, el artículo es obligatorio.'],
            gloss: [['Soy', 'I {am}'], ['—', 'a'], ['médico', 'doctor']],
            ex: [['She {is} an engineer.', 'Es ingeniera.'], ['They {are} engineers.', 'Son ingenieros.']],
          },
          {
            h: 'A o an, según suene', fig: 'he', v: 'is',
            p: ['[An] va delante de un sonido de vocal: [an actor], [an hour]. En los demás casos, [a]: [a teacher], [a university].', 'El origen se dice con [from] y las nacionalidades se escriben con mayúscula.'],
            ex: [['He {is} from Italy.', 'Es de Italia.'], ['He {is} Italian.', 'Es italiano.']],
          },
        ],
        items: [
          P('My mother is {a} nurse.', 'Mi madre es enfermera.', 'a|an|—', 'job'),
          P('Leo is {an} actor.', 'Leo es actor.', 'a|an|—', 'job', { why: '[Actor] empieza con sonido de vocal: [an].' }),
          P('They are {—} teachers.', 'Son profesores.', 'a|an|—', 'job', { why: 'En plural no hay artículo.' }),
          F('I am engineer.', 'I am an engineer.', 'Soy ingeniero.', 'job'),
          O('He is from Italy.', 'Es de Italia.', 'job'),
          P('She is {Spanish}.', 'Es española.', 'Spanish|Spain|from Spanish', 'job', { why: '[Spain] es el país. [Spanish] es la nacionalidad y el idioma.' }),
          G('Omar is {from} Egypt.', 'Omar es de Egipto.', 'job', { why: 'Origen: [from] + país.' }),
          F('We are a doctors.', 'We are doctors.', 'Somos médicos.', 'job'),
          O('My best friend is an English teacher.', 'Mi mejor amiga es profesora de inglés.', 'job'),
          H("She's an architect.", 'Es arquitecta.', 'job'),
          T('Soy estudiante.', 'I am a student.', 'job'),
          T('Mi padre es abogado.', ['My father is a lawyer.', 'My dad is a lawyer.'], 'job'),
        ],
      },
      {
        title: 'Cómo y dónde estás', en: "I'm bored, I'm at home", goal: 'Hablar de estados de ánimo y de lugares.',
        learn: [
          {
            h: 'Estados de ánimo', fig: 'we', v: 'are',
            p: ['Van con {be} y un adjetivo que nunca cambia. Cuidado con las parejas en [-ed] e [-ing].'],
            cols: ['Cómo estás', 'Cómo es'],
            rows: [["[I{'m} bored.] Estoy aburrido.", "[I{'m} boring.] Soy aburrido."], ["[I{'m} tired.] Estoy cansado.", "[It{'s} tiring.] Es cansado."]],
          },
          {
            h: 'In, on, at', fig: 'it', v: 'is',
            p: ['Las tres se traducen por «en».'],
            cols: ['Preposición', 'Se usa para', 'Ejemplos'],
            rows: [['[in]', 'dentro de un espacio', '[in the kitchen], [in Lima]'], ['[on]', 'encima de una superficie', '[on the table], [on stage]'], ['[at]', 'un punto o una actividad', '[at home], [at work], [at school]']],
          },
        ],
        items: [
          P('The keys are {on} the table.', 'Las llaves están en la mesa.', 'on|in|at', 'place'),
          P('My sister is {at} work.', 'Mi hermana está en el trabajo.', 'at|in|on', 'place'),
          P('The milk is {in} the fridge.', 'La leche está en el refrigerador.', 'in|on|at', 'place'),
          M([['tired', 'cansado'], ['angry', 'enojado'], ['bored', 'aburrido'], ['busy', 'ocupado'], ['worried', 'preocupado'], ['sick', 'enfermo']], 'place'),
          P('This film is terrible. I am {bored}.', 'Esta película es malísima. Estoy aburrido.', 'bored|boring', 'place', { why: '[Bored] = estoy aburrido. [Boring] = soy aburrido.' }),
          F('They are worrieds.', 'They are worried.', 'Están preocupados.', 'place'),
          F('I am in home.', 'I am at home.', 'Estoy en casa.', 'place'),
          O('The children are very excited.', 'Los niños están muy emocionados.', 'place'),
          G('He {is} in the hospital.', 'Está en el hospital.', 'place'),
          H('Nora is on the phone.', 'Nora está al teléfono.', 'place'),
          T('El teléfono está en la mesa.', 'The phone is on the table.', 'place'),
          T('Estoy muy ocupada.', 'I am very busy.', 'place'),
        ],
      },
      {
        title: 'Tengo hambre, tengo 20 años', en: "I'm hungry, I'm 20", goal: 'Decir con {be} lo que en español se dice con «tener».',
        learn: [
          {
            h: 'En inglés no se tiene, se está', fig: 'it', v: 'is',
            p: ['Hambre, sed, frío, sueño, miedo… En español se *tienen*. En inglés se *está* así.'],
            gloss: [['Tengo', 'I {am}'], ['hambre', 'hungry']],
            bad: ['I have hungry.', 'I {am} hungry.'],
          },
          {
            h: 'La edad se es', fig: 'I', v: 'am',
            p: ['Se dice con {be} y el número. Puedes añadir [years old], pero las dos palabras juntas.'],
            gloss: [['Tengo', 'I {am}'], ['20', '20'], ['años', 'years old']],
            bad: ['I have 20 years.', 'I {am} 20 years old.'],
          },
          {
            h: 'Las que más vas a usar', fig: 'she', v: 'is',
            p: [],
            cols: ['Tener…', 'To be…'],
            rows: [['hambre, sed', '[hungry], [thirsty]'], ['frío, calor', '[cold], [hot]'], ['sueño', '[sleepy]'], ['miedo', '[afraid], [scared]'], ['prisa', '[in a hurry]'], ['razón', '[right]'], ['suerte', '[lucky]'], ['cuidado', '[careful]']],
          },
        ],
        items: [
          P('I {am} very hungry.', 'Tengo mucha hambre.', 'am|have|has', 'have'),
          P('My daughter {is} six years old.', 'Mi hija tiene seis años.', 'is|has|have', 'have'),
          M([['I am thirsty', 'Tengo sed'], ['I am sleepy', 'Tengo sueño'], ['I am right', 'Tengo razón'], ['I am afraid', 'Tengo miedo'], ['I am in a hurry', 'Tengo prisa']], 'have'),
          F('I have 25 years.', ['I am 25 years old.', 'I am 25.'], 'Tengo 25 años.', 'have'),
          O('We are in a hurry.', 'Tenemos prisa.', 'have'),
          F('She has cold.', 'She is cold.', 'Ella tiene frío.', 'have'),
          P('{Are} you sleepy?', '¿Tienes sueño?', 'Are|Have|Do', 'have'),
          G('They {are} afraid of the dark.', 'Tienen miedo a la oscuridad.', 'have'),
          U("I'm cold.", 'niega', "I'm not cold.", 'No tengo frío.', 'have'),
          H('Are you hot or cold?', '¿Tienes calor o frío?', 'have'),
          T('Tengo sed.', 'I am thirsty.', 'have'),
          T('Tienes razón.', 'You are right.', 'have'),
          T('Mi hermano tiene 30 años.', ['My brother is 30 years old.', 'My brother is 30.'], 'have'),
        ],
      },
      {
        title: 'Hace frío, son las tres', en: "It's cold, it's three o'clock", goal: 'Hablar del tiempo, la hora, la fecha y la distancia.',
        learn: [
          {
            h: 'It, el sujeto comodín', fig: 'it', v: 'is',
            p: ['Para el clima, la hora, la fecha y la distancia, el inglés pone [it]. No significa nada, pero no puede faltar.'],
            ex: [['It {is} cold.', 'Hace frío.'], ['It {is} Monday.', 'Es lunes.'], ['It {is} ten kilometers from here.', 'Está a diez kilómetros de aquí.']],
          },
          {
            h: 'La hora, siempre en singular', fig: 'it', v: 'is',
            p: ["«Son las tres» es plural en español. En inglés, siempre [it {is}]."],
            gloss: [['Son', 'It {is}'], ['las tres', "three o'clock"]],
            bad: ['Are the three.', "It {is} three o'clock."],
          },
        ],
        items: [
          P('{It} is very hot today.', 'Hace mucho calor hoy.', 'It|There|He', 'it'),
          P("It {is} five o'clock.", 'Son las cinco.', 'is|are|makes', 'it'),
          F('Is cold today.', 'It is cold today.', 'Hace frío hoy.', 'it'),
          M([['sunny', 'soleado'], ['windy', 'ventoso'], ['cloudy', 'nublado'], ['foggy', 'con niebla'], ['rainy', 'lluvioso']], 'it'),
          F("Are the three o'clock.", "It is three o'clock.", 'Son las tres.', 'it'),
          O('It is windy in the north.', 'Hace viento en el norte.', 'it'),
          G('What time {is} it?', '¿Qué hora es?', 'it'),
          P("It {isn't} far from here.", 'No está lejos de aquí.', "isn't|hasn't|doesn't", 'it'),
          H("It's half past seven.", 'Son las siete y media.', 'it'),
          T('Hace calor.', 'It is hot.', 'it'),
          T('Es viernes.', 'It is Friday.', 'it'),
          T('¿Hace frío?', 'Is it cold?', 'it'),
        ],
      },
    ],
  });

  Bis.course = { acts };
})();
