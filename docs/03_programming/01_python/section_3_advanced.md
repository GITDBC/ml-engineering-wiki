---
authors: Daniel Bazo Correa
description: Decoradores, generadores y reglas de alcance de las variables en Python.
title: Avanzado
---

Sobre el núcleo del lenguaje, Python incorpora mecanismos avanzados, como los
decoradores y los generadores, que permiten escribir código más expresivo y eficiente.
Presupone los conceptos del capítulo de [fundamentos](section_2_fundamentals.md), en
particular las funciones.

## Decoradores

Los **decoradores** en Python permiten modificar el comportamiento de una función sin
alterar su código fuente. Esto resulta útil cuando se desea añadir funcionalidades a una
función existente sin modificar su definición.

Los decoradores tienen múltiples aplicaciones. Por ejemplo, se utilizan en el desarrollo
web con _frameworks_ como Flask para añadir comportamientos a las funciones de ruta,
como requerir autenticación para acceder a ciertas páginas. También se emplean para
crear _loggers_ que registran cuándo se invocan determinadas funciones y con qué
argumentos, lo cual resulta útil para depurar y entender el flujo de ejecución de un
programa.

En Python, las funciones son objetos de primera clase. Esto significa que pueden ser
asignadas a variables, almacenadas en estructuras de datos, pasadas como argumentos a
otras funciones e incluso retornadas como valores de otras funciones.

???+ example "Decorador básico"

    ```python linenums="1"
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

    En este ejemplo, `nuevo_decorador` imprime un mensaje antes de ejecutar la función
    original y otro después. La sintaxis `@nuevo_decorador` antes de la definición de
    `funcion_necesita_decorador` es lo que aplica el decorador a la función.

## Generadores

Los **generadores** en Python son una forma eficiente de crear iteradores. A diferencia
de las funciones normales, los generadores utilizan la palabra clave `yield` en lugar de
`return`. Esto permite que produzcan valores de uno en uno, y solo cuando se necesitan,
en lugar de calcular todos los valores a la vez y almacenarlos en memoria. Son
especialmente útiles cuando se trabaja con grandes cantidades de datos que no caben en
memoria, ya que producen los elementos de forma perezosa (_lazy evaluation_), lo que
puede mejorar significativamente el rendimiento del programa.

???+ example "Generador con `yield`"

    Una función generadora devuelve un objeto generador que puede ser iterado para
    obtener los valores generados por `yield`:

    ```python linenums="1"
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

    # Imprime: [0, 1, 8, 27, 64, 125, 216, 343, 512, 729]
    print(list(funcion_cubo_generador(10)))
    ```

La función `iter()` convierte un objeto iterable en un iterador, lo que permite utilizar
la función `next()` para acceder a sus elementos uno a uno:

```python linenums="1"
texto: str = "hola"
texto_iterador = iter(texto)

# Imprime: h
print(next(texto_iterador))
```

## Alcance de las variables

En Python, es fundamental comprender cómo se gestionan las variables en función de su
ubicación en el código. Cada nombre de variable pertenece a un ámbito o _scope_, que
determina desde qué partes del programa resulta visible:

```python linenums="1"
x: int = 25

def devolver_valor() -> int:
    """
    Devuelve un valor local que no altera la variable global del mismo nombre.

    Returns:
        El valor asignado dentro del ámbito local de la función.
    """

    x: int = 50
    return x

# Imprime: 25
print(x)

# Imprime: 50
print(devolver_valor())
```

La asignación de `x` dentro de la función `devolver_valor()` crea una variable local
independiente y no altera el valor global de `x`. Esto se debe a la regla de alcance de
Python, que sigue el orden **LEGB**:

- **L (_Local_)**: Nombres asignados dentro de una función (`def` o `lambda`) y que no
  se declaran globales en esa función.
- **E (_Enclosing function locals_)**: Nombres del ámbito local de las funciones
  envolventes (`def` o `lambda`), de la más interior a la más exterior.
- **G (_Global_)**: Nombres asignados en el nivel superior de un archivo de módulo, o
  declarados globales en un `def` dentro del archivo.
- **B (_Built-in_)**: Nombres integrados que Python predefine en el módulo `builtins`,
  como `open`, `range` o `SyntaxError`.

Este es el orden en el que Python busca las variables:

```python linenums="1"
# Variable global
nombre: str = "Esto es un string global"

def prueba() -> None:
    """
    Define una variable de encierro y llama a una función anidada.
    """

    # Variable del ámbito envolvente
    nombre: str = "Daniel"

    def hola() -> None:
        """
        Muestra el nombre visible en el ámbito más cercano.
        """

        # Variable local
        nombre: str = "Carlitos"
        print(f"Hola {nombre}")

    hola()

prueba()
```

En este ejemplo, la función `hola()` muestra primero la variable local `"Carlitos"`. Si
se comenta la asignación local, toma la variable del ámbito envolvente, `"Daniel"`. Y si
también se comenta esa asignación, toma la variable global `"Esto es un string global"`.

Cuando dentro de una función se asigna un valor a un nombre que también existe en el
ámbito global, la asignación afecta únicamente a la variable local. Para modificar la
variable global desde dentro de una función, se puede usar la palabra clave `global`:

```python linenums="1"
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

Sin embargo, se recomienda evitar el uso de `global` a menos que sea absolutamente
necesario. Es más seguro devolver un objeto y luego asignarlo a la variable, evitando
así sobrescribir la variable global dentro de una función de forma inadvertida.

Con estos mecanismos, el capítulo de [POO](section_4_oop.md) describe cómo Python
organiza el código en torno a clases y objetos.
