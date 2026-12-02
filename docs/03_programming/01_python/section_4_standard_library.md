---
authors: Daniel Bazo Correa
description:
    Módulos de la biblioteca estándar de Python, manejo de errores y excepciones,
    trabajo con archivos y directorios, y expresiones regulares.
title: Biblioteca estándar
---

Python se distribuye con una biblioteca estándar muy amplia que cubre buena parte de las
necesidades habituales sin recurrir a paquetes externos. Presupone los capítulos de
[fundamentos](section_2_fundamentals.md) y de
[programación orientada a objetos](section_3_advanced.md#programacion-orientada-a-objetos),
ya que varios tipos y módulos se describen mediante clases y herencia.

## Bibliografía

- Python Software Foundation. (s.f.). _Python 3 Documentation_.
  <https://docs.python.org/3/>

## Módulos de la biblioteca estándar

Los módulos de la biblioteca estándar amplían las capacidades del lenguaje y se importan
directamente, sin instalar nada. Los siguientes son de los más utilizados.

### Módulo `collections`

El módulo `collections` proporciona tipos de datos especializados, como `Counter`,
`defaultdict` y `namedtuple`, que son alternativas especializadas a los contenedores
generales (`dict`, `list`, `set` y `tuple`).

#### `Counter`

`Counter` es una subclase de diccionario para contar elementos. Almacena los elementos
como claves y su recuento como valores.

???+ example "Contar elementos con `Counter`"

    ```python title="contar_elementos_counter.py" linenums="1"
    from collections import Counter

    lista: list[int | str] = [1, 1, 1, 2, 2, 3, "a", "adios"]
    cuenta: Counter[int | str] = Counter(lista)

    # Los elementos se devuelven ordenados de mayor a menor número de apariciones
    print(cuenta.most_common())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    [(1, 3), (2, 2), (3, 1), ('a', 1), ('adios', 1)]
    ```

#### `defaultdict`

`defaultdict` es una subclase de `dict` que, al acceder a una clave inexistente, la crea
con el valor que produce la factoría indicada, en lugar de lanzar un `KeyError`.

???+ example "Valor por defecto con `defaultdict`"

    ```python title="valor_defecto_defaultdict.py" linenums="1"
    from collections import defaultdict

    d: defaultdict[str, int] = defaultdict(lambda: 0)

    print(d["inexistente"])
    print(dict(d))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    0
    {'inexistente': 0}
    ```

!!! warning "El acceso inserta la clave"

    `defaultdict` no solo devuelve el valor por defecto, sino que además **añade la
    clave al diccionario**. Tras la consulta del ejemplo, `len(d)` vale 1 y la clave
    `"inexistente"` forma parte del diccionario, algo que resulta sorprendente si solo
    se pretendía comprobar un valor.

    Cuando no se desea ese efecto, la alternativa es
    `dict.get(clave, valor_por_defecto)`, que devuelve el valor indicado sin modificar
    el diccionario.

#### `namedtuple`

`namedtuple` es una subclase de tupla que permite acceder a sus elementos por nombre en
lugar de por índice.

???+ example "Tupla con campos con nombre"

    ```python title="tupla_campos_nombre.py" linenums="1"
    from collections import namedtuple

    Conejo = namedtuple("Conejo", ["edad", "color", "nombre"])
    misifu = Conejo(edad=2, color="Blanco", nombre="Misifu")

    print(misifu.edad)
    print(misifu)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    2
    Conejo(edad=2, color='Blanco', nombre='Misifu')
    ```

### Módulo `datetime`

El módulo `datetime` permite trabajar con fechas y horas. Con él se crean objetos de
fecha, se opera con ellos y se extrae información como el año, el mes o el día.

???+ example "Fechas y horas con `datetime`"

    ```python title="fechas_horas_datetime.py" linenums="1"
    import datetime
    from datetime import date

    # Objeto de tiempo creado con hora y minuto
    mi_tiempo: datetime.time = datetime.time(2, 20)
    print(mi_tiempo.minute)
    print(mi_tiempo)

    # Extracción del día, el mes y el año de una fecha
    fecha: date = date(2024, 3, 15)
    print(f"Día: {fecha.day}, Mes: {fecha.month}, Año: {fecha.year}")

    # La resta de dos fechas devuelve el intervalo entre ambas
    fecha1: date = date(2021, 11, 3)
    fecha2: date = date(2020, 11, 2)
    print(fecha1 - fecha2)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    20
    02:20:00
    Día: 15, Mes: 3, Año: 2024
    366 days, 0:00:00
    ```

    La fecha actual del sistema se obtiene con `date.today()`, que devuelve un resultado
    distinto cada día.

### Módulo `math`

El módulo `math` amplía las operaciones numéricas disponibles por defecto.

| Función o constante | Descripción                                              |
| ------------------- | -------------------------------------------------------- |
| `math.floor(x)`     | Redondea $x$ hacia abajo, es decir, $\lfloor x \rfloor$. |
| `math.ceil(x)`      | Redondea $x$ hacia arriba, es decir, $\lceil x \rceil$.  |
| `math.sqrt(x)`      | Devuelve la raíz cuadrada de $x$, es decir, $\sqrt{x}$.  |
| `math.pi`           | Constante $\pi$.                                         |

El módulo proporciona además constantes y funciones matemáticas comunes, como los
logaritmos y las funciones trigonométricas.

???+ example "Funciones y constantes de `math`"

    ```python title="funciones_constantes_math.py" linenums="1"
    import math

    print(math.floor(3.1415), math.ceil(3.1415), math.sqrt(16))
    print(math.pi)
    print(math.e)

    # Logaritmo en base 2 de 100 con la función general
    print(math.log(100, 2))

    # Función específica de base 2, más precisa
    print(math.log2(100))

    # Funciones trigonométricas
    print(math.sin(math.radians(90)))
    print(math.degrees(math.pi / 2))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    3 4 4.0
    3.141592653589793
    2.718281828459045
    6.643856189774725
    6.643856189774724
    1.0
    90.0
    ```

!!! note "Precisión de `math.log` frente a `math.log2`"

    Los dos logaritmos anteriores difieren en el último dígito. `math.log(100, 2)`
    calcula el cociente de dos logaritmos naturales y arrastra el error de ambas
    operaciones, mientras que `math.log2(100)` emplea la función específica de la
    biblioteca de C y resulta más precisa. Cuando la base es 2 o 10 conviene emplear
    `math.log2` o `math.log10`.

### Módulo `decimal`

Para valores monetarios o cálculos que exigen precisión decimal exacta, se recomienda el
tipo `Decimal` del módulo `decimal` en lugar de `float`, cuya representación en punto
flotante introduce errores de redondeo inherentes.

???+ example "`float` frente a `Decimal`"

    ```python title="float_frente_decimal.py" linenums="1"
    from decimal import Decimal

    print(0.1 + 0.2)
    print(Decimal("0.1") + Decimal("0.2"))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    0.30000000000000004
    0.3
    ```

    El valor de un `Decimal` debe construirse a partir de una cadena y no de un `float`,
    ya que `Decimal(0.1)` heredaría el error de representación del literal.

### Módulo `random`

El módulo `random` genera números pseudoaleatorios y ofrece funciones para elegir
elementos al azar o barajar listas.

???+ example "Números aleatorios con una semilla fija"

    ```python title="numeros_aleatorios_semilla_fija.py" linenums="1"
    import random

    # La semilla se fija antes de generar valores para que la secuencia sea reproducible
    random.seed(101)

    # Número aleatorio entre 0 y 100, ambos incluidos
    print(random.randint(0, 100))

    lista: list[int] = list(range(10))

    # Un elemento aleatorio de la lista
    print(random.choice(lista))

    # Varios elementos, con repetición y sin repetición
    print(random.choices(lista, k=5))
    print(random.sample(lista, k=4))

    # Barajar la lista, modificándola en el sitio
    random.shuffle(lista)
    print(lista)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    74
    3
    [9, 5, 3, 0, 5]
    [9, 3, 4, 8]
    [8, 9, 6, 4, 1, 2, 0, 7, 5, 3]
    ```

!!! warning "No apto para usos criptográficos"

    El módulo `random` genera números **pseudoaleatorios** a partir de un estado interno
    determinista, de modo que fijar la semilla reproduce siempre la misma secuencia. Esa
    propiedad es deseable para poder repetir un experimento, pero inaceptable al generar
    contraseñas, _tokens_ de sesión o claves. Para esos casos existe el módulo
    `secrets`, que se apoya en la fuente de entropía del sistema operativo.

### Módulos `time` y `timeit`

Para evaluar la eficiencia del código se mide el tiempo que tarda una función en
ejecutarse. El módulo `time` ofrece una forma sencilla de hacerlo con
`time.perf_counter()`, un reloj monótono de alta resolución, y `timeit` repite la
medición muchas veces para obtener resultados más fiables.

???+ example "Medir el tiempo de ejecución"

    ```python title="medir_tiempo_ejecucion.py" linenums="1"
    import time
    import timeit

    def func_uno(n: int) -> list[str]:
        """
        Construye una lista de cadenas mediante comprensión de listas.

        Args:
            n: Número de elementos que se desean generar.

        Returns:
            La lista de cadenas generada.
        """

        return [str(num) for num in range(n)]

    def func_dos(n: int) -> list[str]:
        """
        Construye una lista de cadenas mediante la función map.

        Args:
            n: Número de elementos que se desean generar.

        Returns:
            La lista de cadenas generada.
        """

        return list(map(str, range(n)))

    # Con time: registrar el inicio, ejecutar el código y calcular la diferencia
    inicio: float = time.perf_counter()
    func_uno(1_000_000)
    print(f"time: {time.perf_counter() - inicio:.3f} s")

    # Con timeit: repetir la ejecución para obtener una medida más estable
    print(f"func_uno: {timeit.timeit(lambda: func_uno(100), number=10_000):.3f} s")
    print(f"func_dos: {timeit.timeit(lambda: func_dos(100), number=10_000):.3f} s")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    time: 0.113 s
    func_uno: 0.061 s
    func_dos: 0.059 s
    ```

    Los tiempos dependen del equipo, de modo que los valores de la salida son solo
    orientativos.

#### Funciones mágicas de Jupyter

Los _notebooks_ de Jupyter ofrecen las **funciones mágicas**, órdenes propias del
entorno que no forman parte del lenguaje ni de su biblioteca estándar. Las de línea se
escriben con un único signo de porcentaje y afectan solo a la línea en que aparecen,
mientras que las de celda se escriben con dos signos y afectan a la celda completa.

???+ example "Cronometrar con `%timeit` y `%%timeit`"

    En una celda de un _notebook_, la función mágica de línea cronometra únicamente la
    expresión de su línea:

    ```python title="cronometrar_linea.ipynb" linenums="1"
    %timeit [str(num) for num in range(100)]
    ```

    ```plaintext title="Salida esperada" linenums="1"
    12.3 μs ± 4.64 μs per loop (mean ± std. dev. of 7 runs, 100,000 loops each)
    ```

    La de celda cronometra todo el contenido de la celda, y debe ocupar su primera
    línea:

    ```python title="cronometrar_celda.ipynb" linenums="1"
    %%timeit
    lista_uno = [str(num) for num in range(100)]
    lista_dos = list(map(str, range(100)))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    16.9 μs ± 1.82 μs per loop (mean ± std. dev. of 7 runs, 100,000 loops each)
    ```

    Los tiempos dependen del equipo, de modo que los valores de la salida son solo
    orientativos.

## Manejo de errores y excepciones

### Validación de datos

Cuando una función recibe valores del usuario, conviene verificar que son correctos
antes de usarlos. Este proceso se denomina **validación de datos**. Una forma cómoda de
realizarla es un bucle `while` que vuelve a pedir el valor hasta que es válido.

???+ example "Pedir un número hasta que sea válido"

    ```python title="pedir_numero_valido.py" linenums="1"
    def eleccion_usuario() -> int:
        """
        Solicita al usuario un número entre 1 y 10 hasta obtener un valor válido.

        Returns:
            El número validado introducido por el usuario.
        """

        while True:
            eleccion: str = input("Número de 1 a 10: ")

            if not eleccion.isdigit():
                print("El valor introducido no es un número")
            elif not 1 <= int(eleccion) <= 10:
                print("El número introducido está fuera del rango")
            else:
                return int(eleccion)

    print(f"Número elegido: {eleccion_usuario()}")
    ```

    En la ejecución siguiente, el usuario escribe primero un texto, después un número
    fuera de rango y por último un valor válido:

    ```plaintext title="Salida esperada" linenums="1"
    Número de 1 a 10: abc
    El valor introducido no es un número
    Número de 1 a 10: 42
    El número introducido está fuera del rango
    Número de 1 a 10: 7
    Número elegido: 7
    ```

La función `input()` puede resultar problemática, porque espera la interacción del
usuario. Si se ejecuta por accidente dos veces en un _notebook_ de Jupyter, la celda
queda esperando una respuesta que no llega y hay que interrumpir el _kernel_ para
recuperar el control. Para limpiar la salida de una celda al mostrar mensajes de error
repetidos, el módulo `IPython.display` ofrece la función `clear_output()`, que solo
tiene efecto dentro de un _notebook_.

???+ example "Limpiar la salida de una celda"

    ```python title="limpiar_salida_celda.ipynb" linenums="1"
    from IPython.display import clear_output

    clear_output(wait=True)
    ```

### Excepciones (`try`, `except` y `finally`)

El manejo de excepciones permite planificar y gestionar los errores que puedan surgir.
Sin él, cualquier error detiene el programa entero, mientras que con él es posible
notificar el problema y seguir con la ejecución. Las palabras clave que intervienen son
las siguientes:

- `try`: Bloque de código que se intenta ejecutar y que puede producir un error.
- `except`: Bloque que se ejecuta en caso de que el bloque `try` lance una excepción.
- `else`: Bloque que se ejecuta solo si el bloque `try` termina sin lanzar ninguna
  excepción.
- `finally`: Bloque final que se ejecuta independientemente de si hubo un error o no.
- `raise`: Lanza una excepción, o vuelve a lanzar la capturada para que se propague
  hacia el código que invocó a la función.

???+ example "Manejo de excepciones con `try`, `except`, `else` y `finally`"

    ```python title="manejo_excepciones_try_except.py" linenums="1"
    def dividir(a: float, b: float) -> None:
        """
        Divide dos números y muestra el resultado o el error producido.

        Args:
            a: Dividendo.
            b: Divisor.
        """

        try:
            resultado: float = a / b
        except ZeroDivisionError:
            print("No se puede dividir entre cero")
        except TypeError:
            print("Los operandos deben ser numéricos")
        else:
            print(f"Resultado: {resultado}")
        finally:
            print("Operación finalizada")

    dividir(10, 2)
    dividir(1, 0)
    dividir(1, "a")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Resultado: 5.0
    Operación finalizada
    No se puede dividir entre cero
    Operación finalizada
    Los operandos deben ser numéricos
    Operación finalizada
    ```

    Los bloques `except` se evalúan en orden y se ejecuta el primero que coincide con el
    tipo de la excepción. El bloque `finally` se ejecuta en los tres casos.

???+ example "Reintentar hasta obtener un valor válido"

    ```python title="reintentar_hasta_obtener_valor.py" linenums="1"
    def introducir_entero() -> int:
        """
        Solicita un número entero al usuario hasta que la conversión sea correcta.

        Returns:
            El número entero introducido.
        """

        while True:
            try:
                valor: int = int(input("Número entero: "))
            except ValueError:
                print("El valor introducido no es un número")
            else:
                return valor

    print(f"El valor {introducir_entero()} es correcto")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Número entero: hola
    El valor introducido no es un número
    Número entero: 12
    El valor 12 es correcto
    ```

Desde Python 3.11 es posible añadir notas a una excepción capturada con el método
`add_note`, lo que facilita la depuración al aportar contexto sobre el error.

???+ example "Añadir contexto a una excepción"

    ```python title="anadir_contexto_excepcion.py" linenums="1"
    try:
        int("abc")
    except ValueError as e:
        e.add_note("Contexto adicional sobre el error")
        raise
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Traceback (most recent call last):
      File "/ruta/anadir_contexto_excepcion.py", line 2, in <module>
        int("abc")
        ~~~^^^^^^^
    ValueError: invalid literal for int() with base 10: 'abc'
    Contexto adicional sobre el error
    ```

    La ruta del archivo en el mensaje depende de dónde se ejecute el programa.

### Depuración

El depurador o _debugger_ permite identificar y corregir errores inspeccionando el
estado del programa mientras se ejecuta. En lugar de recurrir a `print()`, se puede usar
el depurador interactivo de Python, `pdb`. La función `breakpoint()` detiene la
ejecución en ese punto e inicia el depurador. La forma clásica equivalente es
`pdb.set_trace()`.

???+ example "Detener la ejecución con `breakpoint()`"

    ```python title="detener_ejecucion_breakpoint.py" linenums="1"
    x: list[int] = [1, 2, 3]
    y: int = 1

    breakpoint()

    # La siguiente línea provoca un TypeError, ya que no es posible sumar int y list
    resultado: int = y + x
    ```

    En el depurador, `p` muestra el valor de una expresión y `c` continúa la ejecución:

    ```plaintext title="Salida esperada" linenums="1"
    > /ruta/detener_ejecucion_breakpoint.py(4)<module>()
    -> breakpoint()
    (Pdb) p x
    [1, 2, 3]
    (Pdb) c
    Traceback (most recent call last):
      File "/ruta/detener_ejecucion_breakpoint.py", line 7, in <module>
        resultado: int = y + x
                         ~~^~~
    TypeError: unsupported operand type(s) for +: 'int' and 'list'
    ```

## Trabajo con archivos y directorios

### Lectura y escritura

La función `open()` abre un archivo. Su segundo argumento indica el modo de apertura,
que determina si el archivo se abre para leer, para escribir o para ambas cosas:

| Modo | Descripción                                                                                                                  |
| ---- | ---------------------------------------------------------------------------------------------------------------------------- |
| `r`  | Solo lectura.                                                                                                                |
| `w`  | Solo escritura, reescribe los archivos existentes o crea uno nuevo.                                                          |
| `a`  | Para añadir información al final del archivo.                                                                                |
| `r+` | Lectura y escritura.                                                                                                         |
| `w+` | Escritura y lectura, reescribe los archivos existentes o crea uno nuevo.                                                     |
| `wb` | Escritura en binario. El sufijo `b` se combina con cualquier modo y hace que se trabaje con `bytes` en lugar de con cadenas. |

La sentencia `with` abre el archivo y lo asigna con `as` a un nombre, mediante un
**gestor de contexto** que lo cierra automáticamente al terminar el bloque, incluso si
se produce un error. Sin ella hay que llamar a `close()` de forma explícita, y por eso
`with` es la forma recomendada de abrir archivos. Para escribir se emplea `write()`, que
recibe la cadena que se desea guardar.

Para leer un archivo se utilizan los siguientes métodos:

| Método        | Descripción                                                            |
| ------------- | ---------------------------------------------------------------------- |
| `readable()`  | Devuelve un booleano para saber si se puede leer o no el archivo.      |
| `read()`      | Devuelve todo el contenido restante del archivo como una única cadena. |
| `readline()`  | Devuelve la siguiente línea a partir de la posición actual del cursor. |
| `readlines()` | Devuelve todas las líneas restantes del archivo en una lista.          |

Los tres últimos operan a partir de la posición del cursor, que avanza con cada lectura.
Así, `readline()` devuelve la primera línea la primera vez que se invoca, la segunda en
la siguiente llamada y una cadena vacía al llegar al final. Para volver al principio se
emplea `seek(0)`.

???+ example "Leer un archivo y mover el cursor"

    ```python title="leer_archivo_mover_cursor.py" linenums="1"
    with open("empleados.txt", "w") as archivo:
        archivo.write("Ana\nLuis\nMarta\n")

    with open("empleados.txt", "r") as archivo:
        print(archivo.readable())
        print(archivo.readline().strip())
        print(archivo.readlines())

        # El cursor está al final, de modo que una nueva lectura no devuelve nada
        print(repr(archivo.read()))

        archivo.seek(0)
        print(archivo.read().splitlines())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    True
    Ana
    ['Luis\n', 'Marta\n']
    ''
    ['Ana', 'Luis', 'Marta']
    ```

El modo `"a"` añade información al final de un archivo existente, sin reescribir su
contenido.

???+ example "Añadir información al final de un archivo"

    ```python title="anadir_informacion_final_archivo.py" linenums="1"
    with open("empleados.txt", "w") as archivo:
        archivo.write("Ana - Contabilidad")

    with open("empleados.txt", "a") as archivo:
        archivo.write("\nLuis - Ventas")

    with open("empleados.txt", mode="r") as archivo:
        print(archivo.read())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Ana - Contabilidad
    Luis - Ventas
    ```

### Rutas de archivos con `pathlib`

El módulo `pathlib` proporciona una interfaz orientada a objetos para trabajar con rutas
del sistema de archivos. Evita construir separadores a mano, concentra en un único
objeto la descomposición de la ruta y las operaciones sobre el sistema de archivos, y es
multiplataforma.

???+ example "Componer y consultar rutas con `Path`"

    ```python title="componer_consultar_rutas_path.py" linenums="1"
    from pathlib import Path

    # El operador / compone rutas con el separador propio del sistema
    ruta: Path = Path("datos") / "archivo.csv"
    print(ruta)

    # Componentes: nombre completo, nombre sin extensión, extensión y directorio
    print(ruta.name, ruta.stem, ruta.suffix, ruta.parent)

    # Comprobaciones sobre el sistema de archivos
    print(ruta.exists(), ruta.is_file())

    # Creación del directorio padre, sin error si ya existe
    ruta.parent.mkdir(parents=True, exist_ok=True)
    print(ruta.parent.is_dir())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    datos/archivo.csv
    archivo.csv archivo .csv datos
    False False
    True
    ```

### Gestión de directorios

Los módulos `os` y `shutil` permiten navegar por los directorios, crear, mover y
eliminar archivos, entre otras operaciones. El paquete externo `send2trash`, que debe
instalarse en el entorno virtual, envía los archivos a la papelera del sistema con
`send2trash.send2trash(ruta)` en lugar de borrarlos de forma definitiva.

???+ example "Crear, listar y mover archivos con `os` y `shutil`"

    ```python title="crear_listar_mover_archivos.py" linenums="1"
    import os
    import shutil

    # Creación de un directorio con un archivo de prueba
    os.makedirs("proyecto/datos", exist_ok=True)

    with open("prueba.txt", "w") as f:
        f.write("Esto es una prueba de escritura en un archivo")

    # Listado de los elementos del directorio proyecto
    print(sorted(os.listdir("proyecto")))

    # Movimiento del archivo al subdirectorio
    shutil.move("prueba.txt", "proyecto/datos/")
    print(os.listdir("proyecto/datos"))

    # Eliminación del archivo
    os.remove("proyecto/datos/prueba.txt")
    print(os.listdir("proyecto/datos"))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ['datos']
    ['prueba.txt']
    []
    ```

La función `os.walk()` recorre un directorio completo, con todos sus subdirectorios y
archivos.

???+ example "Recorrer un directorio con `os.walk()`"

    ```python title="recorrer_directorio_os_walk.py" linenums="1"
    import os

    os.makedirs("proyecto/datos", exist_ok=True)

    with open("proyecto/datos/a.txt", "w") as f:
        f.write("a")

    with open("proyecto/leeme.txt", "w") as f:
        f.write("leeme")

    for actual, subdirectorios, archivos in os.walk("proyecto"):
        print(f"Directorio actual: {actual}")
        print(f"Subdirectorios: {subdirectorios}")
        print(f"Archivos: {archivos}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Directorio actual: proyecto
    Subdirectorios: ['datos']
    Archivos: ['leeme.txt']
    Directorio actual: proyecto/datos
    Subdirectorios: []
    Archivos: ['a.txt']
    ```

### Manipulación de archivos CSV y JSON

Los archivos CSV (_Comma-Separated Values_) almacenan datos tabulares en texto plano,
sin imágenes, macros ni formato visual, y los utilizan las hojas de cálculo como Excel y
los programas de bases de datos. El módulo `csv` de la biblioteca estándar los lee y los
escribe. Para el análisis de datos, Pandas lee y escribe archivos CSV directamente, y
Openpyxl hace lo propio con las hojas de cálculo de Excel.

???+ example "Escribir y leer un archivo CSV"

    ```python title="escribir_leer_archivo_csv.py" linenums="1"
    import csv

    # El parámetro delimiter indica el carácter que separa una columna de otra
    with open("personas.csv", mode="w", newline="", encoding="utf-8") as archivo_salida:
        escritor = csv.writer(archivo_salida, delimiter=",")
        escritor.writerow(["nombre", "apellido", "correo"])
        escritor.writerows(
            [
                ["Daniel", "BC", "correo1@example.com"],
                ["Clara", "RA", "correo2@example.com"],
            ]
        )

    # El modo "a" añade filas al final del archivo existente
    with open("personas.csv", mode="a", newline="", encoding="utf-8") as archivo_salida:
        csv.writer(archivo_salida).writerow(["Luis", "PG", "correo3@example.com"])

    # Lectura como lista de filas, omitiendo la primera, que contiene los encabezados
    with open("personas.csv", encoding="utf-8") as datos:
        filas: list[list[str]] = list(csv.reader(datos))

    for numero, fila in enumerate(filas[1:]):
        print(f"{numero} : {fila[2]}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    0 : correo1@example.com
    1 : correo2@example.com
    2 : correo3@example.com
    ```

El módulo `json` trabaja con datos en formato JSON (_JavaScript Object Notation_). Su
función `loads()` convierte una cadena JSON en un objeto de Python, y `dumps()` hace el
camino inverso. Sus equivalentes `load()` y `dump()` leen y escriben directamente
archivos. Para obtener JSON desde una dirección web se utiliza el paquete externo
`requests`, con `requests.get(url, timeout=10).json()`.

???+ example "Convertir entre JSON y diccionarios"

    ```python title="convertir_entre_json_diccionarios.py" linenums="1"
    import json

    cadena_json: str = '{"Nombre":"Antonio", "Apellidos":"Adrian"}'
    persona: dict[str, str] = json.loads(cadena_json)
    print(f"Nombre: {persona['Nombre']}\nApellidos: {persona['Apellidos']}")

    # De diccionario a cadena JSON, con sangría para facilitar la lectura
    print(json.dumps(persona, indent=2))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Nombre: Antonio
    Apellidos: Adrian
    {
      "Nombre": "Antonio",
      "Apellidos": "Adrian"
    }
    ```

### Compresión de archivos

El módulo `zipfile` permite crear, leer y extraer archivos comprimidos en formato ZIP.

???+ example "Comprimir y extraer archivos ZIP"

    ```python title="comprimir_extraer_archivos_zip.py" linenums="1"
    import zipfile

    # Creación de archivos de prueba
    with open("nuevo_archivo.txt", "w") as f:
        f.write("Esto es solo un ejemplo de introducción de texto")

    with open("nuevo_archivo2.txt", "w") as f:
        f.write("Un poquito más de texto")

    # Creación del archivo comprimido y adición de los archivos
    with zipfile.ZipFile("comprimido_1.zip", "w") as archivo_comprimido:
        archivo_comprimido.write("nuevo_archivo.txt", compress_type=zipfile.ZIP_DEFLATED)
        archivo_comprimido.write("nuevo_archivo2.txt", compress_type=zipfile.ZIP_DEFLATED)

    # Contenido del archivo comprimido y extracción
    with zipfile.ZipFile("comprimido_1.zip", "r") as zip_obj:
        print(zip_obj.namelist())
        zip_obj.extractall("contenido_extraido")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ['nuevo_archivo.txt', 'nuevo_archivo2.txt']
    ```

## Expresiones regulares

Una **expresión regular** es una secuencia de caracteres que define un patrón de
búsqueda dentro de un texto. El módulo `re` permite buscar, extraer, reemplazar y
validar texto según esos patrones.

### Búsqueda de patrones

El módulo `re` ofrece varias funciones para localizar texto. `search()` encuentra la
primera coincidencia de un patrón, `findall()` devuelve todas las coincidencias como
lista y `finditer()` devuelve un iterador con objetos que contienen información
detallada de cada coincidencia.

???+ example "Buscar coincidencias con `search()`, `findall()` y `finditer()`"

    ```python title="buscar_coincidencias_search_findall.py" linenums="1"
    import re

    texto: str = "El número del agente es 111-111-1111"

    # Localiza la primera coincidencia y devuelve un objeto con su posición
    busqueda = re.search("número", texto)
    print(busqueda.start(), busqueda.end())

    # Todas las coincidencias como lista
    texto2: str = "Mi número favorito es el número 8"
    print(re.findall("número", texto2))

    # Índices de cada aparición, y texto coincidente con group()
    for palabra in re.finditer("número", texto2):
        print(f"{palabra.group()} -> {palabra.span()}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    3 9
    ['número', 'número']
    número -> (3, 9)
    número -> (25, 31)
    ```

### Clases de caracteres y cuantificadores

Las clases de caracteres definen conjuntos de caracteres que se desea buscar. Se
delimitan con corchetes `[]` y admiten rangos, negaciones y combinaciones. Los
cuantificadores especifican cuántas veces debe aparecer un patrón. La sintaxis básica es
`e{m,n}`, donde `e` es la expresión, `m` el mínimo de repeticiones y `n` el máximo.
Además, el asterisco `*` indica cero o más repeticiones y el signo `+`, una o más.

???+ example "Clases de caracteres y cuantificadores"

    ```python title="clases_caracteres_cuantificadores.py" linenums="1"
    import re

    notas: str = "ACAAAABCBCBAA"

    # Todas las calificaciones B, y las que son A o B
    print(re.findall("B", notas))
    print(re.findall("[AB]", notas))

    # Combinaciones AB o AC, con la clase de caracteres y con | para expresar alternativas
    print(re.findall("[A][B-C]", notas))
    print(re.findall("AB|AC", notas))

    # Negar un conjunto para obtener todo lo que no sea A
    print(re.findall("[^A]", notas))

    # El símbolo ^ fuera de los corchetes ancla la búsqueda al inicio de la cadena, por
    # lo que el resultado es una lista vacía al comenzar la cadena por A
    print(re.findall("^[^A]", notas))

    # Secuencias de entre 2 y 10 letras A consecutivas
    print(re.findall("A{2,10}", notas))

    # Con un único valor, el cuantificador exige exactamente ese número de repeticiones
    print(re.findall("A{2}", notas))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ['B', 'B', 'B']
    ['A', 'A', 'A', 'A', 'A', 'B', 'B', 'B', 'A', 'A']
    ['AC', 'AB']
    ['AC', 'AB']
    ['C', 'B', 'C', 'B', 'C', 'B']
    []
    ['AAAA', 'AA']
    ['AA', 'AA', 'AA']
    ```

    No deben incluirse espacios dentro de las llaves del cuantificador, ya que
    `"A{2, 2}"` devuelve un resultado vacío.

### Secuencias especiales y alternancia

Los patrones utilizan secuencias especiales para representar tipos de caracteres. Por
ejemplo, `\d` representa cualquier dígito. Conviene usar el prefijo `r` (_raw string_)
para que Python no interprete las barras invertidas como secuencias de escape. Los
paréntesis delimitan grupos, que se tratan más adelante, y el operador `|` expresa
alternativas.

???+ example "Dígitos, alternativas y exclusiones"

    ```python title="digitos_alternativas_exclusiones.py" linenums="1"
    import re

    texto: str = "Mi número de teléfono es 11 11 11 111"

    # El prefijo r indica a Python que la cadena es un patrón en crudo
    numero = re.search(r"\d{2} \d{2} \d{2} \d{3}", texto)
    print(numero.group())

    # Acceso a un grupo específico del resultado
    resultado = re.search(r"(\d{2}) (\d{2}) (\d{2}) (\d{3})", texto)
    print(resultado.group(4))

    # El operador | busca una u otra alternativa
    print(re.search(r"coneja|perro", "Tengo una coneja que se llama Misifu").group())
    print(re.search(r"coneja|perro", "Tengo un perro que se llama Tom").group())

    # El punto representa cualquier carácter, de modo que el patrón localiza
    # secuencias de tres caracteres terminadas en "at"
    print(re.findall(r".at", "The cat in the hat sat there"))

    # Exclusión de caracteres específicos, en este caso los dígitos
    print(re.findall(r"[^\d]+", "there are 3 numbers 34 inside 5 this sentence."))

    # Eliminación de los signos de puntuación
    frase: str = "This is a string! But it has punctuation. How can we remove it?"
    print(" ".join(re.findall(r"[^!.? ]+", frase)))

    # Búsqueda de palabras que comparten un prefijo común
    print(re.search(r"cat(fish|nap|claw)", "Hello, would you like some catfish?").group())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    11 11 11 111
    111
    coneja
    perro
    ['cat', 'hat', 'sat']
    ['there are ', ' numbers ', ' inside ', ' this sentence.']
    This is a string But it has punctuation How can we remove it
    catfish
    ```

El metacarácter `\w` representa cualquier carácter alfanumérico o el guion bajo, es
decir, el conjunto `[a-zA-Z0-9_]` ampliado por defecto a las letras y los dígitos de
Unicode. El siguiente ejemplo, que emplea también el asterisco, extrae los encabezados
de un texto en el que cada encabezado va seguido de `[edit]`.

???+ example "Extraer encabezados con `\w` y `*`"

    ```python title="extraer_encabezados.py" linenums="1"
    import re

    wiki: str = (
        "Overview[edit]\n"
        "FERPA protects student records.\n"
        "Rights of students[edit]\n"
        "Students may inspect their records.\n"
        "History[edit]\n"
    )

    # Palabras seguidas de [edit], con un límite de caracteres
    print(re.findall(r"[\w]{1,100}\[edit\]", wiki))

    # Expresión equivalente sin límite superior mediante el asterisco
    print(re.findall(r"[\w]*\[edit\]", wiki))

    # Extraer solo los títulos, descartando la etiqueta [edit]
    for titulo in re.findall(r"[\w ]*\[edit\]", wiki):
        print(re.split(r"\[", titulo)[0])
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ['Overview[edit]', 'students[edit]', 'History[edit]']
    ['Overview[edit]', 'students[edit]', 'History[edit]']
    Overview
    Rights of students
    History
    ```

### Grupos

Los grupos permiten hacer coincidir varios patrones a la vez y referirse a cada uno de
forma independiente. Se definen con paréntesis y pueden etiquetarse con nombres mediante
la sintaxis `(?P<nombre>...)`, lo que permite acceder a los resultados como un
diccionario.

???+ example "Grupos numerados y con nombre"

    ```python title="grupos_numerados_nombre.py" linenums="1"
    import re

    wiki: str = "Overview[edit]\nFERPA protects student records.\nHistory[edit]\n"

    # Agrupar el título y la etiqueta [edit] por separado
    print(re.findall(r"([\w ]*)(\[edit\])", wiki))

    # El grupo 0 es la coincidencia completa y el 1 es el primer grupo
    for item in re.finditer(r"([\w ]*)(\[edit\])", wiki):
        print(item.groups(), item.group(1))

    # Grupos con nombre, accesibles como un diccionario
    for item in re.finditer(r"(?P<title>[\w ]*)(?P<edit_link>\[edit\])", wiki):
        print(item.groupdict()["title"])
    ```

    ```plaintext title="Salida esperada" linenums="1"
    [('Overview', '[edit]'), ('History', '[edit]')]
    ('Overview', '[edit]') Overview
    ('History', '[edit]') History
    Overview
    History
    ```

### _Look-ahead_ y _look-behind_

Estas construcciones, denominadas conjuntamente **aserciones de anchura cero**, permiten
exigir que un patrón aparezca en una posición determinada sin incluirlo en el texto
capturado. El _look-ahead_ comprueba lo que viene inmediatamente después y se escribe
`(?=...)`, mientras que el _look-behind_ comprueba lo que precede y se escribe
`(?<=...)`. Ambas admiten la forma negativa, `(?!...)` y `(?<!...)`, que exige que el
patrón **no** aparezca en esa posición.

???+ example "Aserciones de anchura cero"

    ```python title="aserciones_anchura_cero.py" linenums="1"
    import re

    wiki: str = "Overview[edit]\nFERPA protects student records.\nHistory[edit]\n"

    # Look-ahead: títulos seguidos de [edit], sin arrastrar la etiqueta al resultado
    for item in re.finditer(r"(?P<title>[\w ]+)(?=\[edit\])", wiki):
        print(item.group("title"))

    texto: str = "El teclado cuesta €49 y el ratón €25, con 15 unidades en stock"

    # Look-behind: solo se capturan los números precedidos por el símbolo del euro
    print(re.findall(r"(?<=€)\d+", texto))

    # Look-behind negativo: números que no van precedidos por el símbolo
    print(re.findall(r"(?<!€)\b\d+", texto))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Overview
    History
    ['49', '25']
    ['15']
    ```

!!! note "Longitud fija en el _look-behind_"

    El módulo `re` exige que la expresión de un _look-behind_ tenga una longitud fija,
    por lo que `(?<=€|USD)` no es válido y produce un error de compilación del patrón.
    El _look-ahead_ no tiene esa restricción. Cuando se necesita una anchura variable
    hay que recurrir al paquete externo `regex`, que sí la admite.

### Patrones comentados con `re.VERBOSE`

La bandera `re.VERBOSE` permite repartir un patrón largo en varias líneas, ya que ignora
los espacios en blanco no escapados y admite comentarios dentro del propio patrón. Por
esa razón, los espacios que forman parte de la búsqueda deben escribirse como `\ `.

???+ example "Patrón comentado con `re.VERBOSE`"

    ```python title="patron_comentado_re_verbose.py" linenums="1"
    import re

    patron: str = r"""
    (?P<title>.*)          # Nombre de la universidad
    (–\ located\ in\ )     # Indicación de localización
    (?P<city>\w*)          # Ciudad
    (,\ )                  # Separador
    (?P<state>\w*)         # Estado
    """

    universidades: str = (
        "Harvard University – located in Cambridge, Massachusetts\n"
        "Stanford University – located in Stanford, California\n"
    )

    for item in re.finditer(patron, universidades, re.VERBOSE):
        print(item.groupdict())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    {'title': 'Harvard University ', 'city': 'Cambridge', 'state': 'Massachusetts'}
    {'title': 'Stanford University ', 'city': 'Stanford', 'state': 'California'}
    ```

Para más información sobre expresiones regulares, se puede consultar la
[documentación oficial](https://docs.python.org/3/library/re.html) y utilizar
herramientas como [regex101](https://regex101.com/) para depurar patrones.

El capítulo de [librerías](section_5_libraries.md) recopila paquetes de terceros que
amplían lo visto aquí, y el de [entornos virtuales](section_1_environments.md) describe
cómo declararlos como dependencia del proyecto.
