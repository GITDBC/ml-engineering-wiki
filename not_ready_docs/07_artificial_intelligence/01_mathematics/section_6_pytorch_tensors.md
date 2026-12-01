---
authors: Daniel Bazo Correa
description:
    Tensores de PyTorch como estructura de datos del aprendizaje profundo, con su
    creación, tipos y dispositivos, operaciones y _broadcasting_, vistas y copias, y
    reproducibilidad.
title: Tensores en PyTorch
---

!!! warning "Contenido sin revisar"

    El contenido de esta página no ha sido revisado ni corregido, por lo que puede
    estar incompleto, contener errores o presentar información desactualizada. Además,
    es posible que esté desordenado, carezca de una estructura clara o incluya notas
    copiadas directamente.

El tensor es la estructura de datos sobre la que PyTorch implementa los modelos de
aprendizaje profundo: un arreglo multidimensional de elementos de un mismo tipo, que
puede residir tanto en la CPU como en una GPU.

## Qué es un tensor

Un **tensor** es un arreglo multidimensional de elementos de un mismo tipo. Un escalar
es un tensor de cero dimensiones, un vector tiene una, una matriz tiene dos y un lote de
imágenes suele tener cuatro, con la forma $B \times C \times H \times W$, donde $B$ es
el tamaño del lote, $C$ el número de canales y $H \times W$ las dimensiones espaciales.
Todo tensor se describe con tres atributos. La forma (`shape`) indica el tamaño de cada
dimensión, el tipo (`dtype`) fija la representación numérica de los elementos y el
dispositivo (`device`) indica si residen en la CPU o en una GPU.

Un tensor se parece a un arreglo de NumPy, pero añade dos capacidades. Puede ejecutarse
en GPU y puede registrar las operaciones que lo producen para calcular gradientes con la
diferenciación automática, como se describe en
[redes neuronales](../03_deep_learning/section_3_neural_networks.md). Las matemáticas
que sustentan estas operaciones se presentan en los capítulos anteriores.

## Creación, tipos y dispositivos

Los tensores se crean a partir de datos de Python con `torch.tensor`, que copia los
datos, o con constructores como `zeros`, `ones`, `arange`, `linspace`, `rand` y `randn`.
Los constructores `zeros_like` y `ones_like` generan un tensor con la forma y el tipo de
otro. El tipo por defecto de los decimales es `float32`, que es el habitual al entrenar,
y el de los enteros es `int64`. Esto difiere de NumPy, cuyo tipo por defecto es
`float64`, y es una fuente frecuente de errores al combinar ambas bibliotecas.

| Tipo                   | Uso habitual                                               |
| ---------------------- | ---------------------------------------------------------- |
| `float32`              | Parámetros y activaciones durante el entrenamiento.        |
| `float16` y `bfloat16` | Precisión mixta, con menos memoria y más velocidad en GPU. |
| `int64`                | Índices y etiquetas de clase.                              |
| `bool`                 | Máscaras para seleccionar o descartar elementos.           |

El formato de los números de punto flotante y la precisión mixta se explican en
[cálculo numérico](section_5_numerical_computing.md). Con `.to(torch.float32)` se
convierte el tipo, y con `.to(dispositivo)` se mueve el tensor entre CPU y GPU. Una
operación entre tensores exige que estén en el mismo dispositivo, y si no, PyTorch lanza
un error. Por eso es habitual elegir el dispositivo una vez, con
`torch.device("cuda" if torch.cuda.is_available() else "cpu")`, y mover a él el modelo y
los datos.

