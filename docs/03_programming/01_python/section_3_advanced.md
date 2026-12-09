---
authors: Daniel Bazo Correa
description:
    Decoradores, generadores, programación funcional, programación orientada a objetos,
    dataclasses y concurrencia con asyncio en Python.
title: Avanzado
---

Los decoradores, los generadores, la programación funcional y la programación orientada
a objetos permiten escribir código más expresivo, reutilizable y estructurado, y la
concurrencia con `asyncio` permite aprovechar el tiempo de espera de un programa. Se
apoyan en las funciones y en los tipos de datos del núcleo del lenguaje, descritos en el
capítulo de [fundamentos](section_2_fundamentals.md).

## Decoradores

Un **decorador** modifica el comportamiento de una función sin alterar su código fuente.
Se utiliza, por ejemplo, para exigir autenticación en las rutas de un _framework_ web
como Flask o para registrar cuándo se invoca una función y con qué argumentos, lo que
ayuda a depurar el flujo de un programa.

Los decoradores son posibles porque las funciones son objetos de primera clase, de modo
que pueden asignarse a variables, guardarse en estructuras de datos, pasarse como
argumentos y devolverse desde otras funciones. Un decorador es, en esencia, una función
que recibe otra función y devuelve una versión modificada de ella.

!!! note "Sintaxis"

    ```python title="sintaxis_decoradores.py" linenums="1"
    @nombre_del_decorador
    def nombre_de_la_funcion():
        cuerpo_de_la_funcion
    ```

    La línea `@nombre_del_decorador` equivale a escribir
    `nombre_de_la_funcion = nombre_del_decorador(nombre_de_la_funcion)` después de la
    definición.

???+ example "Decorador básico"

    ```python title="decorador_basico.py" linenums="1"
    from collections.abc import Callable

    def nuevo_decorador(funcion_original: Callable[[], None]) -> Callable[[], None]:
        """
        Envuelve una función para mostrar mensajes antes y después de su ejecución.

        Args:
            funcion_original: Función sin argumentos que se desea decorar.

        Returns:
            La función decorada con el comportamiento añadido.
        """

        def funcion_nueva() -> None:
            """
            Ejecuta la función original añadiendo mensajes alrededor de la llamada.
            """

            print("Antes de la función original")
            funcion_original()
            print("Después de la función original")

        return funcion_nueva

    @nuevo_decorador
    def funcion_necesita_decorador() -> None:
        """
        Muestra un mensaje por pantalla.
        """

        print("Necesita un nuevo decorador")

    funcion_necesita_decorador()
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Antes de la función original
    Necesita un nuevo decorador
    Después de la función original
    ```

    El decorador `nuevo_decorador` imprime un mensaje antes de ejecutar la función
    original y otro después.

???+ example "Decorador para funciones con argumentos"

    Para decorar funciones con cualquier firma, la función interior acepta `*args` y
    `**kwargs` y los reenvía. El decorador `wraps` conserva el nombre y la documentación
    de la función original.

    ```python title="decorador_funciones_argumentos.py" linenums="1"
    from collections.abc import Callable
    from functools import wraps
    from typing import Any

    def registrar_llamada(funcion: Callable[..., Any]) -> Callable[..., Any]:
        """
        Registra los argumentos y el resultado de cada llamada a la función.

        Args:
            funcion: Función cuya ejecución se desea registrar.

        Returns:
            La función decorada con el registro añadido.
        """

        @wraps(funcion)
        def envoltura(*args: Any, **kwargs: Any) -> Any:
            """
            Reenvía los argumentos a la función original y muestra el registro.
            """

            print(f"Llamando a {funcion.__name__} con {args} y {kwargs}")
            resultado = funcion(*args, **kwargs)
            print(f"{funcion.__name__} devolvió {resultado}")
            return resultado

        return envoltura

    @registrar_llamada
    def sumar(a: int, b: int) -> int:
        """
        Suma dos números enteros.
        """

        return a + b

    sumar(2, b=3)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Llamando a sumar con (2,) y {'b': 3}
    sumar devolvió 5
    ```

### Decoradores de caché

El módulo `functools` incluye decoradores que guardan el resultado de una función para
cada combinación de argumentos, una técnica conocida como **memoización**. Si la función
se invoca de nuevo con los mismos argumentos, se devuelve el valor almacenado en lugar
de volver a calcularlo. Solo es aplicable a funciones puras, es decir, que devuelven
siempre el mismo resultado para las mismas entradas y no producen efectos secundarios, y
cuyos argumentos sean _hashables_, ya que se emplean como clave de un diccionario.

El decorador `@cache` guarda todos los resultados sin límite, por lo que resulta
adecuado cuando el número de entradas distintas es reducido y los resultados deben
persistir durante toda la ejecución. Cuando el número de entradas puede crecer sin
control, `@lru_cache(maxsize=n)` limita la caché a `n` entradas y descarta la utilizada
hace más tiempo (_Least Recently Used_, LRU). Con `maxsize=None`, `@lru_cache` equivale
a `@cache`.

???+ example "Memoización con `cache` y `lru_cache`"

    ```python title="decoradores_cache.py" linenums="1"
    from functools import cache, lru_cache

    @cache
    def fibonacci(n: int) -> int:
        """
        Calcula el n-ésimo número de Fibonacci reutilizando resultados previos.

        Args:
            n: Posición en la sucesión, a partir de 0.

        Returns:
            El número de Fibonacci correspondiente a la posición `n`.
        """

        if n < 2:
            return n

        return fibonacci(n - 1) + fibonacci(n - 2)

    @lru_cache(maxsize=2)
    def cuadrado(n: int) -> int:
        """
        Calcula el cuadrado de un entero indicando cuándo se ejecuta el cálculo.

        Args:
            n: Número entero que se desea elevar al cuadrado.

        Returns:
            El cuadrado de `n`.
        """

        print(f"Calculando {n}")
        return n * n

    print(fibonacci(40))
    print(fibonacci.cache_info())

    for valor in (1, 2, 1, 3, 2):
        cuadrado(valor)

    print(cuadrado.cache_info())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    102334155
    CacheInfo(hits=38, misses=41, maxsize=None, currsize=41)
    Calculando 1
    Calculando 2
    Calculando 3
    Calculando 2
    CacheInfo(hits=1, misses=4, maxsize=2, currsize=2)
    ```

    Sin memoización, `fibonacci(40)` realizaría cientos de millones de llamadas
    recursivas. Con ella se calcula cada posición una sola vez. En `cuadrado`, la caché
    solo admite dos entradas, de modo que al llegar el valor 3 se descarta el 2, que es
    el menos reciente, y por ello se vuelve a calcular al final. El método
    `cache_info()` muestra los aciertos, los fallos y el tamaño actual de la caché.

