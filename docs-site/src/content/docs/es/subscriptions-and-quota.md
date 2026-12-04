---
source: bcd733c004f4e975
title: Suscripciones y asignación
description: Cómo agregar tus suscripciones de IA, leer cuánto queda de la asignación de tu plan y qué hace tu tripulación cuando se agota.
---

Tu primer oficial y tu tripulación trabajan a través de las suscripciones de IA que ya tienes.
Las gestionas en Configuración, en **Inteligencia**, en la lista **Suscripciones de IA**.

## Agregar una suscripción {#add-a-subscription}

1. Abre Configuración y elige **Inteligencia**.
2. Al pie de **Suscripciones de IA**, en **Agregar cuenta**, elige tu proveedor: Codex, Grok, Claude, Kimi Code, Copilot, OpenCode Go, OpenRouter o Amazon Bedrock.
3. Inicia sesión como te lo pida el proveedor.
   Algunos abren tu navegador, algunos muestran un código para escribir en su sitio, y algunos reciben una clave que pegas.
4. Cuando termina el inicio de sesión, la nueva cuenta aparece en la lista.

Puedes agregar más de una cuenta del mismo proveedor.
Su botón dice entonces **Agregar otra cuenta de Codex**, por ejemplo.

## Ponerles nombre a tus cuentas {#name-your-accounts}

Cada cuenta tiene una etiqueta, para que puedas distinguir una cuenta personal de una de trabajo.
Cuando el inicio de sesión no nombra la cuenta, se abre un cuadro de nombre para que escribas uno.
Para cambiarlo más adelante, abre el menú de la cuenta y elige **Cambiar nombre**.

Una cuenta de Claude es distinta.
Cada una inicia sesión con el propio inicio de sesión de Claude Code en tu navegador, en una carpeta de Claude Code propia dentro de tu carpeta de inicio, junto a la de Claude Code, así que puedes añadir más de una.
Su fila muestra quién tiene la sesión iniciada y con qué plan, y no tiene **Cambiar nombre**.
Su fila también dice qué inicio de sesión usa: uno solo para Infinitary o el inicio de sesión de Claude de tu terminal.
Los límites de una suscripción suponen un uso normal por una sola persona.
Cada una debe ser tu propia suscripción de Claude, y no se puede añadir dos veces la misma cuenta de Claude.
Una cuenta de Claude añadida antes de esto sigue usando el inicio de sesión de Claude de tu Terminal hasta que vuelva a iniciar sesión; una tarjeta te lo pide, y el inicio de sesión de tu Terminal queda como está.
Tu propia configuración de Claude Code, como tus instrucciones, habilidades y plugins, sigue saliendo de tu carpeta de Claude Code.

Cuando una cuenta de Claude agota su asignación, las tareas que la usan pasan solas, entre turnos, a la cuenta de Claude del mismo tipo con más asignación, y cada conversación continúa allí.
Tu primer oficial pasa del mismo modo, y Actividad lo indica cada vez; nada vuelve atrás cuando la primera cuenta se restablece.
Si solo una cuenta de Claude del otro tipo tiene asignación, el trabajo espera a que se restablezca, y tu primer oficial te ofrece en una tarjeta moverlo allí.
Un puesto de trabajo, como un plan Team o Enterprise de Claude, y un plan personal se mantienen separados: tu tripulación nunca pasa de uno a otro por sí sola.

## Más de una suscripción de Claude {#more-than-one-claude-subscription}

En esta computadora, agrega una cuenta de Claude por cada suscripción de Claude que tengas: cada una inicia sesión en una carpeta propia, como se explica arriba, así tu tripulación puede usarlas a la vez.

Una computadora que hace trabajo para ti guarda sus cuentas de Claude de la misma manera.
Bajo esa computadora en **Configuración → Inteligencia**, pulsa **Claude** en **Agregar cuenta**, abre el enlace, inicia sesión en Claude en tu navegador y pega en el cuadro el código que muestra Claude: va a esa computadora una sola vez.
Cada cuenta guarda su inicio de sesión en una carpeta propia ahí, así el inicio de sesión de Claude que usa una terminal ahí se queda como está.
Para agregar otra suscripción de Claude ahí, pulsa **Agregar otra cuenta de Claude** e inicia sesión de la misma manera.
El trabajo que se ejecuta en esa computadora usa sus propias cuentas de Claude: primero la cuenta marcada con **Preferir para el trabajo de la tripulación**, luego la que tenga más asignación por gastar.
Un puesto de trabajo y un plan personal también se mantienen separados ahí: el trabajo de un proyecto empieza en una cuenta del mismo lado que el resto del trabajo del proyecto.
Cuando una cuenta de ahí agota su asignación a mitad de una tarea, las tareas que tiene se mueven solas, entre turnos, a otra cuenta de Claude de ahí del mismo tipo que aún tenga asignación, y el trabajo se queda en esa computadora.
Cuando solo una cuenta de ahí del otro tipo tiene asignación, tu primer oficial te ofrece en una tarjeta mover allí el trabajo en espera.
Eso incluye el trabajo que aún no ha empezado porque a su lado no le queda asignación.
**Desconectar** cierra la sesión de la carpeta de esa cuenta ahí.