???+ example "Creación, tipos y memoria compartida con NumPy"

    El ejemplo muestra los tipos por defecto y la diferencia entre `from_numpy`, que
    comparte memoria con el arreglo, y `torch.tensor`, que la copia.

    ```python title="creacion_tipos_memoria_compartida.py" linenums="1"
    import numpy as np
    import torch

    # Los enteros de Python producen int64 y los decimales, float32
    enteros = torch.tensor([1, 2, 3])
    decimales = torch.tensor([1.0, 2.0, 3.0])
    print(enteros.dtype, decimales.dtype)

    matriz = torch.arange(6, dtype=torch.float32).reshape(2, 3)
    print(matriz.shape, matriz.dtype, matriz.device)

    # from_numpy comparte la memoria con el arreglo original
    arreglo = np.zeros(3)
    compartido = torch.from_numpy(arreglo)
    compartido += 1
    print("Arreglo tras modificar el tensor:", arreglo)

    # torch.tensor copia los datos y deja de compartir memoria
    copia = torch.tensor(arreglo)
    copia += 1
    print("Arreglo tras modificar la copia:", arreglo)

    # Mezclar tipos produce una promoción al tipo más general
    print((enteros + decimales).dtype)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    torch.int64 torch.float32
    torch.Size([2, 3]) torch.float32 cpu
    Arreglo tras modificar el tensor: [1. 1. 1.]
    Arreglo tras modificar la copia: [1. 1. 1.]
    torch.float32
    ```

    Modificar el tensor creado con `from_numpy` cambia el arreglo original, mientras que
    la copia no lo afecta. Al sumar un entero y un decimal, el resultado se promueve al
    tipo más general.

## Operaciones y _broadcasting_

Las operaciones aritméticas actúan elemento a elemento, el operador `@` realiza el
producto matricial y las reducciones como `sum`, `mean` o `max` colapsan una dimensión
indicada con `dim`. Con `keepdim=True` la dimensión reducida se conserva con tamaño uno,
lo que resulta útil para operar después con el tensor original.

El **_broadcasting_** permite combinar tensores de formas distintas sin copiar datos.
Las formas se alinean por la derecha y, para cada par de dimensiones, deben ser iguales
o una de ellas debe valer uno, en cuyo caso se repite virtualmente a lo largo de la
otra. Así, un tensor de forma $(2, 3)$ se combina con otro de forma $(3,)$ o $(2, 1)$,
pero no con uno de forma $(2,)$. Un error habitual es olvidar `keepdim=True` al restar
la media de cada fila, porque una media de forma $(2,)$ no es compatible con una matriz
$(2, 3)$.

Las operaciones cuyo nombre termina en guion bajo, como `add_`, modifican el tensor en
su sitio. Ahorran memoria, pero pueden impedir el cálculo de gradientes si sobrescriben
un valor que la retropropagación necesita.

???+ example "Reducciones y _broadcasting_"

    El ejemplo calcula medias por columna y por fila de una matriz de notas, centra sus
    valores y aplica un producto matricial.

    ```python title="reducciones_broadcasting.py" linenums="1"
    import torch

    torch.manual_seed(0)
    notas = torch.tensor([[7.0, 5.0, 9.0], [6.0, 8.0, 4.0]])

    # Reducción por dimensiones: dim=0 recorre las filas y dim=1, las columnas
    print("Media por columna:", notas.mean(dim=0))
    print("Media por fila:", notas.mean(dim=1, keepdim=True).squeeze().tolist())

    # Broadcasting: (2, 3) - (3,) alinea las formas por la derecha
    centradas = notas - notas.mean(dim=0)
    print("Media tras centrar:", centradas.mean(dim=0))

    # Para restar la media de cada fila hace falta conservar la dimensión
    por_fila = notas - notas.mean(dim=1, keepdim=True)
    print(por_fila.shape, por_fila.mean(dim=1))

    # Producto matricial frente a producto elemento a elemento
    pesos = torch.tensor([[1.0], [0.5], [0.0]])
    print((notas @ pesos).squeeze().tolist(), (notas * notas).shape)

    # Las operaciones que terminan en guion bajo modifican el tensor
    notas.add_(1)
    print(notas[0].tolist())
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Media por columna: tensor([6.5000, 6.5000, 6.5000])
    Media por fila: [7.0, 6.0]
    Media tras centrar: tensor([0., 0., 0.])
    torch.Size([2, 3]) tensor([0., 0.])
    [9.5, 10.0] torch.Size([2, 3])
    [8.0, 6.0, 10.0]
    ```

    Restar la media por columna funciona porque la forma $(3,)$ se alinea con la última
    dimensión. Para centrar por filas se conserva la dimensión con `keepdim=True`, y la
    media de cada fila resultante vale cero.

## Forma, vistas y copias

