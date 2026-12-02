---
authors: Daniel Bazo Correa
description:
    Sintaxis, tipos de datos, estructuras de control, estructuras de datos, funciones y
    organización de módulos en Python.
title: Fundamentos
---

Python es un lenguaje de programación de alto nivel, de sintaxis legible y propósito
general, que domina hoy la ciencia de datos y el aprendizaje automático.

## Bibliografía

- van Rossum, G., Warsaw, B. y Coghlan, N. (2001). _PEP 8: Style Guide for Python Code_.
  <https://peps.python.org/pep-0008/>
- van Rossum, G., Lehtosalo, J. y Langa, Ł. (2014). _PEP 484: Type Hints_.
  <https://peps.python.org/pep-0484/>
- Portilla, J. (s.f.). _Complete Python Bootcamp_ \[Curso\]. Udemy.
  <https://www.udemy.com/course/complete-python-bootcamp/>

## Introducción

<figure markdown="span">
  ![Logo de Python](../../assets/img/docs/logos/python-logo.png)
  <figcaption>Logo de Python.</figcaption>
</figure>

**Python** fue creado por Guido van Rossum y publicado en 1991. Su sintaxis legible y
concisa reduce el esfuerzo de escritura y de mantenimiento del código, y una amplia
comunidad ha generado un ecosistema de bibliotecas y _frameworks_ que abarca desde las
aplicaciones web y la automatización de tareas hasta el análisis de datos y el
aprendizaje automático. Esta combinación explica su rápida adopción, impulsada además
por el auge de la inteligencia artificial.

### Lenguaje interpretado

Python es un lenguaje **interpretado**. El código fuente no se convierte de antemano en
un ejecutable de código máquina, como ocurre en C o en Rust, sino que lo traduce y lo
ejecuta el intérprete cada vez que se lanza el programa. Por eso hace falta tener
instalado el intérprete en el equipo donde se ejecuta, y por eso el mismo código
funciona en distintos sistemas operativos siempre que exista un intérprete para ellos.

La implementación de referencia, **CPython**, compila primero el código fuente a un
formato intermedio denominado _bytecode_, que una máquina virtual ejecuta instrucción a
instrucción. Este paso no genera un ejecutable independiente, de modo que el intérprete
sigue siendo imprescindible. Existen alternativas que sí compilan a código máquina para
ganar velocidad, como Cython, que traduce código de tipo Python a C para compilarlo, o
Numba, que compila funciones concretas en tiempo de ejecución (_just-in-time_) y se
describe en el capítulo de [CUDA en Python](../03_cuda/section_2_cuda_python.md).

### Entorno de trabajo

Los ejemplos de este capítulo se ejecutan en un entorno virtual gestionado con uv, cuya
instalación y configuración se describen en el capítulo de
[entornos](section_1_environments.md).

El código puede escribirse en archivos `.py`, texto plano que los editores aprovechan
para autocompletar y corregir la sintaxis, o en **Jupyter Notebooks**, documentos
interactivos que combinan código, texto en Markdown y visualizaciones. Los _notebooks_
permiten ejecutar el código por bloques independientes y ver los resultados junto a las
explicaciones, de modo que predominan en la fase exploratoria de los proyectos de
ciencia de datos. Los archivos `.py` son la opción para el código que llega a
producción.

## Tipos de datos y operaciones

### Tipos de datos

La siguiente tabla resume los tipos de datos fundamentales:

| Tipo de datos                               | Tipo integrado | Ejemplos                         |
| ------------------------------------------- | -------------- | -------------------------------- |
| **Números enteros**                         | `int`          | `3`                              |
| **Números flotantes**                       | `float`        | `2.3`                            |
| **Cadenas de texto**                        | `str`          | `"Hola"`                         |
| **Listas** (colección ordenada y mutable)   | `list`         | `[10, "hello", 200.3]`           |
| **Diccionarios** (pares clave-valor)        | `dict`         | `{"edad": 20, "nombre": "Dani"}` |
| **Tuplas** (secuencia ordenada e inmutable) | `tuple`        | `(10, "hello", 200.3)`           |
| **_Sets_** (colección desordenada y única)  | `set`          | `{"a", "b"}`                     |
| **Booleanos** (valores lógicos)             | `bool`         | `True`, `False`                  |

Los nombres de la segunda columna son **tipos integrados** (_built-ins_), disponibles
sin importar nada. No son palabras reservadas, de modo que el lenguaje permite
reasignarlos, pero hacerlo es una mala práctica porque oculta el tipo original durante
el resto del programa.

Las **palabras reservadas** (_keywords_) forman parte de la gramática del lenguaje y no
pueden emplearse como nombre de variable ni de función. Entre ellas están `if`, `else`,
`for`, `while`, `def`, `class`, `return`, `import`, `True`, `False` y `None`. La lista
completa se obtiene con `keyword.kwlist`, del módulo `keyword` de la biblioteca
estándar.

El lenguaje es de **tipificación dinámica**, lo que implica que el tipo se asigna
automáticamente según el valor, sin necesidad de declararlo. Aun así, es una buena
práctica, cada vez más común, anotar los tipos con `typing` para documentar el código y
permitir que herramientas como mypy detecten errores antes de la ejecución.

???+ example "Anotaciones de tipo"

    ```python title="anotaciones_tipo.py" linenums="1"
    # Sin anotaciones de tipo
    valor_entero = 12

    # Con anotaciones de tipo
    valor_entero: int = 12
    lista_valores: list[int] = [1, 2, 3]
    diccionario_valores: dict[str, list[int]] = {"esto_es_un_string": [1, 2, 3]}

    print(type(valor_entero))
    print(type(lista_valores))
    print(type(diccionario_valores))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    <class 'int'>
    <class 'list'>
    <class 'dict'>
    ```

    Las anotaciones no alteran el comportamiento del programa. La función
    `type(variable)` devuelve el tipo real de cualquier valor.

### Operaciones aritméticas

Las principales operaciones matemáticas y funciones numéricas son las siguientes:

| Operador o función            | Descripción                                                                             |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| `+`, `-`, `*`, `/`, `//`, `%` | Suma, resta, multiplicación, división, división entera y módulo (resto de la división). |
| `-x`                          | Cambia el signo de un número.                                                           |
| `abs(x)`                      | Devuelve el valor absoluto de $x$.                                                      |
| `pow(x, y)` o `x**y`          | Potencia de $x$ elevado a $y$, es decir, $x^y$.                                         |
| `max(x, y)`                   | Devuelve el valor máximo entre $x$ e $y$.                                               |
| `min(x, y)`                   | Devuelve el valor mínimo entre $x$ e $y$.                                               |
| `round(x, n)`                 | Redondea $x$ a $n$ decimales.                                                           |
| `hex(x)`                      | Convierte $x$ a hexadecimal.                                                            |
| `bin(x)`                      | Convierte $x$ a binario.                                                                |

???+ example "Operaciones aritméticas"

    ```python title="operaciones_aritmeticas.py" linenums="1"
    # Suma, división, división entera y módulo
    print(7 + 2, 7 / 2, 7 // 2, 7 % 2)

    # Potencia, valor absoluto y redondeo
    print(2**10, abs(-4.5), round(3.14159, 2))

    # Representación hexadecimal y binaria
    print(hex(255), bin(5))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    9 3.5 3 1
    1024 4.5 3.14
    0xff 0b101
    ```

