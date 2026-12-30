/* Mi Inglés de Reparto · guiones de Radio Reparto. Un programa cada 2 lecciones (10 días).
   Cada bloque tiene como mucho DOS voces (es el límite de las voces naturales de Gemini).
   Línea: [quién, texto]. Todo es español salvo lo que va entre *asteriscos*, que se lee en inglés.
   ronda: [[quién pregunta, quién contesta], [español, inglés]…]: tras el español hay una pausa para que contestes tú.
   Quién: M = Marta, la profe · B = Bob, el robot · L = Leo */
window.RADIO = [
{ n: 1, titulo: 'Bob sale de la caja', dias: [1, 10], bloques: [
  { t: '👋 Saludo', l: [
    ['M', '¡Buenos días, repartidores! Esto es Radio Reparto, la radio que te enseña inglés mientras los paquetes esperan. Yo soy Marta, y hoy me acompaña un robot.'],
    ['B', '*Good morning! My name is Bob.* Hola. Hablo español muy bien. Un poco. Regular.'],
    ['M', 'Bob, tú vivías dentro de una caja.'],
    ['B', '*Yes. A very big box. It was dark.*'],
    ['M', 'Dice que estaba oscuro. Hoy repasamos los días uno a diez: la historia, las palabras que se escapan y una gramática que lo ordena todo. Y después, la ronda rápida: yo digo una frase en español y tú la dices en inglés antes que Bob.'],
    ['B', '*I am very fast.*'],
    ['M', 'Muy rápido, dice. Ya veremos. Contesta en voz alta, aunque te equivoques. ¡Empezamos!'] ] },
  { t: '📖 La historia hasta ahora', l: [
    ['M', 'Leo es repartidor. Un día lleva una caja enorme a la señora Brown. *A very big box.* Y la caja se mueve.'],
    ['B', '*The box is moving!* Era yo.'],
    ['M', 'Pero la señora Brown solo había pedido un libro. *I only ordered a book.* Fíjate: en inglés, *only* va delante del verbo. Solo pedí un libro: *I only ordered a book.*'],
    ['B', '*And her husband is on the fifth floor. He is locked in.*'],
    ['M', 'Su marido está encerrado en el quinto piso, porque su llave está dentro de su propio paquete. *My key is in the box.* Hay otra llave detrás del portón, pero se la lleva Tiger.'],
    ['B', '*Tiger is a cat. A bad cat.*'],
    ['M', 'Un gato que solo escucha al vecino: *he only listens to our neighbour.* Otra vez *only* delante del verbo. Al final abren la caja grande y sale Bob.'],
    ['B', '*I want to work with Leo. I don\'t want to go with Mr Brown.*'],
    ['M', 'Quiere trabajar con Leo. Y como tiene que darle algo al señor Brown, propone darle el libro.'],
    ['B', '*It\'s a very good book.*'] ] },
  { t: '🧠 Palabras que se escapan', l: [
    ['M', 'Vamos con ocho palabras que se olvidan fácilmente. Yo digo la palabra en español, tú la dices en inglés, y Bob nos da la solución.'],
    ['B', '*I\'m ready.*'] ],
    ronda: [['M', 'B'], ['El timbre.', 'The bell.'], ['El portón.', 'The gate.'], ['La esquina.', 'The corner.'], ['La gasolina.', 'Petrol.'], ['El marido.', 'The husband.'], ['Vacío.', 'Empty.'], ['Ligero, que pesa poco.', 'Light.'], ['El vecino.', 'The neighbour.']] },
  { t: '📐 La gramática, en orden', l: [
    ['M', 'Hoy ordenamos tres cosas. La primera: es y hay. En español decimos «es una caja» y nos quedamos tan tranquilos. En inglés falta alguien. ¿Quién es una caja?'],
    ['B', '*It.*'],
    ['M', 'Eso es, *it.* El inglés siempre pone a alguien delante del verbo, aunque ese alguien sea *it.* Es una caja: *it\'s a box.* Llueve: *it\'s raining.* Es tarde: *it\'s late.*'],
    ['B', '*Always it. Never "is a box".*'],
    ['M', 'Nunca digas *is a box*, así, sin nada delante. Y para decir que hay algo, usamos *there.* Hay una caja: *there\'s a box.* Hay dos cajas: *there are two boxes.* Y para preguntar, se da la vuelta.'],
    ['B', '*Is there a lift? Are there two boxes?*'],
    ['M', 'Segunda cosa: ¿de quién es? El dueño va primero, y detrás una ese. La llave de la clienta: *the customer\'s key.* La furgoneta de Leo: *Leo\'s van.* Y si no dices el nombre, mira quién es el dueño. Si es él, *his.* Si es ella, *her.*'],
    ['B', '*Mr Brown and his key. Mrs Brown and her book.*'],
    ['M', 'Ojo, que aquí fallamos todos: el marido de ella es *her husband*, porque la dueña, digamos, es ella. Y la mujer de él, *his wife.*'],
    ['B', '*I don\'t have a wife. I have a battery.*'],
    ['M', 'Tiene batería. Pues nos sirve para la tercera: las preguntas. Con casi todos los verbos, el inglés necesita un ayudante: *do.* ¿Tienes una llave? *Do you have a key?* No lo sé: *I don\'t know.* El ayudante no significa nada, solo avisa de que viene una pregunta o un no.'],
    ['B', '*Do you want a coffee?*'],
    ['M', 'Y con él, con ella o con una cosa, *do* se convierte en *does.* ¿Funciona el ascensor? *Does the lift work?* No funciona: *it doesn\'t work.* Mira qué curioso: si no hay ayudante, la ese la lleva el verbo: *the lift works.* Si hay ayudante, la ese se la queda él. Solo hay una ese para los dos.'],
    ['B', '*She works. Does she work? She doesn\'t work.*'],
    ['M', 'Perfecto, Bob. Una excepción importante: *can* y *is* no necesitan ayuda, se dan la vuelta ellos solos. *Can you help me? Is it heavy?*'],
    ['B', '*Yes, it is. But I am strong.*'] ] },
  { t: '⚡ La ronda rápida', l: [
    ['M', 'Llega la ronda rápida. Quince frases. Yo la digo en español, tú contestas en voz alta y Bob lo dice después. Si vas más rápido que el robot, ganas.'],
    ['B', '*Nobody wins against me.*'] ],
    ronda: [['M', 'B'], ['Tengo un paquete para usted.', 'I have a parcel for you.'], ['¿Puede firmar aquí?', 'Can you sign here?'], ['Hay una caja en la furgoneta.', "There's a box in the van."], ['¿Hay ascensor?', 'Is there a lift?'], ['El ascensor no funciona.', "The lift doesn't work."], ['Es muy pesado.', "It's very heavy."], ['¿Dónde está la llave?', 'Where is the key?'], ['Está detrás del portón.', "It's behind the gate."], ['No lo sé.', "I don't know."], ['¿Tiene usted perro?', 'Do you have a dog?'], ['Tengo que llamar a mi jefe.', 'I have to call my boss.'], ['Llego tarde, lo siento.', "I'm late, sorry."], ['Gire a la izquierda en la esquina.', 'Turn left at the corner.'], ['Puedo dejarlo con su vecino.', 'I can leave it with your neighbour.'], ['Hasta mañana, y gracias.', 'See you tomorrow, and thank you.']] },
  { t: '🎭 Diálogo nuevo: The wrong door', l: [
    ['L', '*Bob, is this the right street?*'],
    ['B', '*Yes. Green Street, flat nine.*'],
    ['L', '*There\'s no flat nine here. There are only eight flats.*'],
    ['B', '*Then the label is wrong.*'],
    ['L', '*Or the robot is wrong. Do you have the map?*'],
    ['B', '*The map is in the van. The van is near the corner. And it\'s raining.*'],
    ['L', '*Is there a phone number on the label?*'],
    ['B', '*Yes. I can call the customer now.*'],
    ['L', '*Good. What does she say?*'],
    ['B', '*She says hello. She says her house is number nineteen, not nine.*'],
    ['L', '*Bob! Can\'t you read?*'],
    ['B', '*I can read very well. But there\'s a cat on the label.*'],
    ['L', '*Tiger! Get down, please. That\'s not your parcel.*'],
    ['B', '*Leo, look at the name. It says: Tiger.*'] ] },
  { t: '🏁 Despedida', l: [
    ['M', '¿Lo has pillado? Leo y Bob buscan el piso nueve, pero solo hay ocho: *there are only eight flats.* En realidad era el diecinueve, y Bob no lo vio porque el gato estaba sentado encima de la etiqueta.'],
    ['B', '*It was a big cat.*'],
    ['M', 'Quédate con *the wrong door*, la puerta equivocada, y con *the right street*, la calle correcta. *Right* es derecha y también correcto.'],
    ['B', '*I am always right.*'],
    ['M', 'Siempre tiene razón, dice. Tus deberes: di hoy en voz alta tres cosas que hay en tu casa, empezando por *there\'s* o por *there are.* Volvemos con los días once a veinte: comida, números y un autobús rojo.'],
    ['B', '*See you soon! And don\'t open strange boxes.*'],
    ['M', 'No abras cajas raras. ¡Hasta el próximo programa!'] ] }
] }
];