`view` y `reshape` cambian la forma sin alterar los datos. La diferencia es que `view`
devuelve siempre una **vista** que comparte memoria con el original y exige que el
tensor sea contiguo, mientras que `reshape` devuelve una vista cuando es posible y, si
no, una copia. Un tensor deja de ser contiguo tras operaciones como `transpose`, `t` o
`permute`, que solo reordenan cómo se recorren los datos. En ese caso `view` falla y
`reshape` copia. Cuando se necesita una copia independiente se usa `clone`.

Otras operaciones de forma frecuentes son `unsqueeze`, que añade una dimensión de tamaño
uno, y `squeeze`, que la elimina. También `cat`, que une tensores a lo largo de una
dimensión existente, y `stack`, que los une a lo largo de una nueva. El indexado admite
rebanadas, máscaras booleanas y listas de índices. Las rebanadas devuelven vistas y los
otros dos tipos devuelven copias.

???+ example "Vistas, copias y manipulación de formas"

    El ejemplo comprueba que una vista comparte memoria, que `view` falla con un tensor
    no contiguo y que `reshape` produce una copia en ese caso. También muestra
    `unsqueeze`, `cat`, `stack` y los tipos de indexado.

    ```python title="vistas_copias_manipulacion_formas.py" linenums="1"
    import torch

    x = torch.arange(12)
    a = x.view(3, 4)
    # Una vista comparte memoria con el tensor original
    a[0, 0] = 100
    print("x[0] tras modificar la vista:", x[0].item())

    # La traspuesta no es contigua y view falla, mientras que reshape copia
    t = a.t()
    print("Contigua:", t.is_contiguous())
    try:
        t.view(12)
    except RuntimeError:
        print("view falla sobre un tensor no contiguo")
    plano = t.reshape(12)
    plano[1] = -1
    print("x[4] tras modificar la copia:", x[4].item())

    # unsqueeze añade una dimensión de tamaño 1 y squeeze la elimina
    vector = torch.tensor([1.0, 2.0, 3.0])
    print(vector.unsqueeze(0).shape, vector.unsqueeze(1).shape)

    # cat une por una dimensión existente y stack crea una nueva
    b = torch.zeros(2, 3)
    print(torch.cat([b, b], dim=0).shape, torch.stack([b, b], dim=0).shape)

    # Indexado básico, con máscara booleana y con lista de índices
    m = torch.arange(12).reshape(3, 4)
    print(m[:, 1].tolist(), m[m > 8].tolist(), m[[0, 2]].shape)
    ```

    ```plaintext title="Salida esperada" linenums="1"
    x[0] tras modificar la vista: 100
    Contigua: False
    view falla sobre un tensor no contiguo
    x[4] tras modificar la copia: 4
    torch.Size([1, 3]) torch.Size([3, 1])
    torch.Size([4, 3]) torch.Size([2, 2, 3])
    [1, 5, 9] [9, 10, 11] torch.Size([2, 4])
    ```

    El valor original cambia al modificar la vista, pero no al modificar la copia que
    produce `reshape`. `cat` genera una forma $(4, 3)$ a partir de dos tensores
    $(2, 3)$, y `stack` crea una dimensión nueva y da $(2, 2, 3)$.

## Reproducibilidad

Los resultados de un experimento dependen de la inicialización de los pesos, del orden
de los lotes y de otros procesos aleatorios. `torch.manual_seed(semilla)` fija el
generador de PyTorch para CPU y GPU, pero no el de Python ni el de NumPy, que se fijan
aparte con `random.seed` y `np.random.seed`. Si un `DataLoader` con varios _workers_ usa
NumPy o `random` en el conjunto de datos, cada _worker_ debe inicializar esos
generadores con `worker_init_fn`, y para fijar el orden de los lotes se puede pasar un
`generator` al cargador. Algunas operaciones en GPU no son deterministas, y
`torch.use_deterministic_algorithms(True)` fuerza las versiones deterministas, a costa
de rendimiento y, en ocasiones, de configurar la variable de entorno
`CUBLAS_WORKSPACE_CONFIG`. Fijar la semilla garantiza repetir un experimento en la misma
máquina y con las mismas versiones, pero no entre plataformas distintas.

## Cierre

Los tensores son la estructura común de los datos, los parámetros y los gradientes de
los modelos. Con las matemáticas de esta sección y estas operaciones ya es posible
abordar el [aprendizaje automático](../02_machine_learning/section_1_fundamentals.md),
que presenta los primeros modelos y las formas de evaluarlos.