### Operadores de comparación y lógicos

Los **operadores de comparación** evalúan la relación entre dos valores y devuelven un
booleano (`True` o `False`):

| Expresión | Descripción               |
| --------- | ------------------------- |
| `A == B`  | A es igual a B.           |
| `A != B`  | A es distinto de B.       |
| `A < B`   | A es menor que B.         |
| `A <= B`  | A es menor o igual que B. |
| `A > B`   | A es mayor que B.         |
| `A >= B`  | A es mayor o igual que B. |

Los **operadores lógicos** combinan varias condiciones y se utilizan sobre todo en
condicionales y bucles:

| Operador | Descripción                                              |
| -------- | -------------------------------------------------------- |
| `and`    | Devuelve `True` si todas las condiciones son verdaderas. |
| `or`     | Devuelve `True` si al menos una condición es verdadera.  |
| `not`    | Invierte el valor lógico de la condición.                |

???+ example "Comparaciones y operadores lógicos"

    ```python title="comparaciones_operadores_logicos.py" linenums="1"
    edad: int = 20
    tiene_carnet: bool = True

    print(edad >= 18)
    print(edad >= 18 and tiene_carnet)
    print(not tiene_carnet)
    print(edad == 20 or edad < 0)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    True
    True
    False
    True
    ```

### Variables

Una variable es un nombre que hace referencia a un valor almacenado en memoria. Al
crearlas se deben respetar ciertas reglas:

- Los nombres no pueden comenzar con números.
- No se permiten espacios en los nombres.
- No se pueden utilizar los siguientes símbolos:
  `: ' " < > / , ? | \ ( ) ! @ # $ % ^ & * ~ - +`.
- No se pueden emplear palabras reservadas del lenguaje.

Más allá de estas restricciones, la guía de estilo PEP 8 establece nombres en minúsculas
con palabras separadas por guiones bajos (_snake case_) y constantes en mayúsculas.
Conviene además elegir nombres descriptivos que expresen el propósito del valor, ya que
así se reduce la necesidad de comentarios.

???+ example "Convenciones de nombres"

    ```python title="convenciones_nombres.py" linenums="1"
    numero_de_alumnos: int = 25
    TASA_MAXIMA: float = 0.21

    print(numero_de_alumnos)
    print(TASA_MAXIMA)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    25
    0.21
    ```

### Constantes

El lenguaje no tiene constantes reales, ya que cualquier nombre puede reasignarse en
cualquier momento. La convención consiste en escribir en mayúsculas los valores que no
deben cambiar, pero esa convención no la hace cumplir el intérprete. Para que sí se
compruebe, el módulo `typing` ofrece la anotación **`Final`**, que declara que un nombre
no admite una segunda asignación. La sentencia `from typing import Final` incorpora esa
anotación al programa, del mismo modo que `import modulo` incorpora un módulo completo.
Los módulos de uso habitual se describen en el capítulo de la
[biblioteca estándar](section_4_standard_library.md).

La comprobación la realizan los analizadores de tipos como mypy o Pyright **antes de
ejecutar** el programa. El intérprete ignora `Final` por completo, de modo que una
reasignación sigue funcionando en ejecución aunque el analizador la haya señalado. Los
_linters_ de estilo como Pylint o Ruff tampoco comprueban esta regla.

???+ example "Constante con `Final`"

    ```python title="constantes_final.py" linenums="1"
    from typing import Final

    MAX_INTENTOS: Final = 3

    # El analizador marca esta línea, pero el intérprete la ejecuta sin protestar
    MAX_INTENTOS = 5
    print(MAX_INTENTOS)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    5
    ```

    El análisis estático del mismo archivo sí detecta el problema.

    ```bash title="Terminal" linenums="1"
    mypy constantes_final.py
    ```

    ```plaintext title="Salida esperada" linenums="1"
    constantes_final.py:6: error: Cannot assign to final name "MAX_INTENTOS"  [misc]
    Found 1 error in 1 file (checked 1 source file)
    ```

`Final` impide reasignar el nombre, pero no vuelve inmutable el objeto al que apunta.
Una lista declarada como `Final` admite `append()` sin ningún aviso, por lo que, cuando
el contenido también debe permanecer fijo, conviene elegir un tipo inmutable como la
tupla.

???+ example "`Final` y objetos mutables"

    ```python title="final_mutable.py" linenums="1"
    from typing import Final

    PUERTOS_PERMITIDOS: Final = [80, 443]
    PUERTOS_PERMITIDOS.append(8080)
    print(PUERTOS_PERMITIDOS)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    [80, 443, 8080]
    ```

## Entrada y salida de datos

### Entrada del usuario

La función `input()` muestra un mensaje, detiene el programa hasta que el usuario
escribe un valor y lo devuelve siempre como una cadena de texto (`str`). Para obtener
otro tipo hay que convertirlo de forma explícita, lo que se denomina _casting_.

???+ example "Leer datos del usuario"

    ```python title="leer_datos_usuario.py" linenums="1"
    nombre: str = input("Introduce tu nombre: ")
    edad: int = int(input("Introduce tu edad: "))

    print(f"Hola, {nombre}. El año que viene tendrás {edad + 1} años.")
    ```

    En la ejecución siguiente, el valor que escribe el usuario aparece a continuación de
    cada mensaje:

    ```plaintext title="Salida esperada" linenums="1"
    Introduce tu nombre: Daniel
    Introduce tu edad: 19
    Hola, Daniel. El año que viene tendrás 20 años.
    ```

    Sin la conversión con `int()`, la expresión `edad + 1` provocaría un `TypeError`,
    porque no se puede sumar un número a una cadena. La salida emplea una _f-string_,
    que se describe a continuación.

### Salida por pantalla

La función `print()` muestra datos en pantalla. Cuando el mensaje incluye variables, la
forma más legible son las **_f-strings_**, cadenas precedidas por la letra `f` que
insertan variables o expresiones entre llaves `{}`. Disponibles desde Python 3.6, evitan
la concatenación con `+`, que obliga a convertir a mano los valores que no son cadenas.

???+ example "Concatenación frente a _f-strings_"

    ```python title="concatenacion_frente_f_strings.py" linenums="1"
    nombre: str = "Daniel"
    edad: int = 19

    # Con concatenación hay que convertir la edad a str
    print("Yo me llamo " + nombre + " y tengo " + str(edad) + " años.")

    # Con una f-string la conversión es automática
    print(f"Yo me llamo {nombre} y tengo {edad} años.")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Yo me llamo Daniel y tengo 19 años.
    Yo me llamo Daniel y tengo 19 años.
    ```

Dentro de las llaves puede indicarse también el formato del valor. La notación
`{valor:.5f}` muestra un `float` con cinco decimales.

???+ example "Formato de decimales"

    ```python title="formato_decimales.py" linenums="1"
    import math

    pi: float = math.pi
    print(f"El número pi con 5 decimales es: {pi:.5f}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    El número pi con 5 decimales es: 3.14159
    ```

## Estructuras de control

### Condicionales

Las sentencias condicionales (`if`, `elif` y `else`) ejecutan un bloque de código solo
si se cumple una condición, lo que permite que el programa tome decisiones en función de
los datos. Las condiciones se evalúan en orden y, en cuanto una se cumple, el resto se
descarta sin evaluarse.