## Generadores

Un **iterador** es un objeto que entrega los elementos de una colección de uno en uno.
La función `iter()` convierte un objeto iterable en un iterador, y `next()` obtiene sus
elementos. Un iterador se agota tras recorrerlo, y al intentar leer más elementos lanza
`StopIteration`.

???+ example "Recorrer un iterador con `next()`"

    ```python title="recorrer_iterador_next.py" linenums="1"
    texto: str = "hola"
    texto_iterador = iter(texto)

    print(next(texto_iterador))
    print(next(texto_iterador))
    print(list(texto_iterador))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    h
    o
    ['l', 'a']
    ```

    La última línea recoge los elementos que quedaban por recorrer, tras lo cual el
    iterador queda agotado.

Un **generador** es una forma eficiente de crear iteradores. Se define con una función
que utiliza la palabra clave `yield` en lugar de `return`, de modo que produce los
valores de uno en uno y solo cuando se necesitan, sin calcularlos todos a la vez ni
almacenarlos en memoria. Esta evaluación perezosa (_lazy evaluation_) resulta
especialmente útil con volúmenes de datos que no caben en memoria y puede mejorar el
rendimiento del programa.

???+ example "Generador con `yield`"

    Una función generadora devuelve un objeto generador, que puede iterarse para obtener
    los valores producidos por `yield`.

    ```python title="generador_yield.py" linenums="1"
    from collections.abc import Generator

    def funcion_cubo_generador(n: int) -> Generator[int, None, None]:
        """
        Genera los cubos de los números comprendidos entre cero y n - 1.

        Args:
            n: Límite superior, no incluido, de la secuencia generada.

        Yields:
            El cubo de cada número de la secuencia.
        """

        for x in range(n):
            yield pow(x, 3)

    print(list(funcion_cubo_generador(10)))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    [0, 1, 8, 27, 64, 125, 216, 343, 512, 729]
    ```

## Funciones _lambda_, `map` y `filter`

Las **expresiones _lambda_** crean funciones anónimas, es decir, que no se vinculan a
ningún nombre. Su cuerpo es una única expresión, cuyo valor se devuelve de forma
implícita, y pueden tomar varios argumentos. Resultan adecuadas para operaciones
simples, y para lógica más elaborada es preferible definir una función con `def`.

La guía de estilo PEP 8 recomienda no asignar una _lambda_ a un nombre, ya que en ese
caso conviene usar `def`. Su verdadera utilidad aparece al pasarlas como argumento a
otras funciones.

La función `map()` aplica una función a cada elemento de un iterable, y `filter()`
selecciona los elementos que cumplen una condición. Ambas devuelven un iterador, como
los generadores, por lo que se envuelven en `list()` para materializar los resultados.

???+ example "Expresiones _lambda_ con `map()` y `filter()`"

    ```python title="expresiones_lambda_map_filter.py" linenums="1"
    # Una lambda puede definirse e invocarse en el mismo punto
    print((lambda num: pow(num, 2))(3))

    mis_nums: list[int] = [1, 2, 3, 4, 5]

    # map() aplica la función a cada elemento
    cuadrados: list[int] = list(map(lambda num: pow(num, 2), mis_nums))
    print(cuadrados)

    # filter() conserva los elementos que cumplen la condición
    pares: list[int] = list(filter(lambda num: num % 2 == 0, mis_nums))
    print(pares)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    9
    [1, 4, 9, 16, 25]
    [2, 4]
    ```

???+ example "Transformar una lista de cadenas con `map()`"

    ```python title="transformar_lista_cadenas_map.py" linenums="1"
    personas: list[str] = [
        "Dr. Carlos Ruiz",
        "Dra. Lucía Martín-Vega",
        "Dr. José Luis Ortega",
        "Dra. Marta Navarro",
    ]

    resultado: list[str] = list(
        map(lambda persona: f"{persona.split()[0]} {persona.split()[-1]}", personas)
    )
    print(resultado)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ['Dr. Ruiz', 'Dra. Martín-Vega', 'Dr. Ortega', 'Dra. Navarro']
    ```

!!! note "Evaluación perezosa de `map()` y `filter()`"

    Ambas funciones devuelven iteradores, lo que evita construir en memoria una
    colección completa cuando solo se necesita recorrerla una vez. Esto se aprecia al
    imprimir el resultado sin convertirlo, que muestra algo como
    `<map object at 0x...>` en lugar de los valores.

    Como consecuencia, el resultado solo puede recorrerse una vez. Si debe consultarse
    más de una vez, hay que materializarlo con `list()`.

## Programación orientada a objetos

La **programación orientada a objetos** es un paradigma que organiza el código en torno
a **objetos**, en lugar de funciones y lógica. Cada objeto combina datos (atributos) y
funciones (métodos) que actúan sobre ellos, lo que favorece la reutilización, la
modularidad y la escalabilidad del código.

### Clases y objetos

Una **clase** es una plantilla para crear objetos, que son instancias de la clase. Los
objetos poseen **atributos**, que son sus características, y métodos, que son sus
comportamientos. El método especial `__init__` es el **constructor** y se ejecuta
automáticamente al crear una instancia. El primer parámetro de cualquier método es
`self`, que hace referencia a la propia instancia.

!!! note "Sintaxis"

    ```python title="sintaxis_clases_objetos.py" linenums="1"
    class NombreDeClase:
        def __init__(self, parametro1: str, parametro2: int) -> None:
            self.parametro1 = parametro1
            self.parametro2 = parametro2

        def algun_metodo(self) -> None:
            cuerpo_del_metodo
    ```

    Una función definida dentro de una clase se denomina método.