Una cuenta de Claude conectada ahí antes de esto conserva el inicio de sesión de la terminal, con **inicio de sesión de Claude de** y el nombre de esa computadora bajo su nombre.
Tu primer oficial te pide una vez en una tarjeta que vuelvas a iniciar sesión con ella: pulsa **Iniciar sesión**, abre el enlace y pega el código, y la cuenta pasa a una carpeta propia ahí.
La tarjeta nombra la organización con la que la cuenta inició sesión por última vez, y vuelve a preguntar si un inicio de sesión deja la cuenta con el inicio de sesión de la terminal.
Consulta [Una computadora que hace trabajo](/es/your-other-computers/#a-computer-that-runs-work).

Cada cuenta de Claude debe ser tu propia suscripción.
Los términos de Anthropic no permiten compartir un inicio de sesión, y los límites de sus planes suponen un uso normal e individual.

## Tu plan de Google AI con Antigravity {#your-google-ai-plan-through-antigravity}

Si Antigravity de Google está instalado en tu computadora, **Agregar cuenta** también ofrece **Antigravity**, para que tus tripulantes trabajen con los modelos Gemini de tu plan de Google AI.
Tu primer oficial también puede usarlo: elige un modelo Gemini en **Modelo del primer oficial**.
Mientras funciona con Antigravity, tu primer oficial no lee Gmail, Calendar ni otro contenido de Google por sí mismo, porque Antigravity guarda su propia copia de la conversación, a la que **Eliminar el contenido de Google** no llega; tus tripulantes sí lo siguen leyendo.
Antes de iniciar sesión, Infinitary muestra lo que dicen los términos de Google: permiten que otra app ejecute Antigravity sin cambios, y si Google decide que un uso incumple sus términos, puede suspender tu acceso a Antigravity, y puedes apelar.
El propio inicio de sesión de Google de Antigravity te conecta, así que Infinitary nunca ve tu contraseña ni tus tokens, y puedes conectar una cuenta de Antigravity.
Si Antigravity ya tiene la sesión iniciada en tu computadora, **Iniciar sesión con Google** usa esa sesión sin abrir la página de Google, y la cuenta muestra tu plan, como Antigravity Starter Quota.
Infinitary le pregunta a Antigravity qué modelos de Gemini ofrece tu plan al iniciarse, cada pocas horas y cuando abres **Inteligencia** en Configuración, sin enviar ningún mensaje, así que un modelo que Google añade a tu plan aparece por sí solo.
Para usar otra cuenta de Google, elige **Iniciar sesión con otra cuenta de Google** en el menú de la cuenta; también cambia la cuenta que usa Antigravity en tu terminal.
Su asignación se lee cada cinco minutos mientras tu tripulación o tu primer oficial trabajan con ella, y cuando abres **Inteligencia**.

## Leer la asignación de tu plan {#read-your-plans-allowance}

<img class="picture-dark" src="/pictures/subscriptions-dark.webp" alt="Configuración, sección Inteligencia: dos cuentas en Suscripciones de IA, Codex y Claude, cada una con un medidor de la sesión y un medidor semanal, y un restablecimiento guardado en la cuenta de Codex, luego los botones Add account, la fila del archivo de conexiones y el modelo del primer oficial." width="1048" height="524" />
<img class="picture-light" src="/pictures/subscriptions-light.webp" alt="Configuración, sección Inteligencia: dos cuentas en Suscripciones de IA, Codex y Claude, cada una con un medidor de la sesión y un medidor semanal, y un restablecimiento guardado en la cuenta de Codex, luego los botones Add account, la fila del archivo de conexiones y el modelo del primer oficial." width="1048" height="524" />

Cada cuenta muestra un pequeño medidor por cada asignación que tiene su proveedor, como una sesión y una semana.
El número es cuánto queda.
Deja el puntero sobre un medidor para ver cuándo se renueva.

- La barra se vuelve ámbar cuando vas por delante del reloj: gastas más rápido de lo que un ritmo parejo duraría hasta la renovación.
- El número se vuelve ámbar por debajo de la mitad, y rojo por debajo de una quinta parte.
- Junto a los medidores, una palabra resume la cuenta: **al ritmo**, **se agota en** un tiempo, o **agotada**.
- **hace 3 h** significa que la última lectura es antigua, así que sus números aparecen atenuados.
  Una lectura de Claude sigue siendo antigua mientras Claude rechaza el inicio de sesión guardado o le pide a Infinitary que espere, porque entonces Infinitary deja de leerla.
  Se vuelve a leer cuando cambia el inicio de sesión o hay trabajo en esa cuenta, después de la espera de Claude, o cuando pulsas **Actualizar**.
  Mientras Claude rechaza el inicio de sesión, Infinitary también le pide a Claude Code que lo renueve cada 30 minutos, y vuelve a leerla cuando lo consigue.
- Un guion significa que esa asignación no se leyó.
- Una cuenta de Codex que tiene [restablecimientos guardados](#saved-codex-resets) dice cuántos debajo de sus medidores.

**Actualizar**, en la parte superior de la lista, vuelve a leer todas las asignaciones.
Infinitary no lee una asignación para OpenRouter ni para una API personalizada, y la fila lo dice.
Amazon Bedrock se factura por uso en tu cuenta de AWS; su fila muestra la estimación de este mes a partir del trabajo que registró Infinitary.

## Amazon Bedrock a través de tu organización {#amazon-bedrock-through-your-organization}

Cuando agregas Amazon Bedrock, Infinitary pregunta adónde deben ir sus solicitudes: **Directo a AWS** o **La dirección de mi organización**.
Escribe la dirección de tu organización, e Infinitary muestra su host y la red en la que está: esta computadora, la red de tu organización o el internet público.
Pulsa **Enviar solicitudes allí** para aprobarla.
Las solicitudes van entonces solo a esa dirección, solo mientras su nombre siga apuntando a esa red, y solo cuando tu computadora confía en su certificado.
Las solicitudes de Amazon Bedrock, incluidas las que van directo a AWS, ya no pasan por un proxy configurado en el entorno de tu computadora.
Si la dirección de tu organización firma las solicitudes por sí misma, elige **Sin clave: la dirección de mi organización firma las solicitudes** en lugar de un perfil o una clave.
Cuando Claude Code en tu computadora ya usa Amazon Bedrock, el inicio de sesión empieza con su dirección, región y perfil ya escritos, y dice de dónde salieron.
La fila de la cuenta dice entonces a través de qué dirección se **envían** sus solicitudes.

## Elegir qué cuenta hace qué {#choose-which-account-does-what}

Abre el menú de una cuenta, los tres puntos de su fila, para estas opciones.
Sus ajustes van primero, cada uno con un interruptor que muestra si está activado; al elegir uno se activa o desactiva y el menú sigue abierto.

- **Preferir para el trabajo de la tripulación** hace que tu tripulación use primero esta cuenta.
  Un ✱ la marca.
- **En pausa** detiene todo el trabajo en esta cuenta mientras su interruptor está activado.
- **Desconectar** quita la cuenta de Infinitary.

Cuando tienes dos o más cuentas del proveedor que usa tu primer oficial, Configuración te deja elegir en cuál responde tu primer oficial.
Una etiqueta **primer oficial** marca esa cuenta.

## Modelos nuevos {#new-models}

Cuando un proveedor empieza a ofrecer un modelo nuevo a una de tus cuentas, aparece en **Sin usar** dentro de **Modelos**, y una línea en tu feed lo indica.
Infinitary revisa los modelos de cada cuenta al iniciarse, más o menos cada cuatro horas, poco después de que cambie tu plan y cuando abres **Inteligencia**.
Una revisión no envía ningún prompt, así que no gasta nada de tu asignación.
Las conexiones de Amazon Bedrock y de API personalizada no se revisan así.
Para comprobar una cuenta al momento, abre su menú **⋯** y elige **Buscar modelos nuevos**.
No usa asignación, y la fila dice después **Comprobado ahora mismo** o por qué no se pudo comprobar.

## Cuando se agota una asignación {#when-an-allowance-runs-out}

Tu tripulación sigue adelante por sí misma.
El trabajo nuevo va a un modelo al que le queda asignación.
Si no queda ninguno en ese nivel, el trabajo de la tripulación baja a un modelo menos potente o espera hasta que la asignación se renueve.

Cuando se agota la propia cuenta de tu primer oficial, primero pasa a otra cuenta del mismo proveedor a la que todavía le quede algo.
Si no hay ninguna, una tarjeta dice **Tu primer oficial agotó su asignación**.
Tus palabras esperan, y no se pierde nada.
En la tarjeta puedes elegir **Volver a consultar la asignación**, pasar a tu primer oficial a otro proveedor, o **Abrir Configuración**.
Si la consulta no encuentra ningún cambio, la tarjeta también ofrece intentarlo de nuevo con tu proveedor, como **Try Claude again**, para cuando tu primer oficial llegue a él con otro inicio de sesión; si la asignación sigue agotada, se vuelve a pausar.

Algunos proveedores pueden seguir respondiendo con créditos que configuras con ellos.
Para una cuenta de Claude o de Codex, el menú tiene **Seguir con créditos**.
Tu tripulación solo gasta créditos después de toda asignación incluida.
Infinitary nunca compra créditos ni fija su límite; lo hace el propio sitio del proveedor.

### Restablecimientos guardados de Codex {#saved-codex-resets}

ChatGPT puede dar restablecimientos guardados a una cuenta de Codex.
Cada uno renueva una asignación antes de que se renueve por sí sola.
La fila de la cuenta dice cuántos tiene y dónde usar uno, como «1 restablecimiento guardado · úsalo en chatgpt.com».

Mientras se puede usar uno ahora, el menú de la cuenta tiene **Usar un restablecimiento guardado**.
La tarjeta que dice que una asignación se agotó también lo dice, con el mismo botón y un enlace a la página de uso en chatgpt.com.
Infinitary hace entonces que Codex, en tu computadora, use el restablecimiento que vence primero.
Esto necesita Codex 0.143 o posterior, y la primera vez Codex te pide iniciar sesión en esa cuenta de ChatGPT.
Un restablecimiento usado no se puede recuperar.
Actividad dice qué pasó, y cuántos quedan.

Infinitary también puede usarlos sin que hagas clic.
Activa **Usar restablecimientos guardados por sí solo** en el menú de la cuenta, o en esa tarjeta; está desactivado hasta que lo activas.
Entonces Infinitary solo usa uno cuando hay trabajo en espera y ninguna cuenta tiene asignación, y solo cuando esperar a que la asignación se renueve llevaría mucho tiempo.
Las cuentas a las que les queda asignación siempre van primero.
Actividad dice cada vez que usa uno.

## Volver a iniciar sesión {#sign-in-again}

Un inicio de sesión puede caducar.
Cuando pasa, la fila de la cuenta dice **vuelve a iniciar sesión** y muestra un botón **Iniciar sesión**.
Elígelo e inicia sesión como lo hiciste la primera vez.
Esto renueva la misma cuenta, conservando su etiqueta y sus opciones.
Tu primer oficial también te lo pide en una tarjeta, que nombra la computadora cuando la cuenta está en otra computadora que hace trabajo.

## API personalizada {#custom-api}

Si tu organización tiene su propio servidor de IA, elige **API personalizada** en **Agregar cuenta**.
Dale un nombre, la dirección del servidor, una clave si la necesita y los modelos que usar.
**Obtener del servidor** muestra los modelos del servidor: escribe en **Filtrar modelos** para acotar la lista, pulsa un modelo para agregarlo o vuelve a pulsarlo para quitarlo, o pulsa **Agregar N mostrados** para agregar cada modelo de chat que muestra la lista.
**Guardar** comprueba cada modelo antes de que tu tripulación pueda usarlo.
Luego eliges en el tablero **Modelos** si tu tripulación usa estos modelos.

### Razonamiento en tu propio servidor {#reasoning-on-your-own-server}

Si no encaja ningún **Perfil de razonamiento**, deja **Detectar al comprobar** seleccionado para que Guardar busque un ajuste que el servidor respete.
Guardar conserva un ajuste solo tras observar un cambio en el razonamiento y comprobar los niveles disponibles. Puede enviar hasta cuatro solicitudes breves de detección por modelo, que un servidor de pago puede cobrar.
Si encuentra un ajuste, la línea muestra **Sigue tu nivel de razonamiento** o **Razonamiento activo en todos los niveles** si el servidor solo tiene un interruptor.
Elige **El del modelo · no se envía nada** para saltar la detección. Si lo eliges o no se encuentra ningún ajuste, Infinitary no envía ninguno.
El tablero **Modelos** muestra entonces su razonamiento como **El del modelo**: el modelo razona, o no, según decida su servidor.
Si **Guardar** ve que el modelo razona de todos modos, su línea muestra **Razona por su cuenta**.

### Conexiones desde un archivo {#connections-from-a-file}

Si ya guardas tus conexiones en un archivo en el formato `models.json` de Pi, Infinitary puede leerlas desde él.
En la fila **Archivo de conexiones**, debajo de **Suscripciones de IA**, presiona **Elegir archivo** y elige el archivo.
Infinitary solo lee el archivo: nunca lo cambia, y nunca usa una clave escrita en él.

Cada conexión que define el archivo aparece marcada como **De tu archivo** y **Aún sin aprobar**.
Presiona **Aprobar**, escribe la clave propia de esta computadora y cualquier tamaño de modelo que el archivo omita, y luego **Guardar**, que comprueba cada modelo.

Después de eso, Infinitary sigue el archivo.
Un nombre o un precio nuevo se aplica enseguida, y un límite que cambia hace que ese modelo se compruebe de nuevo.
Un cambio de dirección, de protocolo o de encabezado pone la conexión en pausa hasta que presiones **Aprobar de nuevo**.
Una conexión que sale del archivo queda en pausa, nunca se elimina.
**Dejar de leer** deja de seguir el archivo, y las conexiones que aprobaste se quedan.

### En tus otras computadoras {#on-your-other-computers}

Cuando otra computadora hace trabajo para ti, la fila de una conexión personalizada ofrece **Usar**, con el nombre de esa computadora.
Escribes la clave propia de esa computadora, que guarda ella misma la clave; esta computadora no guarda ninguna copia.
Con esa clave comprueba el primer modelo que esta computadora ya comprobó y después reutiliza las comprobaciones de esta computadora para los demás modelos que nombra su propia lista de modelos; cualquier otro modelo lo comprueba ella misma.
Los cambios posteriores en la conexión la siguen hasta ahí.
Consulta [Tus otras computadoras](/es/your-other-computers/).

## Uso {#usage}

Configuración → **Uso** muestra cuánto han usado tu primer oficial y tu tripulación, en todos los proyectos.
Se abre en **$ estimados**; en **Mostrar el uso en** puedes cambiar a **Tokens**.
Elige un **Período** y el tipo de **Trabajo** que quieres contar.
Los dólares estimados son una guía del valor, no una factura.

**Costo por tarea** muestra en un gráfico lo que cuesta una tarea terminada, incluidas sus revisiones.
Cada punto es la mediana de las tareas que terminaron en los siete días anteriores, y la franja contiene la mitad central de ellas.
Una línea que sube significa que las tareas requieren más trabajo que antes.
**Proyectos** y **Tipos** lo limitan al trabajo que quieres comparar.

**Tareas recientes** enumera lo que usó cada tarea.

En **Inteligencia**, **Preguntar antes de que una tarea gaste más de** fija una cantidad.
Una tarea que la supera se detiene en un punto seguro y te pregunta en una tarjeta antes de gastar más.

## Conversaciones largas {#long-conversations}

Cuando una conversación se alarga, tu primer oficial y tu tripulación la resumen y siguen a partir del resumen, para que cada mensaje cueste menos y siga cabiendo en el modelo.
En **Inteligencia**, **Resumir conversaciones largas a los** fija dónde ocurre.

- **Automático** resume a los 300.000 tokens, o antes si un modelo cobra más a partir de un punto más bajo.
- **150.000 tokens**, **200.000 tokens**, **300.000 tokens** o **500.000 tokens** resume en ese número, o en el límite propio del modelo si es menor.
- **El límite de cada modelo** resume solo cerca del límite propio de cada modelo, que puede ser un millón de tokens.

Un número más bajo cuesta menos; uno más alto conserva completa una parte mayor de la conversación.
Cuando el número que eliges deja que un modelo pase de un punto en el que sus solicitudes cuestan más, la fila nombra ese modelo y ese punto.
Una conversación ya abierta sigue un cambio en su siguiente mensaje, también en tus otras computadoras; una conversación con Claude lo sigue cuando vuelve a empezar.