!!! note "Sintaxis"

    ```python title="sintaxis_condicionales.py" linenums="1"
    if primera_condicion:
        bloque_si_se_cumple_la_primera
    elif segunda_condicion:
        bloque_si_se_cumple_la_segunda
    else:
        bloque_si_no_se_cumple_ninguna
    ```

    Solo el `if` es obligatorio. Puede haber tantos `elif` como se necesiten y un único
    `else` final, que se ejecuta cuando ninguna condición anterior se cumple.

???+ example "Condicional `if` y `else`"

    ```python title="condicional_if_else.py" linenums="1"
    letra: str = "y"
    palabra: str = "Laguna"

    if letra in palabra:
        print(f"La palabra {palabra} contiene la letra {letra}")
    else:
        print(f"La palabra {palabra} no contiene la letra {letra}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    La palabra Laguna no contiene la letra y
    ```

    El operador `in` comprueba si `letra` aparece en `palabra`. Como no aparece, se
    ejecuta el bloque `else`.

???+ example "Condicional encadenado con `elif`"

    ```python title="condicional_encadenado_elif.py" linenums="1"
    nota: float = 7.5
    calificacion: str

    if nota >= 9:
        calificacion = "Sobresaliente"
    elif nota >= 7:
        calificacion = "Notable"
    elif nota >= 5:
        calificacion = "Aprobado"
    else:
        calificacion = "Suspenso"

    print(f"Con una nota de {nota} la calificación es {calificacion}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Con una nota de 7.5 la calificación es Notable
    ```

    Aunque `7.5 >= 5` también es cierto, la condición `nota >= 5` no llega a evaluarse
    porque una condición anterior ya se ha cumplido.

### Bucle `for`

El bucle `for` recorre los elementos de una secuencia, como una lista o una cadena, y
ejecuta un bloque de código para cada uno de ellos.

!!! note "Sintaxis"

    ```python title="sintaxis_bucle_for.py" linenums="1"
    for variable in iterable:
        bloque_a_ejecutar_por_cada_elemento
    ```

???+ example "Recorrer un rango de números"

    La función `range(n, m, s)` genera una secuencia de números desde `n` hasta `m - 1`,
    con un paso de `s`.

    ```python title="recorrer_rango_numeros.py" linenums="1"
    for numero in range(0, 11, 2):
        print(numero)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    0
    2
    4
    6
    8
    10
    ```

???+ example "Recorrer los caracteres de una cadena"

    Se pueden recorrer los índices de la cadena con `range()` y `len()`, o iterar
    directamente sobre sus caracteres.

    ```python title="recorrer_caracteres_cadena.py" linenums="1"
    palabra: str = "Hola"

    for indice in range(len(palabra)):
        print(palabra[indice])

    for letra in palabra:
        print(letra)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    H
    o
    l
    a
    H
    o
    l
    a
    ```

???+ example "Recorrer dos secuencias a la vez con `zip()`"

    `zip()` empareja los elementos de dos secuencias.

    ```python title="recorrer_dos_secuencias_vez.py" linenums="1"
    cadena1: str = "Hola"
    cadena2: str = "Yadira"

    for pareja in zip(cadena1, cadena2):
        print(pareja)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ('H', 'Y')
    ('o', 'a')
    ('l', 'd')
    ('a', 'i')
    ```

    La iteración se detiene al agotarse la cadena más corta, por lo que los dos últimos
    caracteres de `cadena2` quedan fuera del recorrido.

???+ example "Obtener índices y valores con `enumerate()`"

    ```python title="obtener_indices_valores_enumerate.py" linenums="1"
    palabra: str = "abcde"

    for indice, letra in enumerate(palabra):
        print(f"Índice {indice}: {letra}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Índice 0: a
    Índice 1: b
    Índice 2: c
    Índice 3: d
    Índice 4: e
    ```

### Bucle `while`

El bucle `while` se repite mientras una condición se mantenga verdadera.

!!! note "Sintaxis"

    ```python title="sintaxis_bucle_while.py" linenums="1"
    while condicion:
        bloque_a_ejecutar_mientras_se_cumpla_la_condicion
    ```

???+ example "Crear un contador"

    ```python title="crear_contador.py" linenums="1"
    contador: int = 0

    while contador < 5:
        print(contador)
        contador += 1
    ```

    ```plaintext title="Salida esperada" linenums="1"
    0
    1
    2
    3
    4
    ```

    Si la condición nunca dejase de cumplirse, por ejemplo al olvidar la línea
    `contador += 1`, el bucle sería infinito.

### Control de flujo con `break`, `continue` y `pass`

Tres sentencias modifican la ejecución normal de un bucle. `break` lo termina de forma
inmediata, `continue` omite el resto de la iteración actual y pasa a la siguiente, y
`pass` no realiza ninguna acción.

???+ example "Terminar un bucle con `break`"

    ```python title="terminar_bucle_break.py" linenums="1"
    for letra in "Daniel":
        if letra == "a":
            break
        print(letra)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    D
    ```

    El bucle se detiene al encontrar la letra `a` y no recorre el resto de la palabra.

???+ example "Omitir una iteración con `continue`"

    ```python title="omitir_iteracion_continue.py" linenums="1"
    for letra in "Daniel":
        if letra == "a":
            continue
        print(letra)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    D
    n
    i
    e
    l
    ```

    Al encontrar la letra `a`, el bucle omite el `print()` y continúa con la siguiente.

???+ example "Marcador de posición con `pass`"

    `pass` se utiliza donde la sintaxis exige un bloque pero todavía no hay nada que
    ejecutar. Sin él, un bloque vacío provocaría un `IndentationError`.

    ```python title="marcador_posicion_pass.py" linenums="1"
    for letra in "Python":
        if letra == "h":
            pass
        else:
            print(f"Letra actual: {letra}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Letra actual: P
    Letra actual: y
    Letra actual: t
    Letra actual: o
    Letra actual: n
    ```

## Estructuras de datos

Las estructuras de datos agrupan varios valores en una sola variable. Las secuencias,
que son las cadenas, las listas y las tuplas, conservan el orden de sus elementos y
permiten acceder a ellos por índice. Los _sets_ y los diccionarios organizan los datos
por pertenencia y por clave, respectivamente.

### Cadenas de texto

Una cadena de texto (_string_) es una secuencia **inmutable** de caracteres, entre los
que pueden figurar letras, números, símbolos y espacios. Cada carácter ocupa una
posición o **índice**, que comienza en `0`. Los índices negativos cuentan desde el
final, de modo que `-1` es el último carácter.

???+ example "Indexado de una cadena"

    ```python title="indexado_cadena.py" linenums="1"
    frase: str = "Hola buenas"

    print(frase[0])
    print(frase[5])
    print(frase[-1])
    ```

    ```plaintext title="Salida esperada" linenums="1"
    H
    b
    s
    ```

    Como el espacio en blanco también cuenta como carácter, `frase[5]` es la `b`.

Al ser inmutables, no es posible cambiar un carácter de una cadena ya creada. Hacerlo
provoca un `TypeError`, y para modificarla hay que crear una nueva cadena a partir de la
original.

???+ example "Intentar modificar una cadena"

    ```python title="intentar_modificar_cadena.py" linenums="1"
    frase: str = "Hola buenas"
    frase[0] = "h"
    ```

    ```plaintext title="Salida esperada" linenums="1"
    TypeError: 'str' object does not support item assignment
    ```