???+ example "Crear una clase y una instancia"

    ```python title="crear_clase_instancia.py" linenums="1"
    class Coche:
        """
        Representa un coche con sus características principales.
        """

        def __init__(
            self,
            marca: str,
            modelo: str,
            mejorado: bool,
            acceso_coche: list[str],
        ) -> None:
            """
            Inicializa el coche con sus datos identificativos.

            Args:
                marca: Fabricante del vehículo.
                modelo: Modelo concreto del vehículo.
                mejorado: Indica si el vehículo incorpora mejoras.
                acceso_coche: Nombres de las personas autorizadas a conducirlo.
            """

            self.marca = marca
            self.modelo = modelo
            self.mejorado = mejorado
            self.acceso_coche = acceso_coche

        def descripcion(self) -> str:
            """
            Describe el coche y a quién autoriza a conducirlo.

            Returns:
                Un texto con la marca, el modelo y las personas autorizadas.
            """

            autorizados = ", ".join(self.acceso_coche)
            return f"{self.marca} {self.modelo}, conducido por {autorizados}"

    mi_coche = Coche("Toyota", "Corolla", True, ["Juan", "María"])
    print(f"Mi coche es un {mi_coche.marca} {mi_coche.modelo}")
    print(mi_coche.descripcion())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Mi coche es un Toyota Corolla
    Toyota Corolla, conducido por Juan, María
    ```

Cuando un método devuelve una instancia del mismo tipo que la clase, la anotación `Self`
del módulo `typing`, disponible desde Python 3.11, lo expresa con precisión. `Self`
denota el tipo real de la instancia, de modo que la anotación sigue siendo correcta en
las subclases.

???+ example "Anotación `Self` en una subclase"

    ```python title="anotacion_self_subclase.py" linenums="1"
    from typing import Self

    class Usuario:
        """
        Ejemplo de clase cuyos métodos devuelven instancias del propio tipo.
        """

        def duplicar(self) -> Self:
            """
            Crea una instancia nueva del mismo tipo que la instancia actual.

            Returns:
                Una instancia nueva del tipo concreto sobre el que se invoca el método.
            """

            # type(self) devuelve la clase real, que puede ser una subclase de Usuario
            return type(self)()

    class Administrador(Usuario):
        """
        Subclase de Usuario que hereda el método duplicar().
        """

    copia = Administrador().duplicar()
    print(type(copia).__name__)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Administrador
    ```

!!! warning "`Self` no admite devolver la clase escrita a mano"

    Escribir `return Usuario()` en un método anotado con `-> Self` es incorrecto, aunque
    el intérprete no lo impida. Un comprobador de tipos como mypy lo señala con el error
    `Incompatible return value type (got "Usuario", expected "Self")`, porque una
    subclase heredaría el método y devolvería un objeto de la clase base en lugar de uno
    de su propio tipo.

    La construcción adecuada es `type(self)()`, que instancia la clase real. Si de
    verdad se desea devolver siempre la clase base, la anotación correcta es
    `-> "Usuario"` y no `-> Self`.

### Atributos y métodos

Los atributos comunes a todas las instancias se denominan **atributos de clase**, y los
específicos de cada objeto, **atributos de instancia**.

???+ example "Atributos de clase y de instancia"

    ```python title="atributos_clase_instancia.py" linenums="1"
    class Perro:
        """
        Representa un perro con sus atributos de instancia y de clase.
        """

        # Atributo de clase, común para todas las instancias
        especie: str = "mamífero"

        def __init__(self, raza: str, nombre: str, edad: int) -> None:
            """
            Inicializa el perro con sus atributos de instancia.

            Args:
                raza: Raza del animal.
                nombre: Nombre del animal.
                edad: Edad del animal en años.
            """

            self.raza = raza
            self.nombre = nombre
            self.edad = edad

        def sonido(self) -> str:
            """
            Devuelve el sonido característico del animal.

            Returns:
                El sonido emitido por el perro.
            """

            return "Woof!"

        def informacion(self) -> None:
            """
            Muestra por pantalla los datos del animal.
            """

            print(
                f"Nombre: {self.nombre}, Raza: {self.raza}, "
                f"Edad: {self.edad}, Especie: {self.especie}"
            )

    mi_perro = Perro("Labrador", "Fido", 3)
    mi_perro.informacion()
    print(mi_perro.sonido())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Nombre: Fido, Raza: Labrador, Edad: 3, Especie: mamífero
    Woof!
    ```

    `especie` es un atributo de clase compartido por todas las instancias de `Perro`,
    mientras que `raza`, `nombre` y `edad` son únicos para cada instancia.

### Herencia y polimorfismo

La **herencia** permite crear clases a partir de otras ya existentes. La subclase hereda
los atributos y métodos de la clase padre, y puede añadir los suyos o sobrescribir los
heredados.

???+ example "Herencia y sobrescritura de métodos"

    ```python title="herencia_sobrescritura_metodos.py" linenums="1"
    class Animal:
        """
        Clase base que define el comportamiento común de los animales.
        """

        def __init__(self, nombre: str) -> None:
            """
            Inicializa el animal con su nombre.

            Args:
                nombre: Nombre del animal.
            """

            self.nombre = nombre

        def quien_soy(self) -> None:
            """
            Muestra una descripción genérica del animal.
            """

            print("Soy un animal")

        def comer(self) -> None:
            """
            Muestra un mensaje indicando que el animal está comiendo.
            """

            print("Estoy comiendo")

    class Perro(Animal):
        """
        Especialización de Animal que redefine su descripción.
        """

        def quien_soy(self) -> None:
            """
            Muestra una descripción específica del perro.
            """

            print(f"Soy un perro llamado {self.nombre}")

    mi_perro = Perro("Fido")
    mi_perro.quien_soy()
    mi_perro.comer()
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Soy un perro llamado Fido
    Estoy comiendo
    ```

    `Perro` hereda de `Animal`, por lo que puede usar el método `comer()`, y sobrescribe
    `quien_soy()` con su propia versión.

El **polimorfismo** consiste en usar el mismo nombre de método en distintas clases, cada
una con su propia implementación, de modo que un mismo código puede trabajar con objetos
de clases diferentes.

???+ example "Polimorfismo"

    ```python title="polimorfismo.py" linenums="1"
    class Animal:
        """
        Clase base que almacena el nombre de un animal.
        """

        def __init__(self, nombre: str) -> None:
            """
            Inicializa el animal con su nombre.

            Args:
                nombre: Nombre del animal.
            """

            self.nombre = nombre

    class Perro(Animal):
        """
        Representa un perro capaz de emitir su sonido característico.
        """

        def sonido(self) -> None:
            """
            Muestra el sonido emitido por el perro.
            """

            print(f"El perro {self.nombre} ladra")

    class Gato(Animal):
        """
        Representa un gato capaz de emitir su sonido característico.
        """

        def sonido(self) -> None:
            """
            Muestra el sonido emitido por el gato.
            """

            print(f"El gato {self.nombre} maulla")

    for animal in [Perro("Fido"), Gato("Miau")]:
        animal.sonido()
    ```

    ```plaintext title="Salida esperada" linenums="1"
    El perro Fido ladra
    El gato Miau maulla
    ```

    El bucle llama a `sonido()` sin conocer la clase de cada objeto, y cada uno responde
    con su propia implementación.

