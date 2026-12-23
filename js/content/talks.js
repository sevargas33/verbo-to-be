/* Bis · Diálogos con ramas
   Cada nodo es una réplica del otro personaje y espera la tuya:
     opts   [frase, destino]            respuesta válida: lleva a otro nodo
            [frase, null, explicación]  error típico: se explica y se vuelve a intentar
     write  { ask, a, go, re }          la escribes tú (re: patrón libre, para nombres propios)
     end    título del final */
(function () {
  'use strict';
  const Bis = window.Bis;

  Bis.talks = [
    {
      id: 'aduana', title: 'En la aduana', en: 'Passport control', act: 2, fig: 'he', name: 'Officer', role: 'El agente',
      place: 'Aeropuerto, nueve de la mañana', intro: 'Acabas de aterrizar en Londres. Un agente mira tu pasaporte y te hace unas preguntas.',
      start: 'a',
      nodes: {
        a: { en: 'Good morning. Where are you from?', es: 'Buenos días. ¿De dónde es usted?', opts: [
          ["I'm from Colombia.", 'b'], ["I'm Mexican.", 'b'],
          ['I have from Colombia.', null, "El origen va con {be}: [I{'m} from Colombia]."]] },
        b: { en: 'Welcome. Are you here on business?', es: 'Le damos la bienvenida. ¿Viene por trabajo?', opts: [
          ["No, I'm not. I'm on vacation.", 'c1'], ["Yes, I am. I'm here for a meeting.", 'c2'],
          ["No, I amn't. I'm on vacation.", null, "Con [I] solo hay una forma de contraer la negativa: [I{'m} not]."]] },
        c1: { en: 'Very nice. Is this your first time in London?', es: 'Qué bien. ¿Es su primera vez en Londres?', opts: [
          ['Yes, it is.', 'd'], ["No, it isn't. London is my favorite city.", 'd2'],
          ['Yes, is.', null, 'Falta el sujeto. La respuesta corta completa es [Yes, it {is}].']] },
        c2: { en: "I see. What's your job?", es: 'Ya veo. ¿A qué se dedica?', opts: [
          ["I'm an engineer.", 'd'], ["I'm a teacher.", 'd'],
          ["I'm engineer.", null, "Las profesiones llevan artículo: [I{'m} an engineer]."]] },
        d: { en: 'Good. And where is your hotel?', es: 'Bien. ¿Y dónde está su hotel?', write: {
          ask: 'Di que está en el centro. (centro = center)', a: ['It is in the center.', 'My hotel is in the center.', 'The hotel is in the center.', 'It is in the city center.'], go: 'e' } },
        d2: { en: "It's my favorite city too! And where is your hotel?", es: '¡También es mi ciudad favorita! ¿Y dónde está su hotel?', write: {
          ask: 'Di que está en el centro. (centro = center)', a: ['It is in the center.', 'My hotel is in the center.', 'The hotel is in the center.', 'It is in the city center.'], go: 'e' } },
        e: { en: 'One last question. Is that your suitcase?', es: 'Una última pregunta. ¿Esa maleta es suya?', opts: [
          ['Yes, it is.', 'f'], ["No, it isn't. My suitcase is black.", 'g'],
          ["Yes, it's.", null, 'Al final de la frase no se contrae: [Yes, it {is}].']] },
        g: { en: 'Oh! Then whose suitcase is this?', es: '¡Vaya! Entonces, ¿de quién es esta maleta?', opts: [
          ["I'm not sure. It isn't mine.", 'f2'], ["Maybe it's that man's suitcase.", 'f2'],
          ['No is mine.', null, "Falta el sujeto, y se niega con [not]: [It {isn't} mine]."]] },
        f: { en: "Thank you. Everything is OK. Be careful: it's raining!", es: 'Gracias. Todo está en orden. Cuidado: ¡está lloviendo!', end: 'Estás dentro' },
        f2: { en: "Sir! Excuse me! Is this yours? … Thank you for your help. You're free to go.", es: '¡Señor! ¡Disculpe! ¿Es suya? … Gracias por su ayuda. Puede pasar.', end: 'Maleta devuelta, pasaporte sellado' },
      },
    },
    {
      id: 'clase', title: 'El primer día', en: 'First day of class', act: 3, fig: 'we', name: 'Emma', role: 'Tu compañera',
      place: 'Un aula, cinco minutos antes de empezar', intro: 'Es tu primer día en una escuela nueva. Una chica se acerca a tu mesa.',
      start: 'a',
      nodes: {
        a: { en: 'Hi! Is this seat free?', es: '¡Hola! ¿Está libre este asiento?', opts: [
          ['Yes, it is.', 'b'], ["Sorry, it isn't. But that seat is free.", 'b2'],
          ['Yes, is free.', null, 'En inglés el sujeto no se omite: [Yes, it {is} free].']] },
        b: { en: "Thanks! I'm Emma. What's your name?", es: '¡Gracias! Soy Emma. ¿Cómo te llamas?', write: {
          ask: 'Preséntate con tu nombre.', a: ['My name is Alex.', 'I am Alex.'], re: '^(hi |hello )?(i am|my name is) [a-záéíóúñü]+( [a-záéíóúñü]+)*$', go: 'c' } },
        b2: { en: "Oh, great! It's next to you. I'm Emma. What's your name?", es: '¡Ah, genial! Está a tu lado. Soy Emma. ¿Cómo te llamas?', write: {
          ask: 'Preséntate con tu nombre.', a: ['My name is Alex.', 'I am Alex.'], re: '^(hi |hello )?(i am|my name is) [a-záéíóúñü]+( [a-záéíóúñü]+)*$', go: 'c' } },
        c: { en: 'Nice to meet you! Are you nervous?', es: '¡Encantada! ¿Tienes nervios?', opts: [
          ["Yes, I am. It's my first day.", 'd1'], ["No, I'm not. And you?", 'd2'],
          ['Yes, I have nervous.', null, "Los estados de ánimo van con {be}: [I{'m} nervous]."]] },
        d1: { en: "It's my first day too! Who is our teacher?", es: '¡También es mi primer día! ¿Quién es nuestra profesora?', opts: [
          ["She's the tall woman near the door.", 'e'], ["I'm not sure.", 'e2'],
          ['Is the woman near the door.', null, 'Falta el sujeto: [She {is} the woman near the door].']] },
        d2: { en: "A little. I'm always nervous on the first day. Who is our teacher?", es: 'Un poco. Siempre me pongo nerviosa el primer día. ¿Quién es nuestra profesora?', opts: [
          ["She's the tall woman near the door.", 'e'], ["I'm not sure.", 'e2'],
          ['Is the woman near the door.', null, 'Falta el sujeto: [She {is} the woman near the door].']] },
        e: { en: 'Oh, I see her. Is she nice?', es: 'Ah, ya la veo. ¿Es simpática?', write: { ask: 'Responde que sí, con la respuesta corta.', a: ['Yes, she is.'], go: 'f' } },
        e2: { en: "I think she's that woman near the door. Is she nice?", es: 'Creo que es esa mujer que está cerca de la puerta. ¿Es simpática?', write: { ask: 'Responde que sí, con la respuesta corta.', a: ['Yes, she is.'], go: 'f' } },
        f: { en: 'Perfect. What time is the break?', es: 'Perfecto. ¿A qué hora es el descanso?', opts: [
          ["It's at eleven.", 'g'], ["It's at half past ten.", 'g'],
          ['Is at eleven.', null, "Para la hora hace falta [it]: [It{'s} at eleven]."]] },
        g: { en: "Good, I'm hungry already! Your turn. Ask me something.", es: 'Bien, ¡ya tengo hambre! Te toca. Pregúntame algo.', write: {
          ask: 'Pregúntale de dónde es.', a: ['Where are you from?'], go: 'h' } },
        h: { en: "I'm from Ireland, but my parents are from Peru. Look, the class is starting!", es: 'Soy de Irlanda, pero mis padres son de Perú. ¡Mira, empieza la clase!', end: 'Ya tienes una amiga en clase' },
      },
    },
    {
      id: 'cafe', title: 'Un café con Leo', en: 'Coffee with Leo', act: 4, fig: 'I', name: 'Leo', role: 'Un amigo de Ana',
      place: 'La cafetería del teatro', intro: 'Una amiga en común los ha citado. Leo ya está sentado cuando llegas.',
      start: 'a',
      nodes: {
        a: { en: "Hi! Are you Ana's friend?", es: '¡Hola! ¿Tú eres de los amigos de Ana?', opts: [
          ['Yes, I am. Nice to meet you!', 'b'], ['Yes! And you are Leo, right?', 'b'],
          ["Yes, I'm!", null, 'Al final de la frase no se contrae: [Yes, I {am}!]']] },
        b: { en: "I'm Leo. I'm an actor. What about you? What's your job?", es: 'Soy Leo. Soy actor. ¿Y tú? ¿A qué te dedicas?', opts: [
          ["I'm a nurse.", 'c1'], ["I'm a student.", 'c2'],
          ["I'm nurse.", null, "Falta el artículo: [I{'m} a nurse]."]] },
        c1: { en: "A nurse! That's a hard job. Are you hungry?", es: '¡Enfermería! Es un trabajo duro. ¿Tienes hambre?', opts: [
          ["Yes, I am! I'm very hungry.", 'd1'], ["No, I'm not, but I'm thirsty.", 'd2'],
          ['Yes, I have hungry.', null, "El hambre no se tiene, se está: [I{'m} hungry]."]] },
        c2: { en: "A student! You're lucky. Are you hungry?", es: '¡Estudiante! Qué suerte tienes. ¿Tienes hambre?', opts: [
          ["Yes, I am! I'm very hungry.", 'd1'], ["No, I'm not, but I'm thirsty.", 'd2'],
          ['Yes, I have hungry.', null, "El hambre no se tiene, se está: [I{'m} hungry]."]] },
        d1: { en: 'Me too. The sandwiches here are very good.', es: 'Yo también. Los sándwiches de aquí son muy buenos.', write: {
          ask: 'Pregunta cuánto cuestan.', a: ['How much are they?', 'How much are the sandwiches?'], go: 'e' } },
        d2: { en: 'The lemonade here is very good.', es: 'La limonada de aquí es muy buena.', write: {
          ask: 'Pregunta cuánto cuesta.', a: ['How much is it?', 'How much is the lemonade?'], go: 'e' } },
        e: { en: "Five dollars. But don't worry, it's on me.", es: 'Cinco dólares. Pero no te preocupes, invito yo.', opts: [
          ["You're very kind.", 'f1'], ['Are you sure?', 'f2'],
          ['You is very kind.', null, "Con [you] siempre va {are}: [You{'re} very kind]."]] },
        f1: { en: "It's nothing. So, are you free on Friday? It's opening night!", es: 'No es nada. Oye, ¿estás libre el viernes? ¡Es la noche del estreno!', opts: [
          ['Yes, I am! What time is it?', 'g1'], ["I'm not sure. Is the theater far?", 'g2'],
          ['Yes, am free!', null, "Falta el sujeto: [Yes, I{'m} free!]"]] },
        f2: { en: "Yes, I'm sure! So, are you free on Friday? It's opening night!", es: '¡Segurísimo! Oye, ¿estás libre el viernes? ¡Es la noche del estreno!', opts: [
          ['Yes, I am! What time is it?', 'g1'], ["I'm not sure. Is the theater far?", 'g2'],
          ['Yes, am free!', null, "Falta el sujeto: [Yes, I{'m} free!]"]] },
        g1: { en: "It's at eight. You're my guest!", es: 'Es a las ocho. ¡Vienes como mi invitado!', end: 'Tienes entrada para el estreno' },
        g2: { en: "It isn't far. It's behind you!", es: 'No está lejos. ¡Está detrás de ti!', end: 'El teatro estaba más cerca de lo que creías' },
      },
    },
    {
      id: 'medico', title: 'En la consulta', en: "At the doctor's", act: 4, fig: 'she', name: 'Doctor', role: 'La médica',
      place: 'Consulta número tres', intro: 'No te encuentras bien. La médica te hace pasar.',
      start: 'a',
      nodes: {
        a: { en: "Hello, come in. What's the problem?", es: 'Hola, pase. ¿Qué le ocurre?', opts: [
          ["I'm sick. I'm very tired.", 'b'], ["I'm hot, and then I'm cold.", 'b'],
          ['I have sick.', null, "«Estar enfermo» es [to {be} sick]: [I{'m} sick]."]] },
        b: { en: "I see. Let's start with your age. How old are you?", es: 'Entiendo. Empecemos por la edad. ¿Cuántos años tiene?', write: {
          ask: 'Di que tienes 30 años.', a: ['I am 30 years old.', 'I am 30.'], go: 'c' } },
        c: { en: 'Are you cold now?', es: '¿Tiene frío ahora?', opts: [
          ["Yes, I am. I'm very cold.", 'd'], ["No, I'm not. I'm hot.", 'd'],
          ['Yes, I have cold.', null, "El frío no se tiene, se está: [I{'m} cold]."]] },
        d: { en: 'How long have you been sick?', es: '¿Cuánto tiempo lleva así?', opts: [
          ["I've been sick for three days.", 'e'], ["I've been sick since Monday.", 'e'],
          ['I am sick since Monday.', null, "Empezó el lunes y sigue ahora: [I{'ve been} sick since Monday]."]] },
        e: { en: 'Open your mouth, please… Your throat is very red. Are you allergic to anything?', es: 'Abra la boca, por favor… Tiene la garganta muy roja. ¿Tiene alergia a algo?', opts: [
          ["No, I'm not.", 'f1'], ["Yes, I am. I'm allergic to penicillin.", 'f2'],
          ['No, I not.', null, "Falta el verbo: [No, I{'m} not]."]] },
        f1: { en: "Good. It isn't serious. You'll be fine in a few days.", es: 'Bien. No es grave. Estará bien en unos días.', write: {
          ask: 'Pregunta si es contagioso. (contagioso = contagious)', a: ['Is it contagious?', 'Am I contagious?'], go: 'g' } },
        f2: { en: "Good to know. This medicine is safe for you. It isn't serious.", es: 'Es bueno saberlo. Esta medicina es segura para usted. No es grave.', write: {
          ask: 'Pregunta si es contagioso. (contagioso = contagious)', a: ['Is it contagious?', 'Am I contagious?'], go: 'g' } },
        g: { en: 'Yes, a little. Stay at home, drink water and be patient!', es: 'Sí, un poco. Quédese en casa, beba agua y ¡tenga paciencia!', end: 'En unos días, como nuevo' },
      },
    },
    {
      id: 'ciudad', title: 'Sin batería en la ciudad', en: 'Lost in the city', act: 5, fig: 'you', name: 'Local', role: 'Alguien del barrio',
      place: 'Una esquina cualquiera, domingo por la tarde', intro: 'Tu teléfono está muerto y no encuentras la estación. Alguien te ve mirar a todas partes.',
      start: 'a',
      nodes: {
        a: { en: 'Hello! Are you lost?', es: '¡Hola! ¿Te has perdido?', opts: [
          ['Yes, I am. Where is the station?', 'b'], ['Yes, I am. Is there a station near here?', 'b'],
          ['Yes, I am. Where the station is?', null, 'En la pregunta el verbo se adelanta: [Where {is} the station?]']] },
        b: { en: "The station? It's very far from here.", es: '¿La estación? Está muy lejos de aquí.', write: {
          ask: 'Pregunta si hay taxis cerca de aquí.', a: ['Are there any taxis near here?', 'Are there taxis near here?', 'Is there a taxi near here?', 'Are there any taxis nearby?', 'Are there taxis nearby?', 'Is there a taxi nearby?'], go: 'c' } },
        c: { en: "Not on Sundays. But there's a bus stop next to the bank.", es: 'Los domingos no. Pero hay una parada de autobús junto al banco.', opts: [
          ['Where is the bank?', 'd'], ['Is the bank on this street?', 'd'],
          ['Is there the bank where?', null, 'Primero la palabra de pregunta, luego el verbo: [Where {is} the bank?]']] },
        d: { en: "It's on the left, after the museum. There are two banks. It's the small one.", es: 'Está a la izquierda, después del museo. Hay dos bancos. Es el pequeño.', opts: [
          ['Thank you! Is it far?', 'e1'], ['Thank you! How far is it?', 'e2'],
          ['Thank you! Has it far?', null, 'La distancia va con {be}: [{Is} it far?]']] },
        e1: { en: "No, it isn't. It's five minutes from here.", es: 'No. Está a cinco minutos de aquí.', opts: [
          ["Perfect. Is there a café near the museum? I'm hungry.", 'f1'], ["Perfect. I'm in a hurry!", 'f2'],
          ['Perfect. I have hurry!', null, "«Tener prisa» es [to {be} in a hurry]: [I{'m} in a hurry]."]] },
        e2: { en: "It's four hundred meters. It's five minutes from here.", es: 'Está a cuatrocientos metros. Son cinco minutos.', opts: [
          ["Perfect. Is there a café near the museum? I'm hungry.", 'f1'], ["Perfect. I'm in a hurry!", 'f2'],
          ['Perfect. I have hurry!', null, "«Tener prisa» es [to {be} in a hurry]: [I{'m} in a hurry]."]] },
        f1: { en: 'Yes! There is a lovely café in the museum. The cakes are fantastic.', es: '¡Sí! Hay una cafetería encantadora en el museo. Los pasteles son fantásticos.', write: {
          ask: 'Di que es una buena idea.', a: ['That is a good idea.', 'It is a good idea.', 'This is a good idea.'], go: 'g1' } },
        f2: { en: 'Then be quick! The next bus is at five.', es: '¡Entonces date prisa! El próximo autobús es a las cinco.', write: {
          ask: 'Pregunta qué hora es.', a: ['What time is it?', 'What is the time?', 'What time is it now?'], go: 'g2' } },
        g1: { en: 'Enjoy your cake. And welcome to the city!', es: 'Disfruta del pastel. ¡Y te doy la bienvenida a la ciudad!', end: 'Merienda y autobús' },
        g2: { en: "It's ten to five. You aren't late, but run!", es: 'Son las cinco menos diez. No llegas tarde, ¡pero corre!', end: 'Autobús por los pelos' },
      },
    },
    {
      id: 'entrevista', title: 'La entrevista', en: 'The job interview', act: 6, fig: 'you', name: 'Nora', role: 'La directora',
      place: 'La oficina del teatro', intro: 'El teatro busca a alguien para la taquilla. La directora mira tu currículum.',
      start: 'a',
      nodes: {
        a: { en: 'Good morning. Was it easy to find the theater?', es: 'Buenos días. ¿Fue fácil encontrar el teatro?', opts: [
          ['Yes, it was. I was here last week.', 'b'], ["No, it wasn't. There were a lot of people in the street.", 'b'],
          ['Yes, it were.', null, 'Con [it] va {was}: [Yes, it {was}].']] },
        b: { en: 'Good. Tell me about you. Where were you born?', es: 'Bien. Hábleme de usted. ¿Dónde nació?', write: {
          ask: 'Di que naciste en Lima.', a: ['I was born in Lima.'], go: 'c' } },
        c: { en: 'And what was your last job?', es: '¿Y cuál fue su último trabajo?', opts: [
          ['I was a waiter in a hotel.', 'd1'], ['I was a teacher for two years.', 'd2'],
          ['I was waiter in a hotel.', null, 'También en pasado, las profesiones llevan artículo: [I {was} a waiter].']] },
        d1: { en: 'Interesting! Was it difficult?', es: '¡Interesante! ¿Era difícil?', opts: [
          ['Yes, it was. The days were very long.', 'e'], ["No, it wasn't. My boss was great.", 'e'],
          ['Yes, was very difficult.', null, 'Falta el sujeto: [Yes, it {was} very difficult].']] },
        d2: { en: 'Interesting! Were your students nice?', es: '¡Interesante! ¿Eran simpáticos sus alumnos?', opts: [
          ['Yes, they were. They were very funny.', 'e'], ["Some of them weren't easy!", 'e'],
          ['Yes, they was.', null, 'Con [they] va {were}: [Yes, they {were}].']] },
        e: { en: "Why aren't you there now?", es: '¿Por qué ya no está allí?', opts: [
          ['It was a temporary job.', 'f'], ['It was very far from my house.', 'f'],
          ['Because was temporary.', null, 'Falta el sujeto: [Because it {was} temporary].']] },
        f: { en: 'I understand. There were ten people here yesterday. Why are you the right person?', es: 'Entiendo. Ayer hubo aquí diez personas. ¿Por qué es usted la persona adecuada?', opts: [
          ["Because I'm punctual and I'm never tired.", 'g1'], ['Because I was born for the theater!', 'g2'],
          ['Because I have punctual.', null, "Los adjetivos van con {be}: [I{'m} punctual]."]] },
        g1: { en: "Punctual! That's important here. Now it's your turn: ask me a question.", es: '¡Puntual! Eso aquí es importante. Ahora le toca a usted: hágame una pregunta.', write: {
          ask: 'Pregúntale cómo fue su primer día.', a: ['How was your first day?', 'How was your first day here?', 'What was your first day like?'], go: 'h' } },
        g2: { en: "Ha! I like that. Now it's your turn: ask me a question.", es: '¡Ja! Me gusta. Ahora le toca a usted: hágame una pregunta.', write: {
          ask: 'Pregúntale cómo fue su primer día.', a: ['How was your first day?', 'How was your first day here?', 'What was your first day like?'], go: 'h' } },
        h: { en: 'It was a disaster! The lights were off and the king was asleep. Welcome to the company!', es: '¡Fue un desastre! Las luces estaban apagadas y el rey, dormido. ¡Le damos la bienvenida a la compañía!', end: 'El puesto es tuyo' },
      },
    },
    {
      id: 'sabado', title: 'Planes para el sábado', en: 'Plans for Saturday', act: 7, fig: 'he', name: 'Omar', role: 'Un amigo, al teléfono',
      place: 'Suena el teléfono, jueves por la noche', intro: 'Omar prepara algo para el fin de semana y quiere contar contigo.',
      start: 'a',
      nodes: {
        a: { en: "Hi, it's Omar! Are you busy on Saturday?", es: '¡Hola, soy Omar! ¿Tienes algo el sábado?', opts: [
          ["No, I'm not. Why?", 'b'], ["I'm not sure. What's the plan?", 'b'],
          ["No, I don't busy.", null, "{Be} se niega solo, sin [don't]: [No, I{'m} not busy]."]] },
        b: { en: "There's going to be a party at my house!", es: '¡Va a haber una fiesta en mi casa!', opts: [
          ['Great! What time will it be?', 'c1'], ['Great! Who is going to be there?', 'c2'],
          ['Great! What time it will be?', null, 'En la pregunta se adelanta [will]: [What time will it {be}?]']] },
        c1: { en: "It'll be at nine. Will you be on time?", es: 'Será a las nueve. ¿Llegarás a tiempo?', write: {
          ask: 'Di que llegarás un poco tarde. (un poco = a little)', a: ['I will be a little late.', 'I am going to be a little late.', 'No, I will be a little late.', 'I will be a bit late.'], go: 'd' } },
        c2: { en: "Everybody! Marta, Leo, the neighbors… It'll be at nine. Will you be on time?", es: '¡Todo el mundo! Marta, Leo, los vecinos… Será a las nueve. ¿Llegarás a tiempo?', write: {
          ask: 'Di que llegarás un poco tarde. (un poco = a little)', a: ['I will be a little late.', 'I am going to be a little late.', 'No, I will be a little late.', 'I will be a bit late.'], go: 'd' } },
        d: { en: 'No problem. Will you be hungry? There will be pizza.', es: 'No hay problema. ¿Tendrás hambre? Habrá pizza.', opts: [
          ["Yes, I will. I'll be very hungry!", 'e'], ["No, I won't, but thank you.", 'e'],
          ["Yes, I'll.", null, 'Al final de la frase no se contrae: [Yes, I will].']] },
        e: { en: 'Oh, one thing. My dog will be there. Are you afraid of dogs?', es: 'Ah, una cosa. Mi perro estará allí. ¿Te dan miedo los perros?', opts: [
          ["No, I'm not. Dogs are great!", 'f1'], ['Yes, I am! Is he big?', 'f2'],
          ['Yes, I have afraid.', null, "El miedo no se tiene, se está: [I{'m} afraid]."]] },
        f1: { en: "Then he's going to be your best friend.", es: 'Entonces va a ser tu mejor amigo.', write: {
          ask: 'Pregunta si hará frío.', a: ['Will it be cold?', 'Is it going to be cold?'], go: 'g' } },
        f2: { en: "He's very big, but he's a baby. He won't be a problem.", es: 'Es muy grande, pero es un bebé. No será un problema.', write: {
          ask: 'Pregunta si hará frío.', a: ['Will it be cold?', 'Is it going to be cold?'], go: 'g' } },
        g: { en: "Yes, it will. The party is going to be in the garden! See you on Saturday.", es: 'Sí. ¡La fiesta va a ser en el jardín! Nos vemos el sábado.', end: 'Apuntado: sábado, nueve y un poco' },
      },
    },
    {
      id: 'estreno', title: 'Cinco minutos para el estreno', en: 'Opening night', act: 8, fig: 'she', name: 'Marta', role: 'La reina',
      place: 'Entre bastidores, ocho menos cinco', intro: 'El telón sube en cinco minutos y Marta, que hace de reina, te busca por todas partes.',
      start: 'a',
      nodes: {
        a: { en: "There you are! We're waiting for you. Where have you been?", es: '¡Por fin! Te estamos esperando. ¿Dónde has estado?', opts: [
          ["Sorry! I've been in the café.", 'b1'], ["I've been here for an hour!", 'b2'],
          ['I am here since an hour.', null, "Empezó antes y sigue ahora: [I{'ve been} here for an hour]."]] },
        b1: { en: "In the café! The play is starting in five minutes!", es: '¡En la cafetería! ¡La obra empieza en cinco minutos!', write: {
          ask: 'Dile que no se ponga nerviosa.', a: ["Don't be nervous.", 'You should not be nervous.', 'Be calm.'], go: 'c' } },
        b2: { en: "Really? It's so dark back here! The play is starting in five minutes!", es: '¿De verdad? ¡Está tan oscuro aquí atrás! ¡La obra empieza en cinco minutos!', write: {
          ask: 'Dile que no se ponga nerviosa.', a: ["Don't be nervous.", 'You should not be nervous.', 'Be calm.'], go: 'c' } },
        c: { en: "I'm not nervous. I'm… OK, I am nervous. What is Leo doing?", es: 'No estoy nerviosa. Estoy… Vale, estoy nerviosa. ¿Qué está haciendo Leo?', opts: [
          ["He's talking to the cat.", 'd1'], ["He's sleeping!", 'd2'],
          ['He talking to the cat.', null, "Sin {be}, la forma en [-ing] se queda sin verbo: [He{'s} talking]."]] },
        d1: { en: 'To the cat? Be serious!', es: '¿Con la gata? ¡Ponte serio!', opts: [
          ["I'm being serious!", 'e'], ["It's true! Look!", 'e'],
          ['I not am joking!', null, "[Not] va detrás del verbo: [I{'m} not joking!]"]] },
        d2: { en: "Sleeping? It can't be!", es: '¿Durmiendo? ¡No puede ser!', opts: [
          ["I'm not joking!", 'e'], ["It's true! Look!", 'e'],
          ['I not am joking!', null, "[Not] va detrás del verbo: [I{'m} not joking!]"]] },
        e: { en: 'Shh! The audience is quiet. Is the curtain moving?', es: '¡Shh! El público está en silencio. ¿Se está moviendo el telón?', write: {
          ask: 'Responde que sí, con la respuesta corta.', a: ['Yes, it is.'], go: 'f' } },
        f: { en: 'I want to be brave. Say something nice!', es: 'Quiero ser valiente. ¡Dime algo bonito!', opts: [
          ["You're going to be fantastic.", 'g'], ["You've been great all week.", 'g'],
          ['You will are fantastic.', null, "Después de [will], el verbo es siempre {be}: [You{'ll be} fantastic]."]] },
        g: { en: "Thank you. You're always so kind. Now be quiet… It's time!", es: 'Gracias. Siempre eres muy amable. Ahora, silencio… ¡Es la hora!', end: 'Arriba el telón' },
      },
    },
  ];

  /* Escenarios para improvisar con Claude */
  Bis.improv = [
    { id: 'taxi', title: 'En un taxi', fig: 'he', name: 'Taxi driver', who: 'a cheerful taxi driver taking the learner from the airport to the hotel', first: 'Hello! Welcome to the city. Where are you from?', first_es: '¡Hola! Bienvenido a la ciudad. ¿De dónde eres?' },
    { id: 'tienda', title: 'En una tienda de ropa', fig: 'you', name: 'Shop assistant', who: 'a friendly shop assistant in a clothes shop helping the learner find a coat', first: 'Hi there! Is it for you, or is it a present?', first_es: '¡Hola! ¿Es para ti o es un regalo?' },
    { id: 'vecina', title: 'Con la vecina nueva', fig: 'she', name: 'Neighbor', who: 'a new neighbor who has just moved in and is curious about the building and the people in it', first: "Hello! I'm your new neighbor. Are you from this building?", first_es: '¡Hola! Soy tu nueva vecina. ¿Eres de este edificio?' },
    { id: 'fantasma', title: 'Con el fantasma del teatro', fig: 'I', name: 'Ghost', who: 'a polite, slightly dramatic ghost who has been in this old theater for three hundred years and is happy to finally have company', first: "Good evening. Don't be afraid. Are you… alive?", first_es: 'Buenas noches. No tengas miedo. ¿Estás… vivo?' },
    { id: 'gata', title: 'Con la gata', fig: 'it', name: 'Cat', who: 'a proud talking theater cat who thinks she is the real star of the show', first: "Oh, it's you. I'm the star of this theater. Who are you?", first_es: 'Ah, eres tú. Yo soy la estrella de este teatro. ¿Quién eres?' },
  ];
})();