???+ example "Crear una cadena nueva a partir de otra"

    ```python title="crear_cadena_nueva_partir.py" linenums="1"
    frase: str = "Hola buenas"
    nueva_frase: str = "h" + frase[1:]

    print(nueva_frase)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    hola buenas
    ```

#### Operaciones sobre cadenas de texto

Sobre una cadena se aplican funciones integradas, que la reciben como argumento, y
métodos, que se invocan sobre la propia cadena con la notación `cadena.metodo()`. La
distinción se detalla en el apartado de funciones.

| Operación                                          | Descripción                                                                                                          |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `str(variable_a_convertir_en_string)`              | Convierte una variable en una cadena de texto.                                                                       |
| `variable *= x`                                    | Repite la cadena `variable` `x` veces y reasigna el resultado, donde `x` es un entero.                               |
| `variable[indice:]`                                | Obtiene una subcadena desde el índice hasta el final de la cadena.                                                   |
| `variable[::X]`                                    | Obtiene caracteres de la cadena con un paso de `X`, es decir, toma un carácter cada `X` caracteres.                  |
| `variable[::-1]`                                   | Invierte la cadena.                                                                                                  |
| `variable.lower()`                                 | Convierte toda la cadena a minúsculas.                                                                               |
| `variable.upper()`                                 | Convierte toda la cadena a mayúsculas.                                                                               |
| `variable.isupper()`                               | Devuelve `True` si toda la cadena está en mayúsculas, `False` en caso contrario.                                     |
| `variable.upper().isupper()`                       | Convierte la cadena a mayúsculas y devuelve `True` si toda la cadena está en mayúsculas.                             |
| `variable.split()` o `variable.split("x")`         | Divide la cadena en una lista de subcadenas separadas por espacios en blanco, o por el delimitador `x` si se indica. |
| `len(variable)`                                    | Devuelve el número de caracteres en la cadena.                                                                       |
| `variable.index("a")` o `variable.index("buenas")` | Devuelve el índice de la primera aparición de la subcadena indicada y lanza `ValueError` si no aparece.              |
| `variable.replace("buenas", "me llamo Daniel")`    | Reemplaza una subcadena dentro de la cadena por otra subcadena.                                                      |
| `variable.count("x")`                              | Cuenta el número de veces que aparece el carácter especificado.                                                      |
| `variable.find("x")`                               | Devuelve el índice de la primera aparición de la subcadena indicada, o `-1` si no aparece.                           |
| `variable.isalnum()`                               | Devuelve `True` si todos los caracteres son alfanuméricos.                                                           |
| `variable.isalpha()`                               | Devuelve `True` si todos los caracteres son alfabéticos.                                                             |
| `variable.islower()`                               | Devuelve `True` si todos los caracteres están en minúsculas.                                                         |
| `variable.isspace()`                               | Devuelve `True` si todos los caracteres son espacios en blanco.                                                      |
| `variable.istitle()`                               | Devuelve `True` si cada palabra empieza por mayúscula y el resto de sus caracteres están en minúsculas.              |
| `variable.partition("x")`                          | Devuelve una tupla con la parte anterior a la primera aparición de `x`, el propio `x` y la parte posterior.          |
| `variable.strip()`                                 | Elimina los espacios al principio y al final de la cadena.                                                           |

???+ example "Operaciones habituales sobre cadenas"

    ```python title="operaciones_habituales_sobre_cadenas.py" linenums="1"
    frase: str = "  Hola buenas  "

    print(frase.strip().upper())
    print(frase.split())
    print(frase.replace("buenas", "Daniel").strip())
    print(frase.strip()[::-1])
    print(len(frase))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    HOLA BUENAS
    ['Hola', 'buenas']
    Hola Daniel
    saneub aloH
    15
    ```

### Listas

Una **lista** es una secuencia ordenada y **mutable** cuyos elementos pueden ser de
distintos tipos. Su tamaño es dinámico y se accede a sus elementos por índice, que
comienza en `0`, o por índice negativo desde el final.

???+ example "Crear una lista y acceder a sus elementos"

    ```python title="crear_lista_acceder_elementos.py" linenums="1"
    lista_amigos: list[str] = ["Jorge", "Fran", "Ricardo"]
    lista_vacia: list[str] = []

    print(f"El primer amigo es {lista_amigos[0]}")
    print(f"El último amigo es {lista_amigos[-1]}")
    print(lista_amigos[0:2])
    print(lista_amigos)
    print(lista_vacia)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    El primer amigo es Jorge
    El último amigo es Ricardo
    ['Jorge', 'Fran']
    ['Jorge', 'Fran', 'Ricardo']
    []
    ```

#### Operaciones sobre listas

| Operación                 | Descripción                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------- |
| `lista[indice] = x`       | Cambia el elemento en el índice especificado por `x`.                                  |
| `lista.extend(x)`         | Agrega los elementos de `x` al final de la lista actual.                               |
| `lista.append(x)`         | Añade un elemento `x` al final de la lista.                                            |
| `lista.insert(indice, x)` | Inserta `x` en el índice especificado.                                                 |
| `lista.remove(x)`         | Elimina la primera aparición de `x` en la lista.                                       |
| `lista.clear()`           | Vacía la lista.                                                                        |
| `lista.pop(indice)`       | Elimina y devuelve el elemento del índice indicado, o el último si se omite el índice. |
| `lista.index(x)`          | Devuelve el índice de la primera aparición de `x`.                                     |
| `lista.count(x)`          | Devuelve el número de veces que `x` aparece en la lista.                               |
| `lista.sort()`            | Ordena la lista en orden ascendente.                                                   |
| `lista.reverse()`         | Invierte el orden de los elementos en la lista.                                        |
| `lista2 = lista1.copy()`  | Crea una copia de `lista1` en `lista2`.                                                |
| `max(lista)`              | Devuelve el valor máximo de la lista.                                                  |
| `min(lista)`              | Devuelve el valor mínimo de la lista.                                                  |
| `del lista[indice]`       | Elimina el elemento situado en `indice`.                                               |

???+ example "Modificar una lista"

    ```python title="modificar_lista.py" linenums="1"
    numeros: list[int] = [3, 1, 2]

    numeros.append(4)
    numeros.insert(0, 10)
    print(numeros)

    numeros.sort()
    print(numeros)

    ultimo: int = numeros.pop()
    print(ultimo, numeros)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    [10, 3, 1, 2, 4]
    [1, 2, 3, 4, 10]
    10 [1, 2, 3, 4]
    ```

#### Comprensión de listas

La **comprensión de listas** (_list comprehension_) crea una lista nueva a partir de una
secuencia, con una sintaxis concisa que puede incluir una condición.

???+ example "Comprensión de listas"

    ```python title="comprension_listas.py" linenums="1"
    # Lista con los caracteres de una cadena
    mi_lista: list[str] = [letra for letra in "Hola"]
    print(mi_lista)

    # Lista con los cuadrados de una secuencia de números
    mi_lista_cuadrados: list[int] = [numero**2 for numero in range(0, 20, 2)]
    print(mi_lista_cuadrados)

    # Conversión de grados Celsius a grados Fahrenheit
    celsius: list[float] = [0, 10, 20, 34.5]
    fahrenheit: list[float] = [((9 / 5) * temp + 32) for temp in celsius]
    print(fahrenheit)

    # Lista con los cuadrados de los números pares
    mi_lista_pares: list[int] = [
        numero**2 for numero in range(0, 15) if numero % 2 == 0
    ]
    print(mi_lista_pares)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ['H', 'o', 'l', 'a']
    [0, 4, 16, 36, 64, 100, 144, 196, 256, 324]
    [32.0, 50.0, 68.0, 94.1]
    [0, 4, 16, 36, 64, 100, 144, 196]
    ```