### Clases abstractas

Una **clase abstracta** no está pensada para instanciarse directamente, sino que sirve
como base para otras clases que implementen sus métodos. En Python se definen con el
módulo `abc` (_Abstract Base Classes_). Si una clase conserva algún método abstracto sin
implementar, el intérprete lanza un `TypeError` al intentar instanciarla.

???+ example "Clase abstracta y subclase concreta"

    ```python title="clase_abstracta_subclase_concreta.py" linenums="1"
    from abc import ABC, abstractmethod

    class Animal(ABC):
        """
        Clase abstracta que obliga a definir el sonido de cada animal.
        """

        def __init__(self, nombre: str) -> None:
            """
            Inicializa el animal con su nombre.

            Args:
                nombre: Nombre del animal.
            """

            self.nombre = nombre

        @abstractmethod
        def sonido(self) -> str:
            """
            Devuelve el sonido característico del animal.

            Returns:
                El sonido emitido por el animal.
            """

    class Perro(Animal):
        """
        Implementación concreta de Animal para un perro.
        """

        def sonido(self) -> str:
            """
            Devuelve el sonido característico del perro.

            Returns:
                El mensaje con el sonido del perro.
            """

            return f"{self.nombre} hace woof!"

    mi_perro = Perro("Fido")
    print(mi_perro.sonido())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Fido hace woof!
    ```

???+ example "Instanciar una clase abstracta"

    Instanciar directamente una clase con métodos abstractos produce un error.

    ```python title="instanciar_clase_abstracta.py" linenums="1"
    from abc import ABC, abstractmethod

    class Animal(ABC):
        """
        Clase abstracta que obliga a definir el sonido de cada animal.
        """

        @abstractmethod
        def sonido(self) -> str:
            """
            Devuelve el sonido característico del animal.
            """

    animal = Animal()
    ```

    ```plaintext title="Salida esperada" linenums="1"
    TypeError: Can't instantiate abstract class Animal without an implementation for abstract method 'sonido'
    ```

## _Dataclasses_

Las _dataclasses_ se apoyan en los decoradores y en las clases descritos en las
secciones anteriores. Una clase cuya función principal es almacenar datos obliga a
escribir código repetitivo, como el método `__init__` para asignar cada atributo,
`__repr__` para obtener una representación legible y `__eq__` para comparar instancias.
El decorador `@dataclass`, del módulo `dataclasses` y disponible desde Python 3.7,
genera automáticamente estos métodos a partir de las anotaciones de tipo de los
atributos, lo que reduce el código _boilerplate_.

???+ example "Definir una _dataclass_"

    ```python title="definir_dataclass.py" linenums="1"
    from dataclasses import dataclass

    @dataclass
    class Producto:
        """
        Representa un producto con su precio y cantidad en existencias.
        """

        nombre: str
        precio: float
        cantidad: int = 0

    p1 = Producto("Teclado", 49.99, 10)
    p2 = Producto("Teclado", 49.99, 10)

    print(p1)
    print(p1 == p2)
    print(p1.precio)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Producto(nombre='Teclado', precio=49.99, cantidad=10)
    True
    49.99
    ```

    Python genera el constructor, la representación en texto y la comparación por
    igualdad, que se realiza por el valor de los atributos. El atributo `cantidad` tiene
    un valor predeterminado de `0`, por lo que es opcional al crear una instancia.

### Parámetros del decorador

El decorador `@dataclass` acepta parámetros que modifican el comportamiento de la clase:

- `frozen=True`: Hace que las instancias sean inmutables. Cualquier intento de modificar
  un atributo después de la creación lanza un `FrozenInstanceError`. Resulta útil para
  garantizar la integridad de los datos o para usar las instancias como claves de
  diccionarios o elementos de _sets_, ya que las hace _hashables_.
- `order=True`: Genera los métodos de comparación (`__lt__`, `__le__`, `__gt__`,
  `__ge__`), lo que permite ordenar instancias. La comparación sigue el orden en que se
  declaran los atributos, de forma similar a como se comparan las tuplas.
- `slots=True` (desde Python 3.10): Sustituye el diccionario interno `__dict__` por
  _slots_, lo que reduce el consumo de memoria por instancia y mejora ligeramente la
  velocidad de acceso a los atributos. Como contrapartida, no es posible crear atributos
  que no se hayan declarado en la clase.

???+ example "Parámetros de `@dataclass`"

    ```python title="parametros_dataclass.py" linenums="1"
    from dataclasses import dataclass

    @dataclass(frozen=True, order=True, slots=True)
    class Usuario:
        """
        Representa un usuario inmutable y comparable por sus atributos.
        """

        nombre: str
        edad: int

    u1 = Usuario("alice", 30)
    u2 = Usuario("bob", 25)

    # La comparación sigue el orden de declaración de los atributos
    print(u1 < u2)

    # Intentar modificar una instancia inmutable lanza un error
    u1.nombre = "otro"
    ```

    ```plaintext title="Salida esperada" linenums="1"
    True
    dataclasses.FrozenInstanceError: cannot assign to field 'nombre'
    ```

### Inicialización con `__post_init__`

El método `__post_init__` se ejecuta automáticamente después del `__init__` generado y
permite validar o transformar los atributos una vez asignados. En una _dataclass_
inmutable no se pueden reasignar atributos con `self.nombre = ...`, de modo que se usa
`object.__setattr__` para sortear la restricción exclusivamente durante la
inicialización.

???+ example "Normalizar atributos con `__post_init__`"

    ```python title="normalizar_atributos_postinit.py" linenums="1"
    from dataclasses import dataclass

    @dataclass(frozen=True)
    class Usuario:
        """
        Representa un usuario cuyo nombre se normaliza al crear la instancia.
        """

        nombre: str

        def __post_init__(self) -> None:
            """
            Normaliza el nombre eliminando espacios y pasándolo a minúsculas.
            """

            # En una dataclass frozen se usa object.__setattr__ para modificar atributos
            object.__setattr__(self, "nombre", self.nombre.strip().lower())

    u = Usuario("  Alice  ")
    print(u.nombre)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    alice
    ```

### Valores predeterminados mutables

Un atributo con un valor predeterminado mutable, como una lista o un diccionario, no
puede asignarse directamente, porque todas las instancias compartirían la misma
referencia. Para estos casos se utiliza la función `field` con `default_factory`. El
parámetro `repr=False` excluye un atributo de la representación en texto, lo que resulta
útil para atributos internos o de gran tamaño.

