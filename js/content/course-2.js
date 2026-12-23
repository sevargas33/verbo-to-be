/* Bis · El curso, actos 5 a 8, e índice de ejercicios */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { P, G, O, T, F, H, U, R, M, S } = Bis.dsl;
  const acts = Bis.course.acts;

  /* ═════════════ ACTO 5 ═════════════ */
  acts.push({
    n: 5, title: 'Hay', en: 'there is, there are', art: 'sillas',
    blurb: 'El español tiene una sola palabra: «hay». El inglés pregunta primero cuántos: uno, [there {is}]; varios, [there {are}].',
    scenes: [
      {
        title: 'Una silla, dos sillas', en: 'there is, there are', goal: 'Decir que algo existe o está en un sitio.',
        learn: [
          {
            h: '«Hay» se divide en dos', art: 'sillas', v: 'is',
            p: ['Mira lo que viene detrás. Si es uno, {is}. Si son varios, {are}.'],
            ex: [['There {is} a chair.', 'Hay una silla.'], ['There {are} two chairs.', 'Hay dos sillas.']],
            bad: ['Have two chairs.', 'There {are} two chairs.'],
          },
          {
            h: 'Dos casos que engañan', art: 'sillas', v: 'is',
            p: ['Lo que no se cuenta va en singular. Y en una lista manda el primer elemento.'],
            ex: [['There {is} milk in the fridge.', 'Hay leche en el refrigerador.'], ['There {is} a table and two chairs.', 'Hay una mesa y dos sillas.']],
            tip: "[There {is}] se contrae: [There{'s}]. [There {are}] se escribe siempre entero.",
          },
        ],
        items: [
          P('There {is} a cat on the roof.', 'Hay un gato en el tejado.', 'is|are|has', 'there'),
          P('There {are} three doors.', 'Hay tres puertas.', 'is|are|have', 'there'),
          P('There {is} milk in the fridge.', 'Hay leche en el refrigerador.', 'is|are|have', 'there', { why: 'La leche no se cuenta: va en singular.' }),
          S(['There is', 'There are'], [['a problem', 'There is'], ['two problems', 'There are'], ['water', 'There is'], ['some chairs', 'There are'], ['an exit', 'There is'], ['a lot of people', 'There are'], ['a lot of noise', 'There is']], 'there'),
          P('{There are} many tourists.', 'Hay muchos turistas.', 'There are|There is|They are', 'there'),
          F('There is two beds.', 'There are two beds.', 'Hay dos camas.', 'there'),
          O('There are ten people in the room.', 'Hay diez personas en la habitación.', 'there'),
          F('Have a problem.', 'There is a problem.', 'Hay un problema.', 'there'),
          G('There {is} a table and four chairs.', 'Hay una mesa y cuatro sillas.', 'there', { why: 'Manda el primer elemento de la lista: [a table].' }),
          H("There's a letter for you.", 'Hay una carta para ti.', 'there'),
          T('Hay un banco cerca de aquí.', ['There is a bank near here.', 'There is a bank nearby.'], 'there'),
          T('Hay muchos coches.', ['There are many cars.', 'There are a lot of cars.', 'There are lots of cars.'], 'there'),
        ],
      },
      {
        title: 'No hay', en: "there isn't any, there are no", goal: 'Decir que algo falta o no existe.',
        learn: [
          {
            h: 'Not … any', art: 'sillas', v: 'are',
            p: ['En negativo, los plurales y lo que no se cuenta llevan [any]. Con una sola cosa basta [a] o [an].'],
            ex: [["There {aren't} any tickets.", 'No hay entradas.'], ["There {isn't} any milk.", 'No hay leche.'], ["There {isn't} an elevator.", 'No hay ascensor.']],
          },
          {
            h: 'O una sola negación con no', art: 'sillas', v: 'is',
            p: ['También puedes dejar el verbo en afirmativo y poner [no] delante del nombre. Pero nunca las dos a la vez.'],
            ex: [['There {is} no time.', 'No hay tiempo.']],
            bad: ["There isn't no time.", 'There {is} no time.'],
          },
        ],
        items: [
          P("There {isn't} an elevator in this building.", 'No hay ascensor en este edificio.', "isn't|aren't|hasn't", 'thereq'),
          P("There aren't {any} tickets.", 'No hay entradas.', 'any|no|a', 'thereq'),
          P('There is {no} time.', 'No hay tiempo.', 'no|not|any', 'thereq'),
          O("There aren't any chairs.", 'No hay sillas.', 'thereq'),
          F("There isn't any apples.", ["There aren't any apples.", 'There are no apples.'], 'No hay manzanas.', 'thereq'),
          F("There isn't no water.", ["There isn't any water.", 'There is no water.'], 'No hay agua.', 'thereq'),
          U('There is a bank here.', 'niega', ["There isn't a bank here.", 'There is no bank here.'], 'Aquí no hay banco.', 'thereq'),
          G("There {aren't} any windows.", 'No hay ventanas.', 'thereq'),
          U('There are some eggs.', 'niega', ["There aren't any eggs.", 'There are no eggs.'], 'No hay huevos.', 'thereq'),
          H("There isn't anybody here.", 'Aquí no hay nadie.', 'thereq'),
          T('No hay leche.', ["There isn't any milk.", 'There is no milk.'], 'thereq'),
          T('No hay problema.', ['There is no problem.', "There isn't a problem.", "There isn't any problem.", 'No problem.'], 'thereq'),
        ],
      },
      {
        title: '¿Hay alguien?', en: 'Is there…? How many are there?', goal: 'Preguntar si hay algo y cuánto hay.',
        learn: [
          {
            h: 'There también cede el paso', art: 'sillas', v: 'is',
            p: ['Igual que en cualquier pregunta con {be}: el verbo se adelanta.'],
            flip: ['There', '{is}', 'a pharmacy'],
            ex: [['{Is} there a pharmacy? Yes, there {is}.', '¿Hay una farmacia? Sí.'], ["{Are} there any questions? No, there {aren't}.", '¿Hay preguntas? No.']],
          },
          {
            h: '¿Cuántos hay?', art: 'sillas', v: 'are',
            p: ['[How many] pregunta por cosas que se cuentan. [How much], por lo que no se cuenta.'],
            gloss: [['¿Cuántos asientos', 'How many seats'], ['hay?', '{are} there?']],
          },
        ],
        items: [
          O('Is there a pharmacy near here?', '¿Hay una farmacia cerca de aquí?', 'thereq'),
          P('{Are} there any questions?', '¿Hay alguna pregunta?', 'Are|Is|Have', 'thereq'),
          P('{Is} there a doctor here?', '¿Hay un médico aquí?', 'Is|Are|Has', 'thereq'),
          R('Is there a problem?', "Yes, there is.|Yes, it is.|Yes, there's.", '¿Hay un problema?', 'thereq'),
          R('Are there any free seats?', "No, there aren't.|No, they aren't.|No, there isn't.", '¿Hay asientos libres?', 'thereq'),
          G('How many actors {are} there in the play?', '¿Cuántos actores hay en la obra?', 'thereq'),
          F('There is a hotel near here?', 'Is there a hotel near here?', '¿Hay un hotel cerca de aquí?', 'thereq'),
          U('There are two exits.', 'pregunta', 'Are there two exits?', '¿Hay dos salidas?', 'thereq'),
          F('How many chairs there are?', 'How many chairs are there?', '¿Cuántas sillas hay?', 'thereq'),
          H('Is there anybody there?', '¿Hay alguien ahí?', 'thereq'),
          T('¿Hay wifi?', ['Is there wifi?', 'Is there any wifi?'], 'thereq'),
          T('¿Cuántas personas hay?', 'How many people are there?', 'thereq'),
        ],
      },
      {
        title: 'There is o it is', en: "There's a café. It's good.", goal: 'No mezclar «hay» con «es» y «está».',
        learn: [
          {
            h: 'Primero presentas, luego describes', art: 'sillas', v: 'is',
            p: ['[There {is}] presenta algo nuevo: «hay». [It {is}] habla de algo que ya conocemos: «es» o «está».'],
            ex: [["There{'s} a café on the corner. It{'s} very good.", 'Hay un café en la esquina. Es muy bueno.'], ['There {are} two bags. They {are} heavy.', 'Hay dos bolsas. Son pesadas.']],
          },
        ],
        items: [
          P('{There is} a man at the door.', 'Hay un hombre en la puerta.', 'There is|It is|He is', 'there'),
          P("There's a new café. {It's} very good.", 'Hay un café nuevo. Es muy bueno.', "It's|There's|He's", 'there'),
          P('There are two bags. {They are} heavy.', 'Hay dos bolsas. Son pesadas.', 'They are|There are|It is', 'there'),
          P('Look! {There are} stars in the sky.', '¡Mira! Hay estrellas en el cielo.', 'There are|They are|It is', 'there'),
          O('There is a letter and it is for you.', 'Hay una carta y es para ti.', 'there'),
          F('It is a problem with the lights.', 'There is a problem with the lights.', 'Hay un problema con las luces.', 'there', { why: 'Presentas algo nuevo: «hay», no «es».' }),
          G('There are two theaters. They {are} very old.', 'Hay dos teatros. Son muy antiguos.', 'there'),
          F('Are many people here.', 'There are many people here.', 'Hay mucha gente aquí.', 'there'),
          P('{It is} cold in here.', 'Hace frío aquí dentro.', 'It is|There is|Is', 'it', { why: 'El clima va con [it], no con [there].' }),
          H("There's a cat and it's hungry.", 'Hay un gato y tiene hambre.', 'there'),
          T('Hay un perro en el jardín.', ['There is a dog in the garden.', 'There is a dog in the yard.'], 'there'),
          T('Hay dos hoteles. Son caros.', 'There are two hotels. They are expensive.', 'there'),
        ],
      },
    ],
  });

  /* ═════════════ ACTO 6 ═════════════ */
  acts.push({
    n: 6, title: 'El pasado', en: 'was, were', art: 'reloj',
    blurb: 'De tres formas a dos. {am} e {is} se funden en {was}; {are} se convierte en {were}. Y vale para «era», «fue», «estaba» y «estuvo».',
    scenes: [
      {
        title: 'De tres a dos', en: 'I was, you were', goal: 'Contar cómo eran y dónde estaban las cosas.',
        learn: [
          {
            h: 'Dos trajes para siete personas', fig: 'he', v: 'was',
            p: ['Truco para recordarlo: los que acaban en -s van juntos, {is} y {was}. Los que acaban en -re también, {are} y {were}.'],
            cols: ['Presente', 'Pasado', 'Con quién'],
            rows: [['{am}, {is}', '{was}', '[I, he, she, it]'], ['{are}', '{were}', '[you, we, they]']],
          },
          {
            h: 'Era, fue, estaba, estuvo', fig: 'she', v: 'was',
            p: ['Cuatro formas del español caben en una. No tienes que elegir.'],
            ex: [['She {was} a teacher.', 'Era profesora. Fue profesora.'], ['She {was} at home.', 'Estaba en casa. Estuvo en casa.']],
            tip: 'Señales de pasado: [yesterday], [last night], [two days ago], [in 1999].',
          },
        ],
        items: [
          P('I {was} at home yesterday.', 'Ayer estuve en casa.', 'was|were|am', 'was'),
          P('They {were} very young.', 'Eran muy jóvenes.', 'was|were|are', 'was'),
          P('She {was} my teacher.', 'Era mi profesora.', 'was|were|is', 'was'),
          S(['was', 'were'], [['I', 'was'], ['you', 'were'], ['he', 'was'], ['we', 'were'], ['it', 'was'], ['they', 'were'], ['my parents', 'were'], ['the show', 'was']], 'was'),
          G('We {were} in Paris last summer.', 'Estuvimos en París el verano pasado.', 'was'),
          U('I am tired.', 'pasado', 'I was tired.', 'Estaba cansado.', 'was'),
          F('You was right.', 'You were right.', 'Tenías razón.', 'was'),
          U('You are late.', 'pasado', 'You were late.', 'Llegaste tarde.', 'was'),
          O('The play was very long.', 'La obra fue muy larga.', 'was'),
          H('The actors were fantastic.', 'Los actores estuvieron fantásticos.', 'was'),
          T('Estábamos en el cine.', ['We were at the cinema.', 'We were at the movies.', 'We were at the movie theater.', 'We were in the cinema.'], 'was'),
          T('Ella tenía diez años.', ['She was ten years old.', 'She was ten.'], 'was'),
        ],
      },
      {
        title: 'No era, no estaba', en: "wasn't, weren't", goal: 'Negar en pasado.',
        learn: [
          {
            h: 'Las reglas no cambian', fig: 'they', v: 'were',
            p: ['[Not] detrás del verbo, y contracción si quieres.'],
            cols: ['Larga', 'Contraída'],
            rows: [['[I {was} not]', "[I {wasn't}]"], ['[he {was} not]', "[he {wasn't}]"], ['[we {were} not]', "[we {weren't}]"], ['[they {were} not]', "[they {weren't}]"]],
            bad: ["I didn't be there.", "I {wasn't} there."],
          },
        ],
        items: [
          P("I {wasn't} hungry.", 'No tenía hambre.', "wasn't|weren't|didn't", 'wasnt'),
          P("We {weren't} at the party.", 'No estuvimos en la fiesta.', "wasn't|weren't|aren't", 'wasnt'),
          P("It {wasn't} my fault.", 'No fue culpa mía.', "wasn't|weren't|didn't be", 'wasnt'),
          U('He was angry.', 'niega', "He wasn't angry.", 'No estaba enojado.', 'wasnt'),
          U('They were at school.', 'niega', "They weren't at school.", 'No estaban en la escuela.', 'wasnt'),
          F("I didn't be at work.", "I wasn't at work.", 'No estuve en el trabajo.', 'wasnt'),
          G("You {weren't} at home last night.", 'Anoche no estabas en casa.', 'wasnt'),
          F("She weren't happy.", "She wasn't happy.", 'No estaba contenta.', 'wasnt'),
          O("The tickets weren't expensive.", 'Las entradas no eran caras.', 'wasnt'),
          H("We weren't ready.", 'No estábamos listos.', 'wasnt'),
          T('Yo no estaba cansado.', "I wasn't tired.", 'wasnt'),
          T('La película no fue buena.', ["The movie wasn't good.", "The film wasn't good."], 'wasnt'),
        ],
      },
      {
        title: '¿Dónde estabas?', en: 'Where were you?', goal: 'Preguntar por el pasado. Te hará falta en el misterio.',
        learn: [
          {
            h: 'También se adelanta', fig: 'you', v: 'were',
            p: ['Sin [did]. {was} y {were} pasan delante del sujeto, igual que en presente.'],
            flip: ['You', '{were}', 'at home'],
            ex: [['Where {were} you at nine?', '¿Dónde estabas a las nueve?'], ['{Were} they late? Yes, they {were}.', '¿Llegaron tarde? Sí.']],
          },
        ],
        items: [
          P('{Were} you at home last night?', '¿Estabas en casa anoche?', 'Were|Was|Did', 'wasnt'),
          P('Where {was} Tom at nine?', '¿Dónde estaba Tom a las nueve?', 'was|were|did', 'wasnt'),
          O('Where were you yesterday?', '¿Dónde estabas ayer?', 'wasnt'),
          R('Were they late?', 'Yes, they were.|Yes, they was.|Yes, they did.', '¿Llegaron tarde?', 'wasnt'),
          U('She was at the theater.', 'pregunta', 'Was she at the theater?', '¿Estaba ella en el teatro?', 'wasnt'),
          R('Was the exam difficult?', "No, it wasn't.|No, it weren't.|No, it didn't.", '¿Fue difícil el examen?', 'wasnt'),
          F('Where you were last night?', 'Where were you last night?', '¿Dónde estabas anoche?', 'wasnt'),
          G('Who {was} your first teacher?', '¿Quién fue tu primer profesor?', 'wasnt'),
          F('Did you be sick?', 'Were you sick?', '¿Estabas enfermo?', 'wasnt'),
          H('Why was the door open?', '¿Por qué estaba abierta la puerta?', 'wasnt'),
          T('¿Cómo estuvo la fiesta?', 'How was the party?', 'wasnt'),
          T('¿Estaban solos ustedes?', 'Were you alone?', 'wasnt'),
        ],
      },
      {
        title: 'Nací, hubo, había', en: 'I was born, there was', goal: 'Usar el pasado en expresiones que en español son otra cosa.',
        learn: [
          {
            h: 'Nacer va con {was}', fig: 'I', v: 'was',
            p: ['«Nací» se dice [I {was} born]. Sin {was}, la frase está incompleta.'],
            ex: [['I {was} born in 1998.', 'Nací en 1998.'], ['They {were} born in Lima.', 'Nacieron en Lima.']],
            bad: ['I born in Lima.', 'I {was} born in Lima.'],
          },
          {
            h: 'Hubo y había', art: 'sillas', v: 'was',
            p: ['Es el pasado de «hay»: {was} para uno, {were} para varios.'],
            ex: [['There {was} a party.', 'Hubo una fiesta.'], ['There {were} many people.', 'Había mucha gente.']],
            tip: '[Ago] significa «hace» y va al final: [two years ago], hace dos años.',
          },
        ],
        items: [
          P('I {was born} in Bogotá.', 'Nací en Bogotá.', 'was born|am born|borned', 'was'),
          P('My sons {were} born in May.', 'Mis hijos nacieron en mayo.', 'were|was|are', 'was'),
          F('I born in 1990.', 'I was born in 1990.', 'Nací en 1990.', 'was'),
          P('There {was} a problem last night.', 'Hubo un problema anoche.', 'was|were|had', 'was'),
          P('There {were} two men at the door.', 'Había dos hombres en la puerta.', 'were|was|had', 'was'),
          O('I was very shy when I was a child.', 'Era muy tímido cuando era niño.', 'was'),
          G('Where {were} you born?', '¿Dónde naciste?', 'was'),
          F('There was many people.', 'There were many people.', 'Había mucha gente.', 'was'),
          P('I was in Rome two years {ago}.', 'Estuve en Roma hace dos años.', 'ago|before|last', 'was'),
          H('Were there any problems?', '¿Hubo algún problema?', 'was'),
          T('Nací en 2001.', 'I was born in 2001.', 'was'),
          T('Había un gato en el escenario.', ['There was a cat on the stage.', 'There was a cat on stage.'], 'was'),
        ],
      },
    ],
  });

  /* ═════════════ ACTO 7 ═════════════ */
  acts.push({
    n: 7, title: 'El futuro', en: 'will be, going to be', art: 'bola',
    blurb: 'En futuro desaparecen las diferencias: una sola forma, {will be}, para todas las personas.',
    scenes: [
      {
        title: 'Un solo traje', en: 'I will be, she will be', goal: 'Hablar de cómo serán y dónde estarán las cosas.',
        learn: [
          {
            h: 'Todos iguales', fig: 'they', v: 'be',
            p: ['{will be} no cambia con nadie. Es «seré», «estarás», «será», «estaremos» y «serán».'],
            ex: [['I {will be} there.', 'Estaré allí.'], ['She {will be} famous.', 'Será famosa.'], ['They {will be} tired.', 'Estarán cansados.']],
          },
          {
            h: 'Be, sin tocar', fig: 'he', v: 'be',
            p: ["Después de [will] el verbo va siempre en su forma base: {be}. Al hablar se contrae: [I'll {be}], [she'll {be}]."],
            bad: ['He will is late.', 'He will {be} late.'],
            tip: 'Señales de futuro: [tomorrow], [next week], [soon], [in 2050].',
          },
        ],
        items: [
          P('I {will be} at home tomorrow.', 'Mañana estaré en casa.', 'will be|will am|am be', 'will'),
          P('She will {be} a great doctor.', 'Será una gran médica.', 'be|is|being', 'will'),
          P("We{'ll be} ready in five minutes.", 'Estaremos listos en cinco minutos.', "'ll be|'ll are|'re be", 'will'),
          U('It is cold.', 'futuro', ['It will be cold.', 'It is going to be cold.'], 'Hará frío.', 'will'),
          U('They are at work.', 'futuro', ['They will be at work.', 'They are going to be at work.'], 'Estarán en el trabajo.', 'will'),
          F('He will is late.', 'He will be late.', 'Llegará tarde.', 'will'),
          O('The show will be on Saturday.', 'La función será el sábado.', 'will'),
          F('Tomorrow will sunny.', 'Tomorrow will be sunny.', 'Mañana estará soleado.', 'will'),
          G('You will {be} fine.', 'Estarás bien.', 'will'),
          H("I'll be back.", 'Volveré.', 'will'),
          T('Será difícil.', ['It will be difficult.', 'It will be hard.'], 'will'),
          T('Estaremos en el hotel.', ['We will be at the hotel.', 'We will be in the hotel.'], 'will'),
        ],
      },
      {
        title: 'Negar y preguntar el futuro', en: "won't be, will you be?", goal: 'Decir que no será y preguntar si será.',
        learn: [
          {
            h: 'Solo se mueve will', fig: 'you', v: 'be',
            p: ["En las preguntas se adelanta [will], y {be} se queda en su sitio. En negativo, [will not] se contrae en [won't]."],
            flip: ['You', 'will', '{be} there'],
            cols: ['Forma', 'Ejemplo'],
            rows: [['Niega', "[She won't {be} there.]"], ['Pregunta', '[Will she {be} there?]'], ['Responde', "[Yes, she will.] [No, she won't.]"], ['Habrá', '[There will {be} music.]']],
          },
        ],
        items: [
          P("I {won't be} at the meeting.", 'No estaré en la reunión.', "won't be|won't am|don't will be", 'will'),
          P('{Will} you be at home tonight?', '¿Estarás en casa esta noche?', 'Will|Are|Do', 'will'),
          O('Will there be food at the party?', '¿Habrá comida en la fiesta?', 'will'),
          R('Will you be late?', "No, I won't.|No, I willn't.|No, I'm not will.", '¿Llegarás tarde?', 'will', { why: "[Will not] se contrae de forma irregular: [won't]." }),
          R('Will it be expensive?', "Yes, it will.|Yes, it'll.|Yes, it is will.", '¿Será caro?', 'will'),
          U('He will be happy.', 'niega', "He won't be happy.", 'No estará contento.', 'will'),
          U('They will be here soon.', 'pregunta', 'Will they be here soon?', '¿Estarán aquí pronto?', 'will'),
          F('Will be you there?', 'Will you be there?', '¿Estarás allí?', 'will'),
          F("It won't is easy.", "It won't be easy.", 'No será fácil.', 'will'),
          G('There {will} be a test on Monday.', 'Habrá un examen el lunes.', 'will'),
          H("She won't be alone.", 'No estará sola.', 'will'),
          T('No será un problema.', "It won't be a problem.", 'will'),
          T('¿Dónde estarás mañana?', 'Where will you be tomorrow?', 'will'),
        ],
      },
      {
        title: 'Va a ser', en: "it's going to be", goal: 'Hablar de planes y de lo que ya se ve venir.',
        learn: [
          {
            h: 'Dos veces be en la misma frase', fig: 'it', v: 'is',
            p: ['El primer {be} concuerda con el sujeto. El segundo, detrás de [to], no cambia nunca.'],
            gloss: [['Va', 'It {is} going'], ['a', 'to'], ['ser', '{be}'], ['un gran día', 'a great day']],
            bad: ['It going to be fun.', "It{'s} going to {be} fun."],
          },
          {
            h: 'Will o going to', art: 'bola', v: 'be',
            p: ['[Going to] suena a plan decidido o a algo que ya se ve venir. [Will] suena a predicción, promesa o decisión del momento. Muchas veces valen los dos.'],
            ex: [["We{'re} going to {be} late!", '¡Vamos a llegar tarde! (ya se ve)'], ['You will {be} a great actor.', 'Serás un gran actor. (lo predigo)']],
          },
        ],
        items: [
          P("It's {going to be} hot tomorrow.", 'Mañana va a hacer calor.', 'going to be|go to be|going be', 'going'),
          P('She {is} going to be a doctor.', 'Va a ser médica.', 'is|will|goes', 'going'),
          P('We {are} going to be late.', 'Vamos a llegar tarde.', 'are|is|go', 'going'),
          O('I am going to be an actor.', 'Voy a ser actor.', 'going'),
          F('It going to be fun.', "It's going to be fun.", 'Va a ser divertido.', 'going'),
          F('They are going to are angry.', 'They are going to be angry.', 'Se van a enojar.', 'going'),
          U('She is going to be there.', 'pregunta', 'Is she going to be there?', '¿Va a estar ella allí?', 'going'),
          U("It's going to be easy.", 'niega', ["It isn't going to be easy.", "It's not going to be easy."], 'No va a ser fácil.', 'going'),
          G("I'm going to {be} very busy.", 'Voy a estar muy ocupado.', 'going'),
          H("You're going to be great.", 'Vas a estar genial.', 'going'),
          T('Va a ser un buen día.', 'It is going to be a good day.', 'going'),
          T('¿Vas a estar en casa?', ['Are you going to be at home?', 'Are you going to be home?'], 'going'),
        ],
      },
      {
        title: 'Ayer, hoy, mañana', en: 'was, is, will be', goal: 'Mezclar los tres tiempos sin dudar.',
        learn: [
          {
            h: 'Tres, dos, uno', fig: 'I', v: 'be',
            p: ['Todo lo aprendido hasta aquí cabe en esta tabla.'],
            cols: ['Quién', 'Ayer', 'Hoy', 'Mañana'],
            rows: [['[I]', '{was}', '{am}', '{will be}'], ['[he, she, it]', '{was}', '{is}', '{will be}'], ['[you, we, they]', '{were}', '{are}', '{will be}']],
            tip: 'La palabra de tiempo manda: búscala antes de elegir el verbo.',
          },
        ],
        items: [
          P('Yesterday I {was} sick.', 'Ayer estuve enfermo.', 'was|am|will be', 'was'),
          P('Today I {am} better.', 'Hoy estoy mejor.', 'was|am|will be', 'am'),
          P('Tomorrow I {will be} at work.', 'Mañana estaré en el trabajo.', 'was|am|will be', 'will'),
          S(['was', 'is', 'will be'], [['yesterday', 'was'], ['now', 'is'], ['tomorrow', 'will be'], ['last week', 'was'], ['at the moment', 'is'], ['next year', 'will be'], ['two days ago', 'was'], ['soon', 'will be']], 'will'),
          P('They {were} here an hour ago.', 'Estaban aquí hace una hora.', 'were|are|will be', 'was'),
          P('Next year she {will be} eighteen.', 'El año que viene cumplirá dieciocho.', 'was|is|will be', 'will'),
          G('Last night the streets {were} empty.', 'Anoche las calles estaban vacías.', 'was'),
          U('The theater is full.', 'pasado', 'The theater was full.', 'El teatro estaba lleno.', 'was'),
          U('The theater is full.', 'futuro', ['The theater will be full.', 'The theater is going to be full.'], 'El teatro estará lleno.', 'will'),
          F('Yesterday she is sad.', 'Yesterday she was sad.', 'Ayer estaba triste.', 'was'),
          O('We were poor but we will be rich.', 'Éramos pobres, pero seremos ricos.', 'will'),
          H('I was nervous, but now I am fine.', 'Estaba nervioso, pero ahora estoy bien.', 'was'),
          T('Ayer hacía frío. Hoy hace calor.', ['Yesterday it was cold. Today it is hot.', 'It was cold yesterday. It is hot today.', 'Yesterday was cold. Today is hot.'], 'was'),
        ],
      },
    ],
  });

  /* ═════════════ ACTO 8 ═════════════ */
  acts.push({
    n: 8, title: 'El verbo que mueve a otros', en: 'be + -ing, can be, have been', art: 'marioneta',
    blurb: 'Detrás del telón, {be} mueve los hilos de otros verbos: [I {am} working], [it can {be}], [I have {been}].',
    scenes: [
      {
        title: 'Está pasando', en: "I'm working", goal: 'Contar lo que ocurre ahora mismo.',
        learn: [
          {
            h: 'Be + verbo en -ing', fig: 'she', v: 'is',
            p: ['Es nuestro «estar + -ando, -iendo»: lo que pasa en este momento.'],
            gloss: [['Está', 'She {is}'], ['cocinando', 'cooking'], ['la cena', 'dinner']],
            bad: ['She cooking dinner.', 'She {is} cooking dinner.'],
          },
          {
            h: 'Todo lo que ya sabes sirve', fig: 'you', v: 'are',
            p: ['Se niega, se pregunta y se pone en pasado como siempre, porque quien cambia es {be}.'],
            ex: [["He {isn't} sleeping.", 'No está durmiendo.'], ['What {are} you doing?', '¿Qué estás haciendo?'], ['I {was} working.', 'Estaba trabajando.']],
          },
        ],
        items: [
          P('I {am} reading a book.', 'Estoy leyendo un libro.', 'am|do|is', 'ing'),
          P('They are {playing} in the park.', 'Están jugando en el parque.', 'playing|play|plays', 'ing'),
          P('What {are} you doing?', '¿Qué estás haciendo?', 'are|do|is', 'ing'),
          F('She cooking dinner.', 'She is cooking dinner.', 'Está preparando la cena.', 'ing'),
          G('It {is} raining.', 'Está lloviendo.', 'ing'),
          O('Leo is talking to the director.', 'Leo está hablando con la directora.', 'ing'),
          F('We are wait for you.', 'We are waiting for you.', 'Te estamos esperando.', 'ing', { why: 'Detrás de {are}, el otro verbo va en [-ing].' }),
          U('He is sleeping.', 'niega', "He isn't sleeping.", 'No está durmiendo.', 'ing'),
          U('They are listening.', 'pregunta', 'Are they listening?', '¿Están escuchando?', 'ing'),
          G('I {was} sleeping when you called.', 'Estaba durmiendo cuando llamaste.', 'ing'),
          H("What's she doing?", '¿Qué está haciendo ella?', 'ing'),
          T('Estoy trabajando.', 'I am working.', 'ing'),
          T('¿Estás estudiando?', 'Are you studying?', 'ing'),
        ],
      },
      {
        title: 'Puede ser, debería ser', en: 'can be, must be, to be', goal: 'Usar {be} detrás de otros verbos.',
        learn: [
          {
            h: 'Después de un modal, {be} a secas', art: 'marioneta', v: 'be',
            p: ['[Can], [must], [should], [might], [would]… Detrás, el verbo no se toca.'],
            ex: [['It can {be} dangerous.', 'Puede ser peligroso.'], ['You must {be} tired.', 'Debes de estar cansado.'], ['You should {be} careful.', 'Deberías tener cuidado.'], ['It would {be} great.', 'Sería genial.']],
          },
          {
            h: 'To be: el infinitivo', fig: 'I', v: 'be',
            p: ['Detrás de [want], [need] o [would like] se usa [to {be}].'],
            ex: [['I want to {be} an actress.', 'Quiero ser actriz.']],
            bad: ['I want be an actress.', 'I want to {be} an actress.'],
          },
        ],
        items: [
          P('It can {be} dangerous.', 'Puede ser peligroso.', 'be|is|to be', 'modal'),
          P('She wants {to be} a pilot.', 'Quiere ser piloto.', 'to be|be|is', 'modal'),
          P('You must {be} tired.', 'Debes de estar cansado.', 'be|are|to be', 'modal'),
          F('He can to be here at six.', 'He can be here at six.', 'Puede estar aquí a las seis.', 'modal'),
          O('You should be more careful.', 'Deberías tener más cuidado.', 'modal'),
          M([['It can be true', 'Puede ser verdad'], ['It must be true', 'Debe de ser verdad'], ["It can't be true", 'No puede ser verdad'], ['It would be true', 'Sería verdad']], 'modal'),
          F('I want be famous.', 'I want to be famous.', 'Quiero ser famoso.', 'modal'),
          G('They might {be} at the theater.', 'Puede que estén en el teatro.', 'modal'),
          P('It {would be} a good idea.', 'Sería una buena idea.', 'would be|would is|will be', 'modal'),
          H('To be or not to be, that is the question.', 'Ser o no ser, esa es la cuestión.', 'modal', { fig: 'I' }),
          T('No puede ser.', ["It can't be.", "This can't be.", "That can't be."], 'modal'),
          T('Quiero ser libre.', 'I want to be free.', 'modal'),
        ],
      },
      {
        title: '¡Silencio, por favor!', en: "Be quiet! Don't be late!", goal: 'Dar órdenes, consejos y ánimos.',
        learn: [
          {
            h: 'Empieza por {Be}', fig: 'he', v: 'be',
            p: ['Para pedir a alguien que sea o esté de una forma, la frase empieza por {Be}. Es el único caso en que el sujeto desaparece.'],
            ex: [['{Be} quiet!', '¡Silencio!'], ['{Be} careful!', '¡Ten cuidado!'], ["Let's {be} honest.", 'Seamos sinceros.']],
          },
          {
            h: "Don't be: la excepción", fig: 'she', v: 'be',
            p: ["Aquí {be} sí acepta la ayuda de [do]. Para prohibir se dice siempre [don't {be}]."],
            ex: [["Don't {be} late.", 'No llegues tarde.'], ["Don't {be} afraid.", 'No tengas miedo.']],
          },
        ],
        items: [
          P('{Be} careful!', '¡Ten cuidado!', 'Be|Are|Have', 'modal'),
          P("{Don't be} late.", 'No llegues tarde.', "Don't be|Not be|Aren't", 'modal', { why: "Para prohibir se dice siempre [Don't {be}…]." }),
          P("Let's {be} honest.", 'Seamos sinceros.', 'be|are|to be', 'modal'),
          M([['Be quiet!', '¡Silencio!'], ['Be careful!', '¡Cuidado!'], ['Be patient!', '¡Ten paciencia!'], ['Be yourself!', '¡Sé tú mismo!'], ['Be brave!', '¡Sé valiente!']], 'modal'),
          F('Are quiet, please!', 'Be quiet, please!', '¡Silencio, por favor!', 'modal'),
          F('Not be sad.', "Don't be sad.", 'No estés triste.', 'modal', { why: "Para prohibir: [Don't {be}…]." }),
          O("Don't be afraid of the dark.", 'No tengas miedo a la oscuridad.', 'modal'),
          G('Please {be} on time.', 'Por favor, sé puntual.', 'modal'),
          U('Be nervous.', 'niega', "Don't be nervous.", 'No estés nervioso.', 'modal'),
          H('Be ready at eight.', 'Estén listos a las ocho.', 'modal'),
          T('¡Ten paciencia!', 'Be patient!', 'modal'),
          T('No seas tonto.', ["Don't be silly.", "Don't be stupid.", "Don't be a fool."], 'modal'),
        ],
      },
      {
        title: 'He estado, llevo aquí', en: 'I have been, she has been', goal: 'Unir el pasado con el presente.',
        learn: [
          {
            h: 'Been: he sido, he estado', fig: 'we', v: 'be',
            p: ['Se forma con [have] o [has] y {been}. [Has] es para [he], [she], [it].'],
            ex: [['I have {been} sick.', 'He estado enfermo.'], ['She has {been} to Japan.', 'Ha estado en Japón.']],
            tip: 'Para viajes de ida y vuelta se dice [been to], no [been in].',
          },
          {
            h: 'Llevo tres años aquí', fig: 'I', v: 'be',
            p: ['Lo que empezó antes y sigue ahora va con [have {been}]. En español usamos el presente, y de ahí viene el error.'],
            gloss: [['Llevo aquí', 'I have {been} here'], ['tres años', 'for three years']],
            cols: ['Palabra', 'Acompaña a', 'Ejemplo'],
            rows: [['[for]', 'una duración', '[for two hours]'], ['[since]', 'el momento de inicio', '[since Monday]']],
            bad: ['I am here since 2020.', 'I have {been} here since 2020.'],
          },
        ],
        items: [
          P('I {have been} very busy.', 'He estado muy ocupado.', 'have been|am been|has been', 'been'),
          P('She {has} been to Canada twice.', 'Ha estado en Canadá dos veces.', 'has|have|is', 'been'),
          P('We have been here {for} two hours.', 'Llevamos aquí dos horas.', 'for|since|ago', 'been'),
          P('He has been sick {since} Monday.', 'Está enfermo desde el lunes.', 'since|for|from', 'been'),
          F('I am here since 2020.', 'I have been here since 2020.', 'Estoy aquí desde 2020.', 'been'),
          O('Have you ever been to New York?', '¿Has estado alguna vez en Nueva York?', 'been'),
          F('They has been friends for years.', 'They have been friends for years.', 'Son amigos desde hace años.', 'been'),
          U('She has been sad.', 'niega', "She hasn't been sad.", 'No ha estado triste.', 'been'),
          G('Where have you {been}?', '¿Dónde has estado?', 'been'),
          H("It's been a great season.", 'Ha sido una gran temporada.', 'been'),
          T('He estado enferma.', ['I have been sick.', 'I have been ill.'], 'been'),
          T('¿Has estado en Londres?', ['Have you been to London?', 'Have you ever been to London?', 'Have you been in London?'], 'been'),
        ],
      },
    ],
  });

  /* ═════════════ Índice ═════════════ */
  const items = {}, scenes = {}, order = [];
  acts.forEach((act) => {
    act.id = 'acto-' + act.n;
    act.scenes.forEach((sc, i) => {
      sc.id = `a${act.n}e${i + 1}`;
      sc.n = i + 1;
      sc.act = act;
      scenes[sc.id] = sc;
      order.push(sc);
      sc.items.forEach((it, j) => {
        it.id = `${sc.id}.${j + 1}`;
        it.scene = sc.id;
        items[it.id] = it;
      });
    });
  });

  /* Vocabulario inglés del curso: evita aceptar como errata una palabra real */
  let words = null;
  Bis.vocab = () => {
    if (words) return words;
    words = new Set('their there they this that these those his her hers him them tried tired angry hungry where were wear quiet quite then than live leave life walk work word'.split(' '));
    const eat = (s) => Bis.grader.rawWords(Bis.plain(s)).forEach((w) => words.add(w.toLowerCase()));
    Object.values(items).forEach((it) => {
      [it.s, it.q, it.from, ...(it.a || []), ...(it.o || [])].filter(Boolean).forEach(eat);
      (it.pairs || []).forEach((p) => eat(p[0]));
      (it.words || []).forEach((p) => eat(p[0]));
    });
    return words;
  };

  Object.assign(Bis.course, {
    items, scenes, order,
    item: (id) => items[id],
    scene: (id) => scenes[id],
    act: (n) => acts[n - 1],
    after: (sc) => order[order.indexOf(sc) + 1] || null,
    bySkill: (k) => Object.values(items).filter((it) => it.k === k),
  });
})();