#### Listas anidadas y matrices

Las listas pueden contener otras listas, lo que permite representar matrices o tablas de
datos y manejar información en varias dimensiones, como una imagen.

???+ example "Matriz como lista de listas"

    ```python title="matriz_lista_listas.py" linenums="1"
    matriz: list[list[int]] = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
    ]

    # Elemento de la tercera fila y tercera columna
    print(matriz[2][2])
    ```

    ```plaintext title="Salida esperada" linenums="1"
    9
    ```

### Tuplas

Una **tupla** es una secuencia ordenada e inmutable, por lo que sus elementos no pueden
modificarse tras su creación. Resulta útil para agrupar datos que no deben cambiar, como
unas coordenadas. Además, su construcción es algo más rápida y su consumo de memoria
menor que el de una lista equivalente, aunque el acceso y la iteración tienen un coste
prácticamente idéntico.

???+ example "Crear y desempaquetar tuplas"

    ```python title="crear_desempaquetar_tuplas.py" linenums="1"
    coordenadas: tuple[int, int] = (4, 5)
    print(f"Coordenada completa {coordenadas}")

    # Desempaquetado en dos variables
    x, y = coordenadas
    print(f"Primera coordenada {x} y segunda coordenada {y}")

    # Las tuplas pueden formar parte de otras estructuras
    lista_tuplas: list[tuple[int, int]] = [(1, 2), (3, 4), (5, 6)]
    print(f"Mi lista de tuplas es {lista_tuplas}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Coordenada completa (4, 5)
    Primera coordenada 4 y segunda coordenada 5
    Mi lista de tuplas es [(1, 2), (3, 4), (5, 6)]
    ```

#### Métodos de tuplas

A pesar de ser inmutables, las tuplas disponen de dos métodos:

| Método           | Descripción                                                    |
| ---------------- | -------------------------------------------------------------- |
| `tupla.count(x)` | Devuelve el número de veces que `x` aparece en la tupla.       |
| `tupla.index(x)` | Devuelve el índice de la primera aparición de `x` en la tupla. |

???+ example "Métodos de tuplas"

    ```python title="metodos_tuplas.py" linenums="1"
    tupla: tuple[int, ...] = (1, 2, 2, 3)

    print(tupla.count(2))
    print(tupla.index(3))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    2
    3
    ```

### _Sets_

Un _set_ es una colección **desordenada** de elementos únicos. No admite duplicados, lo
que lo convierte en una herramienta útil para eliminar valores repetidos y para realizar
operaciones de conjuntos como uniones e intersecciones.

Un _set_ se define enumerando sus elementos entre llaves, como `{"a", "b", "c"}`, o con
la función `set()`. Un par de llaves vacías crea un diccionario, de modo que un _set_
vacío solo puede construirse con `set()`.

???+ example "Crear un _set_ y añadir elementos"

    ```python title="crear_set_anadir_elementos.py" linenums="1"
    mi_set: set[int] = set()
    mi_set.add(1)

    # El segundo 1 no se añade, ya que los valores de un set son únicos
    mi_set.add(1)
    print(mi_set)

    # Un set creado a partir de una lista elimina sus duplicados
    sin_repetidos: set[int] = set([3, 1, 2, 3, 1])
    print(sin_repetidos)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    {1}
    {1, 2, 3}
    ```

#### Métodos de _sets_

| Método                     | Descripción                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------- |
| `s.add(x)`                 | Añade un elemento `x` al _set_.                                                         |
| `s.clear()`                | Elimina todos los elementos del _set_.                                                  |
| `sc = s.copy()`            | Crea una copia del _set_.                                                               |
| `s1.difference(s2)`        | Devuelve los elementos en `s1` que no están en `s2`.                                    |
| `s1.difference_update(s2)` | Elimina los elementos en `s1` que están en `s2`.                                        |
| `s.discard(elem)`          | Elimina el elemento `elem` del _set_ sin causar error si `elem` no está presente.       |
| `s1.intersection(s2)`      | Devuelve los elementos comunes a `s1` y `s2`.                                           |
| `s1.issubset(s2)`          | Verifica si todos los elementos de `s1` están en `s2`.                                  |
| `s1.union(s2)`             | Devuelve la unión de `s1` y `s2`, es decir, todos los elementos únicos de ambos _sets_. |

???+ example "Operaciones entre _sets_"

    ```python title="operaciones_entre_sets.py" linenums="1"
    a: set[int] = {1, 2, 3}
    b: set[int] = {3, 4}

    print(a.union(b))
    print(a.intersection(b))
    print(a.difference(b))
    print(a.issubset({1, 2, 3, 4}))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    {1, 2, 3, 4}
    {3}
    {1, 2}
    True
    ```

### Diccionarios

Un **diccionario** almacena pares **clave-valor**. Las claves son únicas y sirven para
acceder a los valores correspondientes. Los diccionarios son mutables y se definen entre
llaves `{}`.

???+ example "Crear un diccionario y acceder a sus valores"

    ```python title="crear_diccionario_acceder_valores.py" linenums="1"
    conversion_meses: dict[str, str] = {
        "Ene": "Enero",
        "Feb": "Febrero",
        "Mar": "Marzo",
    }

    # Acceso directo y con get()
    print(conversion_meses["Ene"])
    print(conversion_meses.get("Ene"))

    # get() permite indicar un valor por defecto cuando la clave no existe
    clave: str = "Daniel"
    print(conversion_meses.get(clave, f"La clave {clave} no está en el diccionario"))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Enero
    Enero
    La clave Daniel no está en el diccionario
    ```

#### Métodos de diccionarios

| Método                 | Descripción                                                  |
| ---------------------- | ------------------------------------------------------------ |
| `diccionario.items()`  | Devuelve una vista de los pares clave-valor del diccionario. |
| `diccionario.keys()`   | Devuelve una vista de las claves del diccionario.            |
| `diccionario.values()` | Devuelve una vista de los valores del diccionario.           |

???+ example "Diccionarios anidados"

    Es posible crear diccionarios dentro de otros diccionarios para representar
    estructuras más complejas.

    ```python title="diccionarios_anidados.py" linenums="1"
    inventario: dict[str, dict[str, int]] = {"almacen": {"tornillos": 100}}

    # Acceder al valor asociado a la clave interna
    print(inventario["almacen"]["tornillos"])
    ```

    ```plaintext title="Salida esperada" linenums="1"
    100
    ```

???+ example "Iteración sobre diccionarios"

    Se puede iterar sobre las claves, los valores o los pares clave-valor.

    ```python title="iteracion_sobre_diccionarios.py" linenums="1"
    d: dict[str, int] = {"k1": 1, "k2": 2}

    for llave in d.keys():
        print(llave)

    for valor in d.values():
        print(valor)

    for elemento in d.items():
        print(elemento)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    k1
    k2
    1
    2
    ('k1', 1)
    ('k2', 2)
    ```