???+ example "Valores predeterminados mutables con `field`"

    ```python title="valores_predeterminados_mutables_field.py" linenums="1"
    from dataclasses import dataclass, field

    @dataclass
    class Inventario:
        """
        Representa un inventario con una lista de artículos y metadatos internos.
        """

        nombre: str
        articulos: list[str] = field(default_factory=list)
        metadatos: dict[str, str] = field(default_factory=dict, repr=False)

    inv = Inventario("Almacén A")
    inv.articulos.append("Tornillo")

    # El atributo metadatos no aparece porque se ha configurado con repr=False
    print(inv)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Inventario(nombre='Almacén A', articulos=['Tornillo'])
    ```

### Herencia y clases abstractas

Las _dataclasses_ admiten herencia de forma natural. La subclase hereda los atributos de
la clase padre y puede añadir los suyos. También pueden combinarse con clases abstractas
del módulo `abc` para definir interfaces que las subclases deben implementar.

???+ example "_Dataclasses_ con herencia y clases abstractas"

    ```python title="dataclasses_herencia_clases_abstractas.py" linenums="1"
    from abc import ABC, abstractmethod
    from dataclasses import dataclass

    @dataclass
    class Vehiculo(ABC):
        """
        Clase base abstracta para los vehículos del catálogo.
        """

        marca: str
        modelo: str

        @abstractmethod
        def tipo(self) -> str:
            """
            Devuelve la categoría comercial del vehículo.

            Returns:
                El nombre de la categoría a la que pertenece el vehículo.
            """

    @dataclass
    class Coche(Vehiculo):
        """
        Vehículo de tipo turismo con un número configurable de puertas.
        """

        num_puertas: int = 4

        def tipo(self) -> str:
            """
            Devuelve la categoría comercial del coche.

            Returns:
                La cadena que identifica al vehículo como turismo.
            """

            return "Turismo"

    c = Coche("Toyota", "Corolla")
    print(c)
    print(c.tipo())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Coche(marca='Toyota', modelo='Corolla', num_puertas=4)
    Turismo
    ```

### Atributos de solo lectura

El parámetro `frozen=True` protege la instancia completa, pero en muchos diseños solo
interesa proteger atributos concretos, como un identificador asignado en la creación,
mientras el resto del estado evoluciona. Python ofrece tres mecanismos para expresar esa
intención, cada uno con un alcance distinto:

- La anotación `Final` del módulo `typing`, descrita en las
  [constantes](section_2_fundamentals.md#constantes), declara que un atributo no debe
  reasignarse tras su primera asignación. La comprobación es estática, a cargo de los
  verificadores de tipos, ya que en tiempo de ejecución no existe ninguna restricción
  efectiva.
- Una propiedad definida con `@property` y sin un método asociado a `@nombre.setter`
  impide la reasignación en tiempo de ejecución, a costa de un atributo interno
  adicional y del método que lo expone.
- El parámetro `frozen=True` congela todos los atributos de la _dataclass_ a la vez.

???+ example "Atributo de solo lectura con `Final` y `@property`"

    ```python title="atributo_solo_lectura_final.py" linenums="1"
    from typing import Final

    class Sensor:
        """
        Representa un sensor cuyo identificador no cambia tras la creación.
        """

        def __init__(self, identificador: str, lectura: float) -> None:
            """
            Inicializa el sensor con su identificador y su primera lectura.

            Args:
                identificador: Código que identifica al sensor de forma única.
                lectura: Valor medido en el momento de la creación.
            """

            # Final impide reasignar el atributo, pero solo lo comprueba el analizador
            self.identificador: Final[str] = identificador
            self._lectura: float = lectura

        @property
        def lectura(self) -> float:
            """
            Expone la última lectura registrada.

            Returns:
                El valor de la última lectura registrada por el sensor.
            """

            return self._lectura

    s = Sensor("s-01", 21.5)
    print(s.lectura)

    # La propiedad no tiene setter, de modo que no puede reasignarse
    s.lectura = 22.0
    ```

    ```plaintext title="Salida esperada" linenums="1"
    21.5
    AttributeError: property 'lectura' of 'Sensor' object has no setter
    ```

Ninguno de los tres mecanismos permite declarar un atributo que la propia clase pueda
modificar y que el código externo solo pueda consultar sin recurrir a una propiedad. La
[PEP 767](https://peps.python.org/pep-0767/) propone cubrir ese hueco ampliando la
anotación `ReadOnly`, que desde Python 3.13 existe en `typing` para los campos de
`TypedDict`, a los atributos de cualquier clase y a los declarados en un protocolo,
donde sirve para exigir que la implementación exponga el atributo sin autorizar su
modificación. Continúa en discusión y, como `Final`, solo la comprobarían los
verificadores de tipos.

## Concurrencia con `asyncio`

La **concurrencia** consiste en avanzar en varias tareas durante el mismo periodo,
intercalando su ejecución, sin que haya que ejecutarlas en el mismo instante, que es lo
que distingue al **paralelismo**. Resulta útil en las tareas limitadas por la espera,
como las peticiones de red, las lecturas de disco o las llamadas a un servicio externo,
en las que el programa pasa la mayor parte del tiempo bloqueado esperando una respuesta.

El módulo `asyncio` de la biblioteca estándar implementa una concurrencia
**cooperativa** en un solo hilo. Un **bucle de eventos** (_event loop_) mantiene las
tareas pendientes y ejecuta una cada vez. Una tarea cede el control al bucle de forma
voluntaria cuando espera algo con `await`, y mientras tanto el bucle avanza otra. Por
eso `asyncio` no acelera el cálculo intensivo. Lo que evita es desperdiciar el tiempo de
espera.

!!! warning "Advertencia"

    Una corrutina que no cede el control, ya sea por un cálculo largo o por una llamada
    bloqueante como `time.sleep()`, detiene a todas las demás. Las funciones bloqueantes
    se ejecutan en un hilo aparte con `asyncio.to_thread()`, y el cálculo intensivo se
    reparte entre procesos.

### Corrutinas

Una función definida con `async def` es una **función corrutina**. Al llamarla no se
ejecuta su cuerpo. Devuelve un objeto **corrutina** que representa el trabajo pendiente.
La palabra clave `await` suspende la corrutina actual hasta que lo esperado termina, y
solo puede usarse dentro de una `async def`. La función `asyncio.run()` crea el bucle de
eventos, ejecuta la corrutina que se le pasa y lo cierra al terminar.

!!! note "Sintaxis"

    ```python title="sintaxis_corrutinas.py" linenums="1"
    async def nombre_corrutina(parametro: tipo) -> tipo_retorno:
        resultado = await otra_corrutina()
        return resultado

    asyncio.run(nombre_corrutina(argumento))
    ```

???+ example "Crear y ejecutar una corrutina"

    Llamar a la función solo crea el objeto corrutina. Su cuerpo se ejecuta cuando
    `asyncio.run()` la entrega al bucle de eventos.

    ```python title="corrutina_basica.py" linenums="1"
    import asyncio

    async def saludar(nombre: str) -> str:
        """
        Espera un instante y devuelve un saludo.

        Args:
            nombre: Nombre de la persona a la que se saluda.

        Returns:
            El saludo con el nombre indicado.
        """

        await asyncio.sleep(0.1)

        return f"Hola, {nombre}"

    corrutina = saludar("Ana")
    print(type(corrutina))
    print(asyncio.run(corrutina))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    <class 'coroutine'>
    Hola, Ana
    ```

### Tareas

Esperar una corrutina con `await` la ejecuta hasta el final antes de continuar, de modo
que varias esperas seguidas se suman. Una **tarea** (_task_) envuelve una corrutina y la
programa en el bucle de eventos sin esperar a que termine, con `asyncio.create_task()`.
Así varias esperas transcurren a la vez, y el tiempo total se aproxima al de la más
larga.

???+ example "Esperas secuenciales y concurrentes"

    Ambas funciones esperan las mismas dos descargas simuladas. La primera las encadena
    y la segunda las programa como tareas antes de esperarlas.

    ```python title="esperas_secuenciales_concurrentes.py" linenums="1"
    import asyncio
    import time

    async def descargar(nombre: str, segundos: float) -> str:
        """
        Simula una descarga que tarda un tiempo determinado.

        Args:
            nombre: Nombre del recurso descargado.
            segundos: Duración simulada de la descarga.

        Returns:
            El nombre del recurso una vez descargado.
        """

        await asyncio.sleep(segundos)

        return nombre

    async def secuencial() -> None:
        """Espera a cada descarga antes de lanzar la siguiente."""

        await descargar("a", 0.3)
        await descargar("b", 0.2)

    async def concurrente() -> None:
        """Programa ambas descargas a la vez y espera a las dos."""

        tarea_a = asyncio.create_task(descargar("a", 0.3))
        tarea_b = asyncio.create_task(descargar("b", 0.2))

        await tarea_a
        await tarea_b

    async def main() -> None:
        """Compara el tiempo total de las dos formas de esperar."""

        for funcion in (secuencial, concurrente):
            inicio = time.perf_counter()
            await funcion()
            print(f"{funcion.__name__}: {time.perf_counter() - inicio:.1f} s")

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    secuencial: 0.5 s
    concurrente: 0.3 s
    ```

Cuando hay que lanzar un grupo de tareas y recoger sus resultados, la herramienta más
segura es `asyncio.TaskGroup`. Aplica la **concurrencia estructurada**, según la cual
ninguna tarea sobrevive al bloque que la creó. Al salir del bloque `async with` todas
las tareas han terminado, y los resultados se leen con el método `result()` de cada una.

???+ example "Agrupar tareas con `TaskGroup`"

    Las tres corrutinas empiezan a la vez y terminan en un orden distinto al de su
    creación, pero los resultados se leen en el orden de la lista de tareas.

    ```python title="agrupar_tareas_taskgroup.py" linenums="1"
    import asyncio

    async def obtener_dato(numero: int, segundos: float) -> str:
        """
        Simula la obtención de un dato que tarda un tiempo variable.

        Args:
            numero: Número del dato solicitado.
            segundos: Duración simulada de la espera.

        Returns:
            Texto con el dato obtenido.
        """

        print(f"Empieza el dato {numero}")
        await asyncio.sleep(segundos)
        print(f"Termina el dato {numero}")

        return f"dato {numero}"

    async def main() -> None:
        """Lanza tres corrutinas con distinta duración y recoge sus resultados."""

        esperas: list[float] = [0.2, 0.1, 0.3]

        async with asyncio.TaskGroup() as grupo:
            tareas = [
                grupo.create_task(obtener_dato(numero, espera))
                for numero, espera in enumerate(esperas)
            ]

        print([tarea.result() for tarea in tareas])

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Empieza el dato 0
    Empieza el dato 1
    Empieza el dato 2
    Termina el dato 1
    Termina el dato 0
    Termina el dato 2
    ['dato 0', 'dato 1', 'dato 2']
    ```

Si una tarea del grupo falla, `TaskGroup` cancela las demás y, al salir del bloque,
lanza un `ExceptionGroup` con todas las excepciones. Este tipo especial se captura con
`except*`, que trata cada clase de error por separado.

La función `asyncio.gather()` es una alternativa más sencilla. Recibe varias corrutinas,
las ejecuta a la vez y devuelve sus resultados en el orden en que se pasaron. Si una
falla, la excepción llega a quien espera, pero las demás siguen ejecutándose. Con
`return_exceptions=True` las excepciones se devuelven como si fueran resultados.

???+ example "Cancelación de las tareas hermanas"

    La tarea `b` falla a los 0.2 segundos y el grupo cancela a la tarea `a`, que aún
    esperaba. El `finally` de ambas se ejecuta igualmente.

    ```python title="fallo_en_taskgroup.py" linenums="1"
    import asyncio

    async def tarea(nombre: str, falla: bool) -> str:
        """
        Espera y, si se indica, termina con un error.

        Args:
            nombre: Nombre de la tarea.
            falla: Indica si la tarea debe lanzar una excepción.

        Returns:
            El nombre de la tarea si termina sin errores.
        """

        try:
            await asyncio.sleep(0.2 if falla else 1)

            if falla:
                raise ValueError(f"fallo en {nombre}")

            return nombre
        finally:
            print(f"{nombre} termina")

    async def main() -> None:
        """Lanza una tarea correcta y otra que falla dentro del mismo grupo."""

        try:
            async with asyncio.TaskGroup() as grupo:
                grupo.create_task(tarea("a", falla=False))
                grupo.create_task(tarea("b", falla=True))
        except* ValueError as errores:
            print(errores.exceptions)

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    b termina
    a termina
    (ValueError('fallo en b'),)
    ```

### Sincronización

Aunque solo una corrutina se ejecuta cada vez, pueden darse condiciones de carrera
porque el bucle cambia de tarea en cada `await`. Si una corrutina lee un dato, espera y
lo escribe después, otra puede modificarlo entre medias y su cambio se pierde. Las
primitivas de `asyncio` evitan estas situaciones, y todas se usan con `async with`.

Un **cerrojo** (`asyncio.Lock`) garantiza que solo una corrutina a la vez ejecute una
sección crítica, la parte del código que accede a un recurso compartido.

???+ example "Proteger un recurso compartido con un cerrojo"

    Cinco corrutinas incrementan un contador leyéndolo y escribiéndolo tras una espera.
    Sin cerrojo, todas leen el valor inicial y el resultado es 1. Con cerrojo, cada una
    lee el valor que dejó la anterior.

    ```python title="cerrojo_recurso_compartido.py" linenums="1"
    import asyncio
    from contextlib import nullcontext

    async def incrementar(contador: list[int], cerrojo: asyncio.Lock | None) -> None:
        """
        Incrementa el contador leyéndolo, cediendo el control y escribiéndolo.

        Args:
            contador: Lista de un elemento que hace de contador compartido.
            cerrojo: Cerrojo que protege la operación, o None si no se protege.
        """

        async with cerrojo or nullcontext():
            actual = contador[0]
            await asyncio.sleep(0.05)
            contador[0] = actual + 1

    async def main() -> None:
        """Lanza cinco incrementos sin cerrojo y con cerrojo."""

        for cerrojo in (None, asyncio.Lock()):
            contador = [0]
            await asyncio.gather(*(incrementar(contador, cerrojo) for _ in range(5)))
            print(f"{'Con' if cerrojo else 'Sin'} cerrojo: {contador[0]}")

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Sin cerrojo: 1
    Con cerrojo: 5
    ```

Un **semáforo** (`asyncio.Semaphore`) generaliza el cerrojo permitiendo que entren a la
vez hasta un número fijo de corrutinas. Se utiliza para limitar la carga sobre un
recurso, como el número de peticiones simultáneas a un servicio.

???+ example "Limitar el acceso simultáneo con un semáforo"

    Cinco corrutinas compiten por dos plazas, de modo que como máximo dos están dentro
    al mismo tiempo.

    ```python title="semaforo_limite_concurrencia.py" linenums="1"
    import asyncio

    async def usar_recurso(semaforo: asyncio.Semaphore, numero: int) -> None:
        """
        Usa un recurso limitado durante un instante.

        Args:
            semaforo: Semáforo que limita cuántas corrutinas acceden a la vez.
            numero: Identificador de la corrutina.
        """

        async with semaforo:
            print(f"Entra {numero}")
            await asyncio.sleep(0.1)
            print(f"Sale {numero}")

    async def main() -> None:
        """Lanza cinco corrutinas que comparten dos plazas."""

        semaforo = asyncio.Semaphore(2)
        await asyncio.gather(*(usar_recurso(semaforo, n) for n in range(5)))

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Entra 0
    Entra 1
    Sale 0
    Sale 1
    Entra 2
    Entra 3
    Sale 2
    Sale 3
    Entra 4
    Sale 4
    ```

Un **evento** (`asyncio.Event`) permite que unas corrutinas esperen una señal que otra
emite. Las que llaman a `wait()` se suspenden hasta que alguien ejecuta `set()`.

???+ example "Esperar una señal con un evento"

    ```python title="evento_senal.py" linenums="1"
    import asyncio

    async def esperar(evento: asyncio.Event) -> None:
        """
        Espera a que se active el evento.

        Args:
            evento: Evento que señala que los datos están listos.
        """

        print("Esperando los datos")
        await evento.wait()
        print("Datos recibidos")

    async def preparar(evento: asyncio.Event) -> None:
        """
        Prepara los datos y activa el evento.

        Args:
            evento: Evento que se activa al terminar.
        """

        await asyncio.sleep(0.1)
        print("Datos preparados")
        evento.set()

    async def main() -> None:
        """Ejecuta a la vez la espera y la preparación."""

        evento = asyncio.Event()
        await asyncio.gather(esperar(evento), preparar(evento))

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Esperando los datos
    Datos preparados
    Datos recibidos
    ```

### Colas y patrón productor-consumidor

En el patrón **productor-consumidor**, unas corrutinas generan elementos y otras los
procesan, comunicadas por una cola. Desacopla el ritmo de ambas partes. La clase
`asyncio.Queue` es la cola adecuada, porque sus operaciones `put()` y `get()` son
corrutinas. La primera espera cuando la cola alcanza su capacidad máxima y la segunda
cuando está vacía, así que la cola regula la velocidad del productor sin código extra.

Para saber cuándo se ha procesado todo, cada consumidor avisa con `task_done()` al
terminar un elemento, y `join()` espera a que se haya avisado por cada elemento
introducido. Como los consumidores se ejecutan en un bucle infinito, no terminan solos y
se cancelan al final.

???+ example "Productor y consumidores con una cola acotada"

    La cola admite un único elemento a la vez, de modo que el productor debe esperar a
    que un consumidor libere el hueco. Dos consumidores se reparten las alertas.

    ```python title="productor_consumidor_cola.py" linenums="1"
    import asyncio
    from dataclasses import dataclass

    @dataclass(frozen=True)
    class Alerta:
        """Alerta sobre el estado de un dispositivo."""

        dispositivo: str
        estado: str

    async def productor(cola: asyncio.Queue[Alerta]) -> None:
        """
        Introduce alertas en la cola.

        Args:
            cola: Cola de capacidad limitada compartida con los consumidores.
        """

        alertas = [
            Alerta("router-01", "caído"),
            Alerta("router-02", "degradado"),
            Alerta("router-03", "activo"),
            Alerta("router-04", "caído"),
        ]

        for alerta in alertas:
            # put() espera si la cola está llena
            await cola.put(alerta)
            print(f"Producida: {alerta.dispositivo}")

    async def consumidor(nombre: str, cola: asyncio.Queue[Alerta]) -> None:
        """
        Procesa alertas de la cola sin terminar nunca por sí mismo.

        Args:
            nombre: Nombre del consumidor.
            cola: Cola de la que se extraen las alertas.
        """

        while True:
            alerta = await cola.get()

            try:
                await asyncio.sleep(0.1)
                print(f"{nombre} procesa: {alerta.dispositivo}")
            finally:
                # Aunque el procesado falle, la cola debe saber que el elemento terminó
                cola.task_done()

    async def main() -> None:
        """Conecta un productor con dos consumidores a través de una cola."""

        cola: asyncio.Queue[Alerta] = asyncio.Queue(maxsize=1)

        consumidores = [
            asyncio.create_task(consumidor(f"consumidor_{n}", cola)) for n in (1, 2)
        ]

        await productor(cola)

        # join() espera a que cada elemento introducido se haya marcado como terminado
        await cola.join()

        for tarea in consumidores:
            tarea.cancel()

        await asyncio.gather(*consumidores, return_exceptions=True)

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Producida: router-01
    Producida: router-02
    Producida: router-03
    consumidor_1 procesa: router-01
    consumidor_2 procesa: router-02
    Producida: router-04
    consumidor_1 procesa: router-03
    consumidor_2 procesa: router-04
    ```

    El productor termina de introducir las alertas antes de que se hayan procesado
    todas, por lo que hacen falta dos esperas. Una espera al productor y `join()` espera
    a los consumidores.

### Cancelación y límites de tiempo

Una tarea en curso se cancela con su método `cancel()`, que lanza `CancelledError`
dentro de la corrutina, en el punto donde está suspendida. Un bloque `finally` permite
liberar recursos en ese momento. Tras cancelar, conviene esperar a la tarea, por ejemplo
con `gather(..., return_exceptions=True)`, para que termine de cerrarse y su excepción
no quede sin recoger.

Para limitar cuánto puede tardar una operación, el gestor `asyncio.timeout()` cancela lo
que contiene al agotarse el plazo y lanza `TimeoutError`.

???+ example "Indicador de progreso y límite de tiempo"

    Un indicador muestra un punto cada 0.1 segundos mientras se espera una respuesta
    lenta y se cancela cuando esta llega. Después, la misma operación se interrumpe
    pasados 0.1 segundos.

    ```python title="cancelacion_y_timeout.py" linenums="1"
    import asyncio

    async def indicar_progreso() -> None:
        """Muestra un punto cada 0.1 segundos hasta que se cancela."""

        try:
            while True:
                print(".", end="", flush=True)
                await asyncio.sleep(0.1)
        finally:
            # Se ejecuta también cuando la tarea se cancela
            print(" fin del indicador")

    async def operacion_lenta() -> str:
        """
        Simula una operación que tarda en responder.

        Returns:
            El resultado de la operación.
        """

        await asyncio.sleep(0.25)

        return "respuesta"

    async def main() -> None:
        """Muestra un indicador mientras se espera una respuesta lenta."""

        indicador = asyncio.create_task(indicar_progreso())

        try:
            print(await operacion_lenta())
        finally:
            indicador.cancel()

        # Tras cancelar hay que esperar a que la tarea termine de cerrarse
        await asyncio.gather(indicador, return_exceptions=True)

        try:
            async with asyncio.timeout(0.1):
                await operacion_lenta()
        except TimeoutError:
            print("Tiempo de espera agotado")

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    ...respuesta
     fin del indicador
    Tiempo de espera agotado
    ```

### Patrón publicador-suscriptor

El patrón **publicador-suscriptor** (_publish-subscribe_) desacopla a quien emite un
evento de quienes reaccionan a él. Los **suscriptores** se registran para un tipo de
evento, y el **publicador** se limita a anunciarlo, sin conocer cuántos manejadores hay
ni qué hacen. Añadir un comportamiento nuevo, como guardar un registro o enviar una
notificación, no exige modificar el código que genera el evento.

Con `asyncio`, cada manejador es una corrutina y el publicador la lanza como una tarea,
de modo que todos reaccionan a la vez. El método que publica devuelve las tareas creadas
para que quien lo desee las espere. Es importante conservarlas mientras se ejecutan,
porque el bucle de eventos solo guarda una referencia débil a cada tarea y una tarea sin
referencias puede desaparecer antes de terminar.

???+ example "Publicador-suscriptor con manejadores asíncronos"

    Dos manejadores se suscriben al mismo evento. Se ejecutan a la vez, y el más rápido
    termina antes aunque se registrara en segundo lugar.

    ```python title="publicador_suscriptor.py" linenums="1"
    import asyncio
    from collections import defaultdict
    from collections.abc import Awaitable, Callable
    from typing import Any

    Manejador = Callable[[dict[str, Any]], Awaitable[None]]

    class Publicador:
        """Distribuye los eventos publicados a los manejadores suscritos."""

        def __init__(self) -> None:
            """Inicializa el registro de suscriptores, vacío."""

            self._suscriptores: dict[str, list[Manejador]] = defaultdict(list)

        def suscribir(self, evento: str, manejador: Manejador) -> None:
            """
            Registra un manejador para un tipo de evento.

            Args:
                evento: Nombre del evento al que se suscribe el manejador.
                manejador: Corrutina que recibe los datos del evento.
            """

            self._suscriptores[evento].append(manejador)

        def publicar(
            self, evento: str, datos: dict[str, Any]
        ) -> list[asyncio.Task[None]]:
            """
            Lanza cada manejador suscrito como una tarea independiente.

            Args:
                evento: Nombre del evento publicado.
                datos: Información que se entrega a los manejadores.

            Returns:
                Las tareas creadas, para que quien publica pueda esperarlas.
            """

            return [
                asyncio.create_task(manejador(datos))
                for manejador in self._suscriptores[evento]
            ]

    async def guardar_registro(datos: dict[str, Any]) -> None:
        """Simula guardar el evento en un registro, lo que tarda más."""

        await asyncio.sleep(0.2)
        print(f"Registro guardado: {datos}")

    async def enviar_notificacion(datos: dict[str, Any]) -> None:
        """Simula enviar una notificación, lo que tarda menos."""

        await asyncio.sleep(0.1)
        print(f"Notificación enviada: {datos}")

    async def main() -> None:
        """Publica un evento de configuración que atienden dos manejadores."""

        publicador = Publicador()
        publicador.suscribir("configuracion_cambiada", guardar_registro)
        publicador.suscribir("configuracion_cambiada", enviar_notificacion)

        tareas = publicador.publicar(
            "configuracion_cambiada",
            {"dispositivo": "router-01", "estado": "actualizado"},
        )
        await asyncio.gather(*tareas)

    asyncio.run(main())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Notificación enviada: {'dispositivo': 'router-01', 'estado': 'actualizado'}
    Registro guardado: {'dispositivo': 'router-01', 'estado': 'actualizado'}
    ```

Con estos conceptos cubiertos, el capítulo de
[biblioteca estándar](section_4_standard_library.md) recorre los módulos más frecuentes,
el manejo de errores y excepciones, el trabajo con archivos y las expresiones regulares.