???+ example "Listas de diccionarios"

    Combinar listas y diccionarios permite crear estructuras más elaboradas, como una
    lista de clientes y sus animales.

    ```python title="listas_diccionarios.py" linenums="1"
    # El tipo de los valores varía según la clave, ya que unos almacenan una cadena
    # con el nombre y otros una lista de nombres de animales
    clientes: list[dict[str, str | list[str]]] = [
        {"nombre": "Lucía", "animales": ["Pakito", "Pakon", "Pakonazo"]},
        {"nombre": "Marcos", "animales": ["Rodolfo"]},
        {"nombre": "Elena"},
    ]

    for cliente in clientes:
        animales = cliente.get("animales", "No tiene animales")
        print(f"{cliente['nombre']} tiene: {animales}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Lucía tiene: ['Pakito', 'Pakon', 'Pakonazo']
    Marcos tiene: ['Rodolfo']
    Elena tiene: No tiene animales
    ```

## Funciones

Una **función** es un bloque de código reutilizable que realiza una tarea concreta.
Dividir un programa en funciones lo hace más organizado, legible y fácil de mantener.

### Métodos

Los **métodos** son funciones asociadas a un objeto, como una instancia de una
[clase](section_3_advanced.md#programacion-orientada-a-objetos), sobre el que actúan y
cuyo estado pueden modificar. Cada tipo de objeto dispone de los suyos. Los de `str`,
por ejemplo, convierten la cadena a mayúsculas, la dividen en palabras o reemplazan
subcadenas.

???+ example "Métodos de `str`"

    ```python title="metodos_str.py" linenums="1"
    texto: str = "hola mundo"

    print(texto.upper())
    print(texto.split())
    print(texto.replace("mundo", "Python"))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    HOLA MUNDO
    ['hola', 'mundo']
    hola Python
    ```

???+ example "Consultar los métodos disponibles con `dir()` y `help()`"

    La función `dir()` lista los nombres disponibles para un tipo de objeto, y
    `help()` muestra la documentación de uno concreto.

    ```python title="consultar_metodos_disponibles_dir.py" linenums="1"
    # Primeros cinco métodos públicos de str
    print([nombre for nombre in dir(str) if not nombre.startswith("_")][:5])

    # Documentación del método upper()
    help(str.upper)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ['capitalize', 'casefold', 'center', 'count', 'encode']
    Help on method_descriptor:

    upper(self, /) unbound builtins.str method
        Return a copy of the string converted to uppercase.
    ```

### Definición de funciones

A diferencia de los métodos, las funciones no están vinculadas a ningún objeto y pueden
invocarse desde cualquier punto del programa. Se definen con la palabra clave `def`,
seguida del nombre de la función y de paréntesis con sus parámetros. Los parámetros
pueden tener valores predeterminados, y entonces es posible omitirlos al llamar a la
función.

!!! note "Sintaxis"

    ```python title="sintaxis_definicion_funciones.py" linenums="1"
    def nombre_de_la_funcion(
        parametro: tipo,
        otro_parametro: tipo = valor_por_defecto,
    ) -> tipo_de_retorno:
        """
        Descripción de la función.
        """

        return valor_de_retorno
    ```

???+ example "Definir una función y llamarla"

    ```python title="definir_funcion_llamarla.py" linenums="1"
    def saludo(nombre: str) -> str:
        """
        Genera un saludo para el nombre indicado.

        Args:
            nombre: Nombre de la persona a la que se saluda.

        Returns:
            El mensaje de saludo construido a partir del nombre.
        """

        return f"¡Hola, {nombre}!"

    print(saludo("Mundo"))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ¡Hola, Mundo!
    ```

???+ example "Parámetros con valor predeterminado"

    ```python title="parametros_valor_predeterminado.py" linenums="1"
    def saludo(nombre: str = "Mundo") -> str:
        """
        Genera un saludo para el nombre indicado.

        Args:
            nombre: Nombre de la persona a la que se saluda. Si se omite, se utiliza
                el valor predeterminado "Mundo".

        Returns:
            El mensaje de saludo construido a partir del nombre.
        """

        return f"¡Hola, {nombre}!"

    print(saludo())
    print(saludo("Python"))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ¡Hola, Mundo!
    ¡Hola, Python!
    ```

    Si se llama a `saludo()` sin argumentos se utiliza el valor predeterminado, y si se
    proporciona uno, este lo reemplaza.

???+ example "Función para comprobar una lista"

    Esta función toma una lista de números como entrada y separa los números pares e
    impares en dos _sets_ distintos.

    ```python title="funcion_comprobar_lista.py" linenums="1"
    def comprobar_lista(lista: list[int]) -> None:
        """
        Separa los números pares e impares de una lista y muestra el resultado.

        Args:
            lista: Números enteros que se desean clasificar.
        """

        pares: set[int] = set()
        impares: set[int] = set()

        for numero in lista:
            if numero % 2 == 0:
                pares.add(numero)
            else:
                impares.add(numero)

        print(f"Números pares de la lista recibida: {pares}")
        print(f"Números impares de la lista recibida: {impares}")

    comprobar_lista([1, 1, 1, 1, 1, 1, 23, 56, 87, 918, 23, 12, 3, 2, 4, 6, 5])
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Números pares de la lista recibida: {2, 4, 6, 12, 918, 56}
    Números impares de la lista recibida: {1, 3, 5, 23, 87}
    ```

???+ example "Función con tuplas"

    Este ejemplo muestra una función que determina el trabajador con más horas
    trabajadas.

    ```python title="funcion_tuplas.py" linenums="1"
    def mejor_trabajador(lista: list[tuple[str, int]]) -> tuple[str, int]:
        """
        Determina el trabajador con mayor número de horas trabajadas.

        Args:
            lista: Pares formados por el nombre del empleado y sus horas trabajadas.

        Returns:
            Una tupla con el nombre del mejor trabajador y sus horas trabajadas.
        """

        maximo: int = 0
        mejor: str = ""

        for empleado, horas in lista:
            if horas > maximo:
                maximo = horas
                mejor = empleado

        return (mejor, maximo)

    horas_trabajadores: list[tuple[str, int]] = [
        ("Daniel", 22), ("Kike", 20), ("Ricardo", 25)
    ]
    mejor, maximo = mejor_trabajador(horas_trabajadores)
    print(f"El mejor trabajador es {mejor} que ha trabajado un total de {maximo} horas")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    El mejor trabajador es Ricardo que ha trabajado un total de 25 horas
    ```

???+ example "Funciones que llaman a otras funciones"

    En este ejemplo se muestra un juego simple donde las funciones interactúan entre sí.
    Se utiliza la función `shuffle()` del módulo `random`, que reordena una lista de
    manera aleatoria.

    ```python title="funciones_llaman_otras_funciones.py" linenums="1"
    from random import shuffle

    # Lista de vasos donde la letra O representa la bolita
    vasos: list[str] = [" ", "O", " "]

    def barajar_lista(mi_lista: list[str]) -> list[str]:
        """
        Reordena aleatoriamente los elementos de una lista.

        Args:
            mi_lista: Lista de vasos que se desea barajar.

        Returns:
            La misma lista con sus elementos reordenados.
        """

        shuffle(mi_lista)
        return mi_lista

    def inicio() -> None:
        """
        Muestra la posición inicial de la bolita antes de barajar los vasos.
        """

        print("La bolita se encuentra en el vaso 2\n")
        print("vaso 1: ")
        print("vaso 2: O")
        print("vaso 3: ")
        print("\nMoviendo la bola por los diferentes vasos...\n")

    def operar() -> None:
        """
        Solicita al usuario el vaso elegido, valida que esté dentro del rango y delega la
        comprobación del acierto en `comprobar()`.
        """

        resultado: int = int(input("¿En qué vaso está la bolita?: "))

        while resultado < 1 or resultado > 3:
            print("Este vaso no existe")
            resultado = int(input("¿En qué vaso está la bolita?: "))

        comprobar(resultado)

    def comprobar(resultado: int) -> None:
        """
        Comprueba si la elección del usuario coincide con la posición de la bolita.

        Args:
            resultado: Número del vaso elegido por el usuario.
        """

        if vasos[resultado - 1] == "O":
            print("\n¡Has acertado!\n")
        else:
            print("\nHas fallado :(\n")

        for i, vaso in enumerate(vasos, start=1):
            print(f"vaso {i}: {vaso}")

    inicio()
    barajar_lista(vasos)
    operar()
    ```

    La posición de la bolita es aleatoria, de modo que el resultado cambia en cada
    ejecución. Una ejecución posible, en la que el usuario escribe `2`, es la siguiente:

    ```plaintext title="Salida esperada" linenums="1"
    La bolita se encuentra en el vaso 2

    vaso 1:
    vaso 2: O
    vaso 3:

    Moviendo la bola por los diferentes vasos...

    ¿En qué vaso está la bolita?: 2

    Has fallado :(

    vaso 1: O
    vaso 2:
    vaso 3:
    ```

### Alcance de las variables

Cada nombre de variable pertenece a un **ámbito** (_scope_), que determina desde qué
partes del programa es visible. Una asignación dentro de una función crea una variable
local, independiente de cualquier variable global con el mismo nombre. Para localizar un
nombre, Python sigue el orden **LEGB** (_Local, Enclosing, Global, Built-in_):

- **L (_Local_)**: Nombres asignados dentro de la función actual.
- **E (_Enclosing_)**: Nombres de las funciones envolventes, de la más interior a la más
  exterior.
- **G (_Global_)**: Nombres asignados en el nivel superior del archivo del módulo.
- **B (_Built-in_)**: Nombres que Python predefine en el módulo `builtins`, como `open`,
  `range` o `SyntaxError`.

???+ example "Variable local frente a variable global"

    ```python title="variable_local_frente_variable.py" linenums="1"
    x: int = 25

    def devolver_valor() -> int:
        """
        Devuelve un valor local que no altera la variable global del mismo nombre.

        Returns:
            El valor asignado dentro del ámbito local de la función.
        """

        x: int = 50
        return x

    print(x)
    print(devolver_valor())
    print(x)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    25
    50
    25
    ```

    La asignación de `x` dentro de la función crea una variable local, de modo que la
    variable global conserva su valor.

???+ example "Búsqueda de un nombre según LEGB"

    ```python title="busqueda_nombre_segun_legb.py" linenums="1"
    nombre: str = "global"

    def prueba() -> None:
        """
        Define una variable envolvente y dos funciones anidadas que la consultan.
        """

        nombre: str = "envolvente"

        def con_local() -> None:
            """
            Muestra el nombre local, que tiene prioridad sobre los demás.
            """

            nombre: str = "local"
            print(f"Con variable local: {nombre}")

        def sin_local() -> None:
            """
            Muestra el nombre del ámbito envolvente al no existir uno local.
            """

            print(f"Sin variable local: {nombre}")

        con_local()
        sin_local()

    def sin_envolvente() -> None:
        """
        Muestra el nombre global al no existir ni uno local ni uno envolvente.
        """

        print(f"Sin variable envolvente: {nombre}")

    prueba()
    sin_envolvente()
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Con variable local: local
    Sin variable local: envolvente
    Sin variable envolvente: global
    ```

    Cada función utiliza el primer nombre que encuentra en el orden LEGB.

Para modificar una variable global desde dentro de una función se utiliza la palabra
clave `global`. Se recomienda evitarla salvo que sea imprescindible, porque es más
seguro devolver un valor y asignarlo, de modo que la función no sobrescriba una variable
global de forma inadvertida.

???+ example "Modificar una variable global con `global`"

    ```python title="modificar_variable_global_global.py" linenums="1"
    x: int = 50

    def prueba() -> None:
        """
        Reasigna la variable global x mostrando su valor antes y después del cambio.
        """

        global x
        print(f"Valor de x antes: {x}")
        x = 200
        print(f"Valor de x después: {x}")

    prueba()
    print(f"Valor de x fuera: {x}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Valor de x antes: 50
    Valor de x después: 200
    Valor de x fuera: 200
    ```

### Valores centinela

Un valor predeterminado como `None` no permite distinguir un argumento omitido de uno
que se ha pasado de forma explícita con ese mismo valor. Lo mismo ocurre con marcadores
como `-1`, `0` o la cadena vacía, que pueden colisionar con datos reales. Un **valor
centinela** (_sentinel value_) resuelve esa ambigüedad mediante un objeto único cuya
única finalidad es representar la ausencia de valor. El patrón habitual consiste en
crearlo con `object()` y compararlo por identidad.

???+ example "Distinguir un argumento omitido de `None`"

    ```python title="distinguir_argumento_omitido_none.py" linenums="1"
    from typing import Any

    # Objeto único que representa la ausencia de argumento
    _AUSENTE = object()

    def inspeccionar_tipo(obj: Any = _AUSENTE) -> None:
        """
        Muestra el tipo del objeto recibido.

        Args:
            obj: Objeto cuyo tipo se desea inspeccionar. Si se omite, la
                función informa de que no se ha recibido ningún valor.
        """

        if obj is _AUSENTE:
            print("No se ha proporcionado ningún valor")
        else:
            print(type(obj))

    inspeccionar_tipo()
    inspeccionar_tipo(None)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    No se ha proporcionado ningún valor
    <class 'NoneType'>
    ```

    La segunda llamada informa del tipo de `None`, porque `None` es un valor recibido y
    no el centinela.

La comparación debe hacerse con `is`, que comprueba si dos nombres hacen referencia al
mismo objeto, y no con `==`, ya que el operador de igualdad puede estar redefinido en el
tipo del argumento y un objeto ajeno podría declararse igual al centinela. Una instancia
directa de `object` no admite atributos ni es igual a ningún otro objeto, lo que la
convierte en un centinela fiable. El guion bajo inicial de `_AUSENTE` indica que es un
detalle interno del módulo y no forma parte de su interfaz pública.

El patrón tiene una limitación. El centinela no aporta un tipo propio, por lo que la
firma queda anotada como `Any`, que admite cualquier valor. La
[PEP 661](https://peps.python.org/pep-0661/) resuelve esa limitación desde Python 3.15
con la función integrada `sentinel()`, cuyos objetos pueden usarse en las anotaciones de
tipo. Con `AUSENTE = sentinel("AUSENTE")`, por ejemplo, un parámetro puede anotarse como
`int | AUSENTE`.

### Argumentos arbitrarios (`*args` y `**kwargs`)

Las construcciones `*args` y `**kwargs` permiten que una función acepte un número
arbitrario de argumentos. Lo significativo son los operadores `*` y `**`, ya que `args`
y `kwargs` son solo los nombres adoptados por convención. Resultan útiles cuando no se
conoce de antemano cuántos valores recibirá la función.

Con parámetros fijos, la función solo admite el número de argumentos que declara, y
añadir parámetros opcionales con valores predeterminados amplía ese límite sin
eliminarlo. `*args` agrupa en una tupla todos los argumentos posicionales que recibe,
sin límite de cantidad.

???+ example "Número fijo, opcional y arbitrario de argumentos"

    ```python title="numero_fijo_opcional_arbitrario.py" linenums="1"
    def porcentaje_de_dos(a: float, b: float) -> float:
        """
        Calcula el cinco por ciento de la suma de dos valores.

        Args:
            a: Primer valor de la suma.
            b: Segundo valor de la suma.

        Returns:
            El cinco por ciento de la suma de ambos valores.
        """

        return sum((a, b)) * 0.05

    def porcentaje_de_tres(a: float, b: float, c: float = 0) -> float:
        """
        Calcula el cinco por ciento de la suma de hasta tres valores.

        Args:
            a: Primer valor de la suma.
            b: Segundo valor de la suma.
            c: Tercer valor de la suma, opcional.

        Returns:
            El cinco por ciento de la suma de los valores recibidos.
        """

        return sum((a, b, c)) * 0.05

    def porcentaje_de_varios(*args: float) -> float:
        """
        Calcula el cinco por ciento de la suma de un número arbitrario de valores.

        Args:
            *args: Valores numéricos que se desean sumar.

        Returns:
            El cinco por ciento de la suma de todos los valores recibidos.
        """

        return sum(args) * 0.05

    print(porcentaje_de_dos(40, 60))
    print(porcentaje_de_tres(40, 60))
    print(porcentaje_de_varios(40, 60, 100, 200))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    5.0
    5.0
    20.0
    ```

`**kwargs` hace lo equivalente con los argumentos de palabra clave, pero en lugar de una
tupla crea un diccionario.

???+ example "Argumentos de palabra clave arbitrarios"

    ```python title="argumentos_palabra_clave_arbitrarios.py" linenums="1"
    def mostrar_favoritos(**kwargs: str) -> None:
        """
        Muestra la fruta y la verdura favoritas si se han indicado.

        Args:
            **kwargs: Argumentos de palabra clave, entre los que se admiten las claves
                "fruta" y "verduras".
        """

        if "fruta" in kwargs:
            print(f"Mi fruta favorita es la {kwargs['fruta']}")
        else:
            print("No se encontró la fruta")

        if "verduras" in kwargs:
            print(f"Mi verdura favorita es la {kwargs['verduras']}")
        else:
            print("No se encontró la verdura")

    mostrar_favoritos(fruta="manzana", verduras="zanahoria")
    mostrar_favoritos(fruta="pera")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Mi fruta favorita es la manzana
    Mi verdura favorita es la zanahoria
    Mi fruta favorita es la pera
    No se encontró la verdura
    ```

???+ example "Combinar `*args` y `**kwargs`"

    ```python title="combinar_args_kwargs.py" linenums="1"
    def describir_mascota(*args: int, **kwargs: str) -> None:
        """
        Combina argumentos posicionales y de palabra clave en un único mensaje.

        Args:
            *args: Valores numéricos posicionales.
            **kwargs: Argumentos de palabra clave, entre los que se espera la clave
                "animal".
        """

        print(f"Tengo {args[0]} coneja llamada {kwargs['animal']}")
        print(f"Argumentos posicionales: {args}")
        print(f"Argumentos de palabra clave: {kwargs}")

    describir_mascota(1, 2, 3, 4, animal="Misifu")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Tengo 1 coneja llamada Misifu
    Argumentos posicionales: (1, 2, 3, 4)
    Argumentos de palabra clave: {'animal': 'Misifu'}
    ```

    Dentro de la función, `args` es una tupla con los argumentos posicionales y `kwargs`
    es un diccionario con los de palabra clave.

## Ejecución de _scripts_ y módulos

Un mismo archivo puede utilizarse como programa ejecutable y como biblioteca de
funciones reutilizables. Python distingue ambos usos mediante la variable especial
`__name__`, que permite ejecutar ciertos bloques únicamente cuando el archivo es el
punto de entrada del programa.

Cuando un archivo se ejecuta directamente, el intérprete asigna a `__name__` el valor
`"__main__"`. En cambio, si el archivo se importa como módulo, `__name__` toma el nombre
del archivo sin la extensión `.py`.

???+ example "Uso de `__name__`"

    En este ejemplo se emplean dos archivos, `modulo_a.py` y `modulo_b.py`, donde el
    primero importa al segundo.

    ```python title="modulo_a.py" linenums="1"
    import modulo_b

    print(f"Módulo A, __name__ establecido a: {__name__}")

    if __name__ == "__main__":
        print("Módulo A ejecutado directamente")
    else:
        print("Módulo A importado desde otro módulo")
    ```

    ```python title="modulo_b.py" linenums="1"
    print(f"Módulo B, __name__ establecido a: {__name__}")

    if __name__ == "__main__":
        print("Módulo B ejecutado directamente")
    else:
        print("Módulo B importado desde otro módulo")
    ```

    Al ejecutar `python modulo_a.py`, el resultado es el siguiente:

    ```plaintext title="Salida esperada" linenums="1"
    Módulo B, __name__ establecido a: modulo_b
    Módulo B importado desde otro módulo
    Módulo A, __name__ establecido a: __main__
    Módulo A ejecutado directamente
    ```

    Un módulo se ejecuta de arriba abajo, y una sentencia `import` se resuelve en el
    punto exacto en que aparece. Como en `modulo_a.py` el `import` es la primera
    sentencia, todo el contenido de `modulo_b.py` se ejecuta antes que el resto del
    archivo. Si el `import` estuviese después de los `print`, estos se ejecutarían
    primero.

    En el momento de la importación, la variable `__name__` de `modulo_b` contiene el
    nombre del módulo, mientras que en `modulo_a.py` contiene `"__main__"` porque es el
    archivo invocado directamente.

    Constituye una buena práctica definir una función `main()` que contenga el código
    principal del programa, ya que así se separa la lógica de ejecución de las
    definiciones reutilizables.

    ```python title="modulo_a.py" linenums="1"
    import modulo_b

    def main() -> None:
        """
        Ejecuta la lógica principal del programa.
        """

        print("Código principal de modulo_a.py")

    if __name__ == "__main__":
        main()
    ```

    Al ejecutar `python modulo_a.py` con esta nueva versión, el resultado es el
    siguiente:

    ```plaintext title="Salida esperada" linenums="1"
    Módulo B, __name__ establecido a: modulo_b
    Módulo B importado desde otro módulo
    Código principal de modulo_a.py
    ```

    Con esta estructura, el código de `main()` solo se ejecuta cuando el archivo se
    invoca directamente. Si el módulo se importa desde otro archivo, únicamente se
    evalúan las definiciones y las sentencias situadas fuera de la función, lo que
    resulta adecuado para exponer funciones y clases sin provocar efectos secundarios.

Con el núcleo del lenguaje cubierto, el capítulo de [avanzado](section_3_advanced.md)
continúa con los decoradores, los generadores, la programación funcional y la
programación orientada a objetos.
