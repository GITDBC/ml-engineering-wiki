---
authors: Daniel Bazo Correa
description:
    Arquitectura de la GPU, programación de kernels CUDA en C, identificación de hilos,
    gestión de la memoria del dispositivo, manejo de errores y patrones comunes de
    paralelización.
title: CUDA en C
---

CUDA es la plataforma de NVIDIA para ejecutar cómputo de propósito general en
procesadores gráficos y la base sobre la que se apoya el aprendizaje profundo actual.

!!! note "Requisitos previos"

    Para ejecutar los ejemplos y programar con CUDA es necesario disponer de una tarjeta
    gráfica de NVIDIA con los _drivers_ del sistema operativo instalados. En caso
    contrario, es posible acceder a plataformas de terceros que proporcionan este tipo
    de recursos, aunque pueden suponer un coste económico según el hardware
    seleccionado.

## Bibliografía

- NVIDIA y Universidad de Málaga. (s.f.). _Deep Learning Institute - UMA_.
  <http://nvidiadli.uma.es/index.php/es/certificaciones-nvidia>

## Introducción

**CUDA** (_Compute Unified Device Architecture_) es una plataforma de computación
paralela y una interfaz de programación de aplicaciones (_Application Programming
Interface_, API) desarrollada por NVIDIA. Permite emplear unidades de procesamiento
gráfico (_Graphics Processing Unit_, GPU), en lugar de la unidad central de
procesamiento (_Central Processing Unit_, CPU), para realizar cálculos que, por su
volumen o por su estructura, se benefician de ejecutarse de forma masivamente paralela.

Sobre CUDA se apoya un amplio conjunto de bibliotecas que evitan escribir a mano los
_kernels_ (funciones paralelas que se ejecutan en la GPU) de las operaciones más
habituales. **cuBLAS** ofrece álgebra lineal densa, **cuSPARSE** hace lo propio con
matrices dispersas, **cuFFT** calcula transformadas de Fourier, **cuRAND** genera
números aleatorios y **Thrust** aporta algoritmos paralelos de propósito general
similares a los de la biblioteca estándar de C++. En aprendizaje profundo destacan
**cuDNN**, que implementa las capas y operaciones de las redes neuronales, y
**TensorRT**, que optimiza los modelos ya entrenados para la inferencia.

Estas herramientas se utilizan desde C, C++, Fortran o Python, y sus aplicaciones
abarcan desde el entrenamiento de modelos de aprendizaje profundo hasta la simulación
científica, el procesamiento de señales e imágenes o el análisis de datos.

### Computación heterogénea

El rendimiento depende de repartir el trabajo entre la GPU y la CPU, un enfoque conocido
como **computación heterogénea**. Las funciones intensivas en cálculo, como los bucles
sobre grandes volúmenes de datos, se paralelizan en la GPU, mientras que el resto del
código se procesa de forma secuencial en la CPU. Por ello conviene identificar qué
partes del programa se benefician de cada procesador.

La GPU se orienta al procesamiento intensivo de datos y al **paralelismo fino**, que
descompone el trabajo en miles de tareas muy pequeñas y similares, como asignar cada
elemento de un vector a un hilo distinto. El paralelismo en el que CUDA destaca es el
**paralelismo de datos** (_data parallelism_), que consiste en aplicar la misma
operación a muchos elementos a la vez.

La CPU, con pocos núcleos pero muy potentes, resulta más adecuada para el código con
muchas **bifurcaciones**, es decir, con condicionales y bucles cuyo camino de ejecución
depende de los datos. También lo es para el **paralelismo grueso**, que reparte entre
unos pocos hilos o procesos tareas grandes e independientes, cada una con un trabajo
distinto.

## Arquitectura de la GPU

Una GPU se compone de $N$ multiprocesadores, cada uno con $M$ núcleos. Cada
multiprocesador dispone de su propio banco de registros y de memoria compartida.

Junto a ellos, la GPU cuenta con una memoria global, implementada con tecnología GDDR
(_Graphics Double Data Rate_) o HBM (_High Bandwidth Memory_) según la generación, cuyo
ancho de banda supera en un orden de magnitud al de la memoria principal de la CPU. Esa
memoria global es, sin embargo, mucho más lenta que la memoria compartida del
multiprocesador, que está construida con SRAM (_Static Random Access Memory_).

Los bloques de hilos pueden asignarse a cualquier multiprocesador para su ejecución. La
reserva de memoria desde el código se detalla en la sección de
[asignación de memoria](#asignacion-de-memoria).

El siguiente esquema resume esa estructura.

```mermaid
flowchart TB
    subgraph GPU
        direction TB
        subgraph SM1["Multiprocesador 1"]
            direction LR
            N1["Núcleos 1 a M"]
            R1["Registros"]
            S1["Memoria compartida"]
        end
        SM2["Multiprocesador 2"]
        SMN["Multiprocesador N"]
        G["Memoria global"]
    end
    SM1 --> G
    SM2 --> G
    SMN --> G
```

### Núcleos tensoriales

Un **tensor** generaliza los escalares, los vectores y las matrices a un número
arbitrario de dimensiones. Un escalar es un tensor de 0 dimensiones, un vector de 1 y
una matriz de 2, y a partir de ahí los tensores de orden superior, de 3, 4 o más
dimensiones, representan datos como imágenes, secuencias de texto o series temporales.
Las operaciones con estos tensores se descomponen habitualmente en productos de
matrices, que son justo lo que aceleran los núcleos que se describen a continuación.

Los **núcleos tensoriales** (_tensor cores_) son unidades especializadas en operaciones
matriciales y constituyen la principal unidad de cómputo que emplean las bibliotecas de
aprendizaje profundo, ya que el entrenamiento de modelos está dominado por productos de
matrices.

Cada núcleo calcula por ciclo de reloj la operación $\mathbf{D} = \mathbf{A}\mathbf{B} +
\mathbf{C}$ sobre bloques pequeños de matrices. Las matrices $\mathbf{A}$ y $\mathbf{B}$
se almacenan en un formato de baja precisión, mientras que el producto se acumula en una
precisión mayor, lo que mantiene el error bajo control. Los formatos admitidos dependen
de la generación de la GPU.

### Precisión numérica

La precisión de los datos influye en la tasa de cómputo (_throughput_), esto es, en el
número de operaciones que el sistema completa por unidad de tiempo. Reducir la
precisión, por ejemplo de 32 a 16 bits, permite realizar más operaciones por unidad de
tiempo y ocupar menos memoria, a cambio de un resultado menos exacto. Según la
aplicación, esa pérdida puede ser aceptable.

En el entrenamiento de redes neuronales, la **precisión mixta** (_mixed precision_) se
apoya en esta idea. Las operaciones costosas se realizan en 16 bits, y las sensibles,
como la acumulación o la copia maestra de los pesos, se mantienen en 32 bits.

De esta reducción de la precisión surge la **cuantización**, una técnica muy extendida
en los grandes modelos de lenguaje. Consiste en representar los pesos de la red con
menos bits, de modo que el modelo ocupe menos memoria y se ejecute más rápido. Los datos
de entrada suelen procesarse con una precisión mayor, y solo se comprimen los pesos de
las capas.

Un ejemplo es QLoRA, que ajusta un modelo de lenguaje cuyos pesos están cuantizados a 4
bits. Para la inferencia es habitual comprimir los pesos a enteros de 8 o 4 bits después
del entrenamiento, y existen propuestas que los limitan a tres valores posibles, $-1$,
$0$ y $1$, lo que equivale a unos 1.58 bits por peso.

El concepto no es exclusivo del aprendizaje profundo. Los sistemas embebidos, con muy
poca memoria para variables, registros y parámetros, llevan tiempo recurriendo a
representaciones numéricas compactas, como los enteros o la coma fija, para ajustarse a
esas limitaciones.

## Conceptos básicos

En CUDA, una función que se ejecuta de forma paralela en la GPU se denomina
**_kernel_**. Para conocer la GPU disponible y sus características se puede utilizar el
siguiente comando en la terminal.

???+ example "Consultar la GPU con `nvidia-smi`"

    ```bash title="Terminal" linenums="1"
    nvidia-smi
    ```

También es posible consultar las especificaciones de la GPU de forma programática desde
el propio código CUDA.

???+ example "Consultar las propiedades de la GPU desde CUDA"

    ```c title="propiedades_gpu.cu" linenums="1"
    #include <stdio.h>

    int main(void)
    {
        int deviceId;
        cudaGetDevice(&deviceId);

        cudaDeviceProp props;
        cudaGetDeviceProperties(&props, deviceId);

        printf("GPU: %s\n", props.name);
        printf("Tamaño del warp: %d\n", props.warpSize);
        printf("Hilos máximos por bloque: %d\n", props.maxThreadsPerBlock);
        printf("Número de multiprocesadores: %d\n", props.multiProcessorCount);

        return 0;
    }
    ```

Durante la ejecución de un programa CUDA, la CPU y la GPU trabajan de forma simultánea,
de modo que resulta necesario sincronizar ambos componentes en los puntos en los que uno
depende del resultado del otro. El siguiente diagrama muestra el orden de las
operaciones y el punto de sincronización.

```mermaid
sequenceDiagram
    participant CPU
    participant GPU
    CPU->>CPU: inicializa()
    CPU->>GPU: lanza trabajo_gpu() de forma asíncrona
    par La CPU continúa
        CPU->>CPU: trabajo_cpu()
    and La GPU trabaja
        GPU->>GPU: trabajo_gpu()
    end
    CPU->>GPU: cudaDeviceSynchronize()
    GPU-->>CPU: trabajo terminado
    CPU->>CPU: verifica()
```

La programación en CUDA se realiza utilizando C o C++, y los archivos fuente emplean la
extensión `.cu`. La compilación del código se lleva a cabo con el siguiente comando.

???+ example "Compilar y ejecutar un programa CUDA"

    ```bash title="Terminal" linenums="1"
    nvcc -arch=native -o resultado_nombre programa.cu -run
    ```

En este comando, `-arch=native` genera código para la arquitectura de la GPU instalada,
algo que admiten las versiones recientes de `nvcc`. También puede indicarse una
arquitectura concreta, como `-arch=sm_XY`, donde `XY` es la capacidad de cómputo sin el
punto. La opción `-o` indica el nombre del ejecutable generado y `-run` ejecuta el
binario resultante una vez finalizada la compilación.

!!! note "Prefijo `!` en Jupyter"

    Para compilar desde un _notebook_ de Jupyter se debe añadir el prefijo `!` al inicio
    del comando, es decir, `!nvcc -arch=native -o resultado_nombre programa.cu -run`.
    Dicho símbolo indica al _notebook_ que la instrucción debe ejecutarse en la _shell_
    del sistema en lugar de interpretarse como código Python.

???+ example "Código básico en CUDA"

    El programa invoca una función que se ejecuta en la CPU y un _kernel_ que se ejecuta
    en la GPU.

    ```c title="codigo_basico_cuda.cu" linenums="1"
    #include <stdio.h>

    void hola_cpu(void)
    {
        printf("Esto es un saludo desde la CPU\n");
    }

    // Define una función de kernel que se ejecuta en la GPU
    __global__ void ejemplo_kernel(void)
    {
        printf("Hola, esto se está ejecutando de forma paralela en GPU\n");
    }

    int main(void)
    {
        hola_cpu();

        // Lanza el kernel en la GPU con una sola instancia de un solo hilo
        ejemplo_kernel<<<1, 1>>>();

        // Espera a que todos los hilos en la GPU terminen antes de continuar
        cudaDeviceSynchronize();

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Esto es un saludo desde la CPU
    Hola, esto se está ejecutando de forma paralela en GPU
    ```

La palabra clave `__global__` indica que la función se ejecuta en la GPU y puede ser
invocada desde la CPU. El código ejecutado en la CPU se denomina _host_ y el ejecutado
en la GPU, _device_.

Las funciones `__global__` deben tener el tipo de retorno `void`. La invocación de un
_kernel_ utiliza la **configuración de ejecución**, que se escribe entre `<<<` y `>>>` a
continuación del nombre de la función.

!!! note "Sintaxis"

    ```cuda title="sintaxis_lanzamiento_kernel.cu" linenums="1"
    nombre_del_kernel<<<numero_de_bloques, hilos_por_bloque>>>(argumentos);
    ```

El primer valor es el número de bloques y el segundo, el número de hilos por bloque. El
número total de hilos se obtiene multiplicando ambos valores, de modo que con 2 bloques
y 4 hilos por bloque se obtienen 8 hilos. Los valores admisibles dependen de las
capacidades del hardware de la GPU.

El código del _kernel_ se ejecuta en cada hilo de cada bloque configurado. Un _kernel_
con un solo bloque utilizará únicamente un multiprocesador de la GPU, por lo que
desperdiciará la mayor parte del dispositivo. La función `cudaDeviceSynchronize()`
bloquea la CPU hasta que la GPU completa el trabajo pendiente, y actúa así como
herramienta de sincronización entre ambos.

???+ example "Control del orden de ejecución entre CPU y GPU"

    La posición de `cudaDeviceSynchronize()` determina el orden en que se completan las
    operaciones. En el siguiente ejemplo la GPU ejecuta primero y la CPU después.

    ```c title="orden_ejecucion_cpu_gpu.cu" linenums="1"
    #include <stdio.h>

    void hola_cpu(void)
    {
        printf("Hola desde la CPU.\n");
    }

    __global__ void hola_gpu(void)
    {
        printf("Hola desde la GPU.\n");
    }

    int main(void)
    {
        hola_gpu<<<1, 1>>>();
        cudaDeviceSynchronize();

        hola_cpu();

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Hola desde la GPU.
    Hola desde la CPU.
    ```

CUDA permite acelerar los bucles cuyas iteraciones son independientes entre sí. Sirva
como punto de partida el incremento de un valor `b` sobre los `N` elementos de un
vector, resuelto en la CPU.

???+ example "Incremento de un vector en la CPU"

    ```c title="incremento_vector_cpu.c" linenums="1"
    #include <stdio.h>
    #include <stdlib.h>

    #define N (1 << 20)

    void incremento_en_cpu(float *a, float b, int n)
    {
        for (int idx = 0; idx < n; idx++)
        {
            a[idx] = a[idx] + b;
        }
    }

    int main(void)
    {
        float *a = (float *)malloc(N * sizeof(float));
        float b = 2.0f;

        for (int idx = 0; idx < N; idx++)
        {
            a[idx] = 1.0f;
        }

        incremento_en_cpu(a, b, N);
        printf("a[0] = %.1f\na[N-1] = %.1f\n", a[0], a[N - 1]);

        free(a);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    a[0] = 3.0
    a[N-1] = 3.0
    ```

Este bucle es adecuado para la paralelización porque cada índice se calcula de forma
independiente y el resultado no depende del orden en que se procesen los elementos. Esa
propiedad es lo que permite repartirlo entre hilos, ya que CUDA no garantiza ningún
orden de ejecución entre los distintos _warps_ ni entre los distintos bloques de la
malla.

## Identificación de hilos, bloques y mallas

CUDA proporciona variables integradas que describen los hilos, los bloques y la malla
(_grid_):

| Variable      | Descripción                                           |
| ------------- | ----------------------------------------------------- |
| `gridDim.x`   | Número total de bloques en la malla.                  |
| `blockIdx.x`  | Índice del bloque actual dentro de la malla.          |
| `blockDim.x`  | Número de hilos en un bloque dentro del _kernel_.     |
| `threadIdx.x` | Índice de un hilo dentro de un bloque en el _kernel_. |

Los bloques de un mismo _kernel_ no pueden comunicarse entre sí durante su ejecución, ya
que se planifican en cualquier orden y de forma independiente. El _kernel_ debe realizar
el trabajo de una sola iteración del bucle, de modo que la configuración de ejecución ha
de ajustarse al número de iteraciones mediante una elección adecuada del número de
bloques y del número de hilos por bloque.

A continuación se presenta el código paralelizado del bucle anterior. La reserva se
realiza con `cudaMallocManaged()`, que devuelve un puntero accesible tanto desde la CPU
como desde la GPU y cuyo funcionamiento se detalla en la sección de
[asignación de memoria](#asignacion-de-memoria).

???+ example "Incremento de un vector en la GPU con memoria unificada"

    ```c title="incremento_vector_gpu_memoria.cu" linenums="1"
    #include <stdio.h>

    #define N (1 << 20)

    __global__ void incremento_en_gpu(float *a, float b, int n)
    {
        int idx = blockIdx.x * blockDim.x + threadIdx.x;

        if (idx < n)
        {
            a[idx] = a[idx] + b;
        }
    }

    int main(void)
    {
        float *a;
        float b = 2.0f;
        int blocksize = 256;

        cudaMallocManaged(&a, N * sizeof(float));

        for (int idx = 0; idx < N; idx++)
        {
            a[idx] = 1.0f;
        }

        // Tantos bloques como hagan falta para cubrir los N elementos (división por exceso)
        dim3 dimBlock(blocksize);
        dim3 dimGrid((N + blocksize - 1) / blocksize);

        incremento_en_gpu<<<dimGrid, dimBlock>>>(a, b, N);
        cudaDeviceSynchronize();

        printf("a[0] = %.1f\na[N-1] = %.1f\n", a[0], a[N - 1]);

        cudaFree(a);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    a[0] = 3.0
    a[N-1] = 3.0
    ```

Cada hilo realiza una iteración del bucle. La fórmula que asocia cada hilo a un índice
del bucle es la siguiente:

$$i_{x} = (\text{blockIdx.x} \cdot \text{blockDim.x}) + \text{threadIdx.x}.$$

En esta expresión, $i_{x}$ representa el índice global del hilo dentro de la malla,
`blockIdx.x` identifica el bloque al que pertenece el hilo, `blockDim.x` indica cuántos
hilos contiene cada bloque y `threadIdx.x` señala la posición del hilo dentro de su
bloque.

La tabla muestra el índice global de cada hilo en un lanzamiento de 2 bloques de 4
hilos. El hilo 2 del bloque 1, por ejemplo, procesa el elemento $2 + 1 \cdot 4 = 6$.

| Bloque           | `threadIdx.x` = 0 | `threadIdx.x` = 1 | `threadIdx.x` = 2 | `threadIdx.x` = 3 |
| ---------------- | ----------------- | ----------------- | ----------------- | ----------------- |
| `blockIdx.x` = 0 | 0                 | 1                 | 2                 | 3                 |
| `blockIdx.x` = 1 | 4                 | 5                 | 6                 | 7                 |

!!! tip "Elección del tamaño de bloque"

    Conviene que el tamaño de bloque sea múltiplo de 32, que es el número de hilos de un
    _warp_. Un bloque de 48 hilos, por ejemplo, ocuparía dos _warps_ y dejaría 16 hilos
    inactivos en el segundo, con lo que se desperdicia una cuarta parte de la capacidad
    de emisión. Los valores habituales están entre 128 y 512 hilos por bloque.

    Cuando el número de hilos lanzados supera el número de tareas, el _kernel_ debe
    comprobar que el índice global $i_{x}$ es menor que el número total de datos antes
    de acceder a la memoria. Omitir esa guarda provoca escrituras fuera de los límites
    del _array_.

Con el mismo lanzamiento y solo 5 datos, la guarda deja inactivos los hilos con índice
global 5 a 7.

| Índice global | 0   | 1   | 2   | 3   | 4   | 5   | 6   | 7   |
| ------------- | --- | --- | --- | --- | --- | --- | --- | --- |
| ¿`idx < n`?   | Sí  | Sí  | Sí  | Sí  | Sí  | No  | No  | No  |

### _Warps_

La GPU agrupa los hilos de un bloque en conjuntos de 32 denominados **_warps_**, que son
la unidad de planificación del hardware. Los hilos de un mismo _warp_ comparten una
única unidad de emisión de instrucciones, de modo que el multiprocesador emite cada
instrucción una sola vez para los 32. Este modelo de ejecución se conoce como SIMT
(_Single Instruction, Multiple Threads_). Un _warp_ permanece asignado al
multiprocesador hasta completar su ejecución, y un bloque nuevo no se lanza hasta que se
liberan suficientes registros y memoria compartida para alojar sus _warps_.

Cuando un _warp_ queda a la espera de un acceso a memoria, el multiprocesador conmuta a
otro _warp_ con trabajo pendiente. Esta rotación oculta la latencia y mantiene ocupadas
las unidades de cálculo. El siguiente diagrama muestra cómo un bloque de 128 hilos se
divide en cuatro _warps_.

```mermaid
flowchart LR
    B["Bloque de hilos"] --> W1["Warp 1: 32 hilos"]
    B --> W2["Warp 2: 32 hilos"]
    B --> W3["Warp 3: 32 hilos"]
    B --> W4["Warp 4: 32 hilos"]
    W1 --> M["Multiprocesador"]
    W2 --> M
    W3 --> M
    W4 --> M
```

!!! note "Divergencia dentro de un _warp_"

    Mientras todos los hilos de un _warp_ siguen el mismo camino de ejecución, la
    instrucción se emite una sola vez para los 32. Cuando una condición hace que unos
    hilos tomen una rama y otros no, el _warp_ diverge y las ramas se ejecutan de forma
    secuencial, con lo que el tiempo se aproxima a la suma de las dos. Por ello conviene
    minimizar las bifurcaciones dentro de un _kernel_ y evitar sobre todo aquellas cuya
    condición dependa de `threadIdx.x` de forma que divida el _warp_.

    En las GPU actuales, el _independent thread scheduling_ otorga a cada hilo su propio
    contador de programa, de modo que los hilos divergentes pueden avanzar de forma
    independiente. Esto elimina ciertos bloqueos, pero también implica que no se puede
    presumir que los hilos de un _warp_ estén sincronizados de forma implícita.

    Para garantizarlo hay que emplear `__syncwarp()`, una barrera que se invoca dentro
    del _kernel_ y que afecta solo a los hilos de un _warp_, a diferencia de
    `__syncthreads()`, que sincroniza el bloque completo.

### Multiplicación de matrices 2D

Un caso de uso habitual en CUDA es la multiplicación de matrices, donde se aprovecha la
malla bidimensional de hilos para asignar cada elemento de la matriz resultado a un hilo
independiente. Las variables `blockIdx.y`, `blockDim.y` y `threadIdx.y` son las
equivalentes en el eje `y` de las ya descritas, y `dim3` admite dos argumentos para
declarar bloques y mallas bidimensionales, con la coordenada `x` asociada a la columna y
la `y` a la fila.

La clave consiste en calcular los índices de fila y de columna a partir de las
coordenadas del hilo en la malla. Cada hilo calcula un único elemento del resultado
acumulando el producto escalar de la fila correspondiente de la primera matriz con la
columna correspondiente de la segunda.

???+ example "Multiplicación de matrices"

    ```c title="multiplicacion_matrices.cu" linenums="1"
    #include <stdio.h>

    #define N 64

    __global__ void multiplica_matrices(int *a, int *b, int *c)
    {
        int val = 0;

        // La dimensión x se asocia a la columna para que los hilos consecutivos de un
        // warp accedan a posiciones de memoria contiguas
        int col = (blockDim.x * blockIdx.x) + threadIdx.x;
        int fila = (blockDim.y * blockIdx.y) + threadIdx.y;

        if (fila < N && col < N)
        {
            for (int k = 0; k < N; ++k)
            {
                val += a[fila * N + k] * b[k * N + col];
            }

            c[fila * N + col] = val;
        }
    }

    int main(void)
    {
        int *a, *b, *c;
        size_t size = N * N * sizeof(int);

        cudaMallocManaged(&a, size);
        cudaMallocManaged(&b, size);
        cudaMallocManaged(&c, size);

        // Inicializar matrices
        for (int fila = 0; fila < N; ++fila)
        {
            for (int col = 0; col < N; ++col)
            {
                a[fila * N + col] = fila;
                b[fila * N + col] = col + 2;
                c[fila * N + col] = 0;
            }
        }

        // Configuración 2D: bloques de 32x32 hilos y una malla de 2x2 bloques
        dim3 hilos_por_bloque(N / 2, N / 2, 1);
        dim3 numero_de_bloques(2, 2, 1);

        multiplica_matrices<<<numero_de_bloques, hilos_por_bloque>>>(a, b, c);
        cudaDeviceSynchronize();

        printf("c[2][3] = %d\nc[63][63] = %d\n", c[2 * N + 3], c[63 * N + 63]);

        cudaFree(a);
        cudaFree(b);
        cudaFree(c);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    c[2][3] = 640
    c[63][63] = 262080
    ```

!!! tip "Distribución de hilos en bloques multidimensionales"

    Al utilizar bloques multidimensionales, el producto de todas las dimensiones no debe
    superar el máximo de hilos por bloque, que habitualmente es 1024. Por ejemplo,
    `dim3(32, 32, 1)` es válido porque define 1024 hilos, mientras que `dim3(256, 3, 2)`
    no lo es porque define 1536.

???+ example "Dimensionado de una malla para un dominio rectangular"

    El reparto correcto de hilos y bloques sobre un dominio que no es cuadrado requiere
    un cálculo previo. Sea una matriz de $100 \times 200$ elementos, con 100 filas en la
    dimensión $j$ y 200 columnas en la dimensión $i$, lo que da un total de 20 000
    elementos que cubrir.

    El primer impulso consiste en asignar un bloque único con tantos hilos como haga
    falta. Puesto que se requieren al menos 100 hilos en una dimensión y 200 en la otra,
    y conviene que ambos sean múltiplos del tamaño de _warp_, que es 32, los valores
    inmediatamente superiores son $32 \cdot 4 = 128$ y $32 \cdot 7 = 224$. Sin embargo,
    esa configuración resulta inválida:

    $$
    128 \cdot 224 \cdot 1 = 28\,672 > 1024.
    $$

    El producto excede con mucho el máximo de 1024 hilos por bloque. La solución
    consiste en trasladar el exceso a la malla, fijando bloques de $32 \times 32$ hilos,
    que agotan exactamente el límite, y repartiendo el resto entre los bloques de la
    malla:

    $$
    \frac{128}{32} = 4 \qquad \frac{224}{32} = 7.
    $$

    La configuración resultante emplea una malla de $4 \times 7 \times 1$ bloques con
    $32 \times 32 \times 1$ hilos por bloque, lo que cubre el dominio completo
    respetando tanto el límite de hilos por bloque como la alineación con el tamaño de
    _warp_. Con la convención de CUDA, en la que `x` recorre las columnas, la
    configuración se declara como `dim3 hilos(32, 32, 1)` y `dim3 malla(7, 4, 1)`.

### _Grid stride loop_

Cuando la cantidad de datos excede el número de hilos disponibles, es necesario dividir
el trabajo en porciones que se ajusten al número de hilos lanzados. Tras procesar una
porción, cada hilo avanza a la siguiente aplicando un desplazamiento igual al número
total de hilos de la malla, esto es, $\text{blockDim.x} \cdot \text{gridDim.x}$. Este
patrón se conoce como **_grid stride loop_**.

???+ example "Patrón _grid stride loop_"

    ```c title="patron_grid_stride_loop.cu" linenums="1"
    #include <stdio.h>

    #define N 1000

    __global__ void duplica_elementos(int *a, int n)
    {
        int indice_global = (blockIdx.x * blockDim.x) + threadIdx.x;
        int salto = blockDim.x * gridDim.x;

        for (int i = indice_global; i < n; i += salto)
        {
            // Cada hilo duplica el elemento que le corresponde en esta pasada
            a[i] = a[i] * 2;
        }
    }

    int main(void)
    {
        int *a;
        cudaMallocManaged(&a, N * sizeof(int));

        for (int i = 0; i < N; i++)
        {
            a[i] = i;
        }

        // 2 bloques de 64 hilos: 128 hilos para 1000 elementos
        duplica_elementos<<<2, 64>>>(a, N);
        cudaDeviceSynchronize();

        printf("a[10] = %d\na[%d] = %d\n", a[10], N - 1, a[N - 1]);

        cudaFree(a);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    a[10] = 20
    a[999] = 1998
    ```

La condición `i < n` del bucle cumple aquí la misma función que la guarda de límites del
apartado anterior, de modo que el patrón es correcto para cualquier combinación de
tamaño de malla y volumen de datos.

## Asignación de memoria

La asignación y liberación de memoria se realiza de forma diferente en la CPU y en la
GPU. En la CPU se utilizan las funciones `malloc()` y `free()`.

???+ example "Reservar memoria en la CPU"

    ```c title="reservar_memoria_cpu.c" linenums="1"
    #include <stdio.h>
    #include <stdlib.h>

    int main(void)
    {
        int N = 1 << 20;
        size_t size = N * sizeof(int);

        int *a = (int *)malloc(size);

        a[0] = 7;
        printf("a[0] = %d\n", a[0]);

        free(a);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    a[0] = 7
    ```

En la GPU se emplean `cudaMallocManaged()` y `cudaFree()`, que reservan y liberan
**memoria unificada** (_Unified Memory_), un espacio de direcciones accesible tanto
desde la CPU como desde la GPU.

???+ example "Reservar memoria unificada en la GPU"

    ```c title="reservar_memoria_unificada_gpu.cu" linenums="1"
    #include <stdio.h>

    int main(void)
    {
        int N = 1 << 20;
        size_t size = N * sizeof(int);

        int *a;
        cudaMallocManaged(&a, size);

        a[0] = 7;
        printf("a[0] = %d\n", a[0]);

        cudaFree(a);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    a[0] = 7
    ```

El siguiente diagrama representa ese espacio de direcciones único, que abarca tanto la
memoria principal como la de la GPU.

```mermaid
flowchart TB
    CPU["CPU"] <--> RAM["Memoria principal"]
    GPU["GPU"] <--> VRAM["Memoria de la GPU"]
    subgraph U["Memoria unificada: un único espacio de direcciones"]
        RAM
        VRAM
    end
```

La memoria unificada ofrece varias ventajas. Proporciona un único puntero a los datos,
accesible tanto desde la CPU como desde la GPU, lo que elimina la necesidad de invocar
`cudaMemcpy()` de forma explícita, facilita la portabilidad del código y garantiza la
coherencia entre ambas vistas de los datos. El sistema migra las páginas bajo demanda, y
cuando ese comportamiento automático no resulta suficiente es posible guiarlo de forma
manual con `cudaMemPrefetchAsync()`, que anticipa la migración, y con `cudaMemAdvise()`,
que no mueve datos y se limita a informar al _runtime_ del patrón de acceso previsto.

La siguiente tabla compara las tres formas de reservar memoria que puede utilizar la
GPU. En la **memoria fijada** (_pinned memory_), la GPU accede a la memoria principal
del _host_ a través del bus PCIe (_Peripheral Component Interconnect Express_).

| Aspecto             | `cudaMallocHost()`            | `cudaMalloc()`                                | `cudaMallocManaged()`              |
| ------------------- | ----------------------------- | --------------------------------------------- | ---------------------------------- |
| Alojada en          | Memoria principal del _host_. | Memoria global de la GPU.                     | Ambas, con migración bajo demanda. |
| Acceso desde la CPU | Directo.                      | No válido, el puntero solo existe en la GPU.  | Directo.                           |
| Acceso desde la GPU | A través del bus PCIe.        | Directo.                                      | Directo, tras migrar las páginas.  |
| Particularidad      | Evita la paginación a disco.  | Requiere `cudaMemcpy()` para mover los datos. | Elimina las copias explícitas.     |

!!! warning "Consideraciones de la memoria unificada"

    La memoria que la CPU haya modificado debe migrar de nuevo al dispositivo antes de
    que un _kernel_ la utilice, y esa migración tiene un coste que conviene tener
    presente.

    El comportamiento depende de la generación de la GPU. En las más antiguas, la GPU
    adquiere acceso exclusivo a toda la memoria unificada mientras ejecuta un _kernel_,
    de modo que cualquier acceso de la CPU exige un `cudaDeviceSynchronize()` previo, y
    la memoria reservada no puede superar la del dispositivo, o la de la más pequeña en
    sistemas con varias GPU.

    En las actuales es posible reservar más memoria unificada que la disponible en el
    dispositivo, ya que el _runtime_ la pagina bajo demanda, y la CPU puede acceder de
    forma concurrente a regiones que la GPU no esté utilizando siempre que la propiedad
    `concurrentManagedAccess` esté activa.

Los dos ejemplos siguientes ilustran el problema anterior sobre una GPU sin acceso
concurrente. En ambos casos el _kernel_ se lanza de forma asíncrona, por lo que la CPU
continúa ejecutando código mientras la GPU trabaja.

???+ example "Uso incorrecto de la memoria unificada"

    La CPU escribe en una variable gestionada sin haber esperado a que la GPU termine,
    lo que produce un acceso concurrente no sincronizado.

    ```c title="uso_incorrecto_memoria_unificada.cu" linenums="1"
    __device__ __managed__ int x, y = 2;

    __global__ void ejemplo_kernel(void)
    {
        x = 10;
    }

    int main(void)
    {
        ejemplo_kernel<<<1, 1>>>();

        // Error: la CPU accede a la variable 'y' mientras la GPU puede estar
        // utilizando la memoria unificada
        y = 20;

        return 0;
    }
    ```

???+ example "Uso correcto de la memoria unificada"

    La versión correcta sincroniza antes de que la CPU acceda a la variable.

    ```c title="uso_correcto_memoria_unificada.cu" linenums="1"
    #include <stdio.h>

    __device__ __managed__ int x, y = 2;

    __global__ void ejemplo_kernel(void)
    {
        x = 10;
    }

    int main(void)
    {
        ejemplo_kernel<<<1, 1>>>();

        // Sincronización antes de que la CPU acceda a la memoria unificada
        cudaDeviceSynchronize();

        y = 20;
        printf("x = %d, y = %d\n", x, y);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    x = 10, y = 20
    ```

### Precarga de memoria

La función `cudaMemPrefetchAsync()` permite migrar datos a la memoria de la GPU, o de
vuelta a la CPU, de forma anticipada. Con ello se reducen los fallos de página (_page
faults_) que provocan migraciones bajo demanda durante la ejecución, y mejora el
rendimiento del _kernel_.

La siguiente secuencia muestra cómo migran los datos. El primer acceso de la CPU provoca
un fallo de página y la migración hacia ella (paso 1). Cuando la GPU necesita los datos
se produce otro fallo y migran a la GPU (paso 2). Si se sabe que la CPU los necesitará
después, `cudaMemPrefetchAsync()` los devuelve de forma anticipada (paso 3).

```mermaid
sequenceDiagram
    participant CPU
    participant GPU
    CPU->>CPU: cudaMallocManaged()
    CPU->>CPU: init() con fallo de página, los datos migran a la CPU (paso 1)
    CPU->>GPU: lanza trabajo_gpu()
    GPU->>GPU: fallo de página, los datos migran a la GPU (paso 2)
    CPU->>CPU: cudaMemPrefetchAsync() a la CPU (paso 3)
    CPU->>CPU: verifica()
```

???+ example "Precarga de memoria con `cudaMemPrefetchAsync`"

    ```c title="precarga_memoria_cudamemprefetchasync.cu" linenums="1"
    #include <stdio.h>

    #define N (1 << 20)

    __global__ void incremento_en_gpu(float *a, float b, int n)
    {
        int idx = blockIdx.x * blockDim.x + threadIdx.x;

        if (idx < n)
        {
            a[idx] = a[idx] + b;
        }
    }

    int main(void)
    {
        size_t size = N * sizeof(float);
        float *datos;
        int deviceId;

        cudaGetDevice(&deviceId);
        cudaMallocManaged(&datos, size);

        for (int i = 0; i < N; i++)
        {
            datos[i] = 1.0f;
        }

        // Precarga de datos hacia la GPU antes de lanzar el kernel
        cudaMemPrefetchAsync(datos, size, deviceId);

        int hilos = 256;
        int bloques = (N + hilos - 1) / hilos;
        incremento_en_gpu<<<bloques, hilos>>>(datos, 2.0f, N);

        // Precarga de resultados hacia la CPU antes de acceder desde el host
        cudaMemPrefetchAsync(datos, size, cudaCpuDeviceId);

        // La precarga es asíncrona: hay que sincronizar antes de leer desde la CPU
        cudaDeviceSynchronize();

        printf("datos[0] = %.1f\n", datos[0]);

        cudaFree(datos);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    datos[0] = 3.0
    ```

El sufijo `Async` del nombre indica que la función encola la migración y retorna de
inmediato, sin esperar a que esta se complete. Por ello la sincronización posterior es
imprescindible antes de que el _host_ lea los resultados.

Al utilizar precarga de memoria se obtienen menos transferencias, aunque de mayor
volumen cada una, lo que se traduce en una reducción apreciable del tiempo de ejecución
del _kernel_.

!!! note "Firma de `cudaMemPrefetchAsync()` en CUDA 13"

    El ejemplo emplea la firma que recibe el identificador del dispositivo como un
    entero. En CUDA 13 la función recibe la ubicación de destino como una estructura
    `cudaMemLocation`, junto con un argumento `flags`, por lo que conviene consultar la
    documentación de la versión instalada.

### Reserva explícita y transferencias de datos

La memoria unificada simplifica el código, pero la API de CUDA ofrece también una
gestión explícita que separa de forma visible los datos del _host_ y los del _device_.
La reserva en la memoria global del dispositivo se realiza con `cudaMalloc()`, que
recibe la dirección del puntero y el tamaño en bytes, y la liberación con `cudaFree()`.
Los datos viajan entre ambas memorias con `cudaMemcpy()`, cuyo último argumento fija el
sentido de la copia (`cudaMemcpyHostToDevice`, `cudaMemcpyDeviceToHost` o
`cudaMemcpyDeviceToDevice`). Un puntero obtenido con `cudaMalloc()` solo es válido en el
dispositivo, por lo que desreferenciarlo desde la CPU es un error.

El patrón completo consta de cuatro pasos: 1) reservar memoria en ambos lados, 2) copiar
las entradas al dispositivo, 3) lanzar el _kernel_, y 4) copiar el resultado de vuelta.
El producto elemento a elemento de dos vectores lo ilustra con el esquema más simple,
sin dependencias entre las posiciones.

???+ example "Producto elemento a elemento con memoria explícita"

    Para simplificar se omite la comprobación de errores, que se trata en el apartado de
    manejo de errores. Los vectores del _host_ se reservan en el montón con `malloc()`
    porque $2^{20}$ elementos desbordarían la pila.

    ```c title="producto_elemento_elemento_memoria.cu" linenums="1"
    #include <stdio.h>
    #include <stdlib.h>

    #define N (1 << 20)

    __global__ void producto_vectores(const float *a, const float *b, float *c, int n)
    {
        int i = blockIdx.x * blockDim.x + threadIdx.x;

        if (i < n)
        {
            c[i] = a[i] * b[i];
        }
    }

    int main(void)
    {
        size_t size = N * sizeof(float);
        int hilos = 256;
        int bloques = (N + hilos - 1) / hilos;

        float *host_a = (float *)malloc(size);
        float *host_b = (float *)malloc(size);
        float *host_c = (float *)malloc(size);

        for (int i = 0; i < N; i++)
        {
            host_a[i] = i % 100;
            host_b[i] = 2.0f;
        }

        // Reserva de los tres vectores en la memoria global del dispositivo
        float *dev_a, *dev_b, *dev_c;
        cudaMalloc(&dev_a, size);
        cudaMalloc(&dev_b, size);
        cudaMalloc(&dev_c, size);

        // Copia de las entradas del host al dispositivo
        cudaMemcpy(dev_a, host_a, size, cudaMemcpyHostToDevice);
        cudaMemcpy(dev_b, host_b, size, cudaMemcpyHostToDevice);

        producto_vectores<<<bloques, hilos>>>(dev_a, dev_b, dev_c, N);

        // La copia de vuelta se encola tras el kernel, por lo que espera a que termine
        cudaMemcpy(host_c, dev_c, size, cudaMemcpyDeviceToHost);

        int errores = 0;
        for (int i = 0; i < N; i++)
        {
            if (host_c[i] != host_a[i] * host_b[i])
            {
                errores++;
            }
        }
        printf("c[7] = %.1f\nErrores: %d\n", host_c[7], errores);

        cudaFree(dev_a);
        cudaFree(dev_b);
        cudaFree(dev_c);
        free(host_a);
        free(host_b);
        free(host_c);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    c[7] = 14.0
    Errores: 0
    ```

Como `cudaMemcpy()` bloquea el _host_ y se encola tras el _kernel_ en el mismo flujo de
ejecución, la copia de vuelta actúa como sincronización implícita y no requiere un
`cudaDeviceSynchronize()` previo.

La configuración de ejecución condiciona el rendimiento tanto como la gestión de la
memoria. Lanzar `<<<1, N>>>` solo funciona mientras `N` no supere el máximo de hilos por
bloque y mantiene ocupado un único multiprocesador. Lanzar `<<<N, 1>>>` crea un bloque
por elemento con un solo hilo, de modo que cada _warp_ emite instrucciones para una
única posición de las 32 posibles y se desperdicia en torno al 97 % de la capacidad de
cálculo. El reparto con bloques de entre 128 y 512 hilos y una guarda de límites, como
el del ejemplo, evita ambos problemas.

## Manejo de errores

Las funciones de CUDA devuelven un valor de tipo `cudaError_t` que indica si se ha
producido un error. A continuación se muestra cómo gestionarlo al reservar memoria.

???+ example "Gestionar errores al reservar memoria"

    La reserva de $2^{60}$ bytes supera cualquier memoria disponible y fuerza el error.

    ```c title="gestionar_errores_reservar_memoria.cu" linenums="1"
    #include <stdio.h>

    void reserva_con_control_de_errores(int **a, size_t size)
    {
        cudaError_t err = cudaMallocManaged(a, size);

        if (err != cudaSuccess)
        {
            printf("Error: %s\n", cudaGetErrorString(err));
        }
    }

    int main(void)
    {
        int *a = NULL;

        reserva_con_control_de_errores(&a, (size_t)1 << 60);

        return 0;
    }
    ```

!!! warning "Doble indirección al reservar memoria"

    El parámetro debe declararse como `int **a` y no como `int *a`. Las funciones de
    reserva de CUDA escriben la dirección obtenida en la posición que reciben, de modo
    que si el puntero se pasa por valor la reserva se registra en la copia local y se
    pierde al retornar de la función, además de provocar una fuga de memoria en el
    dispositivo.

El lanzamiento de un _kernel_ requiere un tratamiento distinto, porque no devuelve un
código de error. Los errores de configuración se recuperan con `cudaGetLastError()`
inmediatamente después del lanzamiento, mientras que los errores producidos durante la
ejecución del _kernel_ solo afloran en la siguiente llamada de sincronización.

???+ example "Detectar los errores de un _kernel_"

    ```c title="detectar_errores_kernel.cu" linenums="1"
    #include <stdio.h>

    __global__ void algun_kernel(void)
    {
    }

    void lanza_kernel_con_control_de_errores(void)
    {
        // El valor -1 no es válido para el número de hilos por bloque
        algun_kernel<<<1, -1>>>();

        // Errores síncronos: configuración de ejecución inválida
        cudaError_t err = cudaGetLastError();

        if (err != cudaSuccess)
        {
            printf("Error de lanzamiento: %s\n", cudaGetErrorString(err));
        }

        // Errores asíncronos: fallos durante la ejecución del kernel
        err = cudaDeviceSynchronize();

        if (err != cudaSuccess)
        {
            printf("Error de ejecución: %s\n", cudaGetErrorString(err));
        }
    }

    int main(void)
    {
        lanza_kernel_con_control_de_errores();

        return 0;
    }
    ```

!!! note "`cudaGetLastError()` frente a `cudaPeekAtLastError()`"

    Ambas funciones consultan el último error registrado por el _runtime_, con una
    diferencia relevante. `cudaGetLastError()` restablece el estado de error a
    `cudaSuccess`, mientras que `cudaPeekAtLastError()` lo conserva. Conviene emplear la
    primera cuando el error ya se ha tratado y la segunda cuando se desea consultarlo
    sin consumirlo.

???+ tip "Macro auxiliar para verificar errores"

    Envolver cada llamada a la API con una comprobación centralizada evita repetir el
    mismo bloque condicional. Se implementa como macro y no como función para poder
    informar del archivo y de la línea donde se produjo el fallo.

    ```c title="macro_auxiliar_verificar_errores.cu" linenums="1"
    #include <stdio.h>
    #include <stdlib.h>

    #define CHECK_CUDA(llamada)                                                    \
        do                                                                         \
        {                                                                          \
            cudaError_t err = (llamada);                                           \
            if (err != cudaSuccess)                                                \
            {                                                                      \
                fprintf(stderr, "Error CUDA en %s:%d: %s\n", __FILE__, __LINE__,   \
                        cudaGetErrorString(err));                                  \
                exit(EXIT_FAILURE);                                                \
            }                                                                      \
        } while (0)

    int main(void)
    {
        int *a;
        size_t size = 1024 * sizeof(int);

        CHECK_CUDA(cudaMallocManaged(&a, size));
        CHECK_CUDA(cudaDeviceSynchronize());
        CHECK_CUDA(cudaFree(a));

        printf("Comprobaciones superadas\n");

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Comprobaciones superadas
    ```

    La comprobación no debe apoyarse en `assert()`, ya que las compilaciones que definen
    `NDEBUG` la eliminan por completo y el programa continuaría con datos inválidos. El
    uso de `exit(EXIT_FAILURE)` garantiza que el fallo se manifieste en cualquier
    configuración de compilación.

## Patrones comunes de _kernels_

Antes de describir cada patrón conviene definir el concepto de **bucle _forall_**, que
designa un bucle `for` sin dependencias entre iteraciones, de modo que el resultado no
varía en función del orden de ejecución ni del índice de inicio. Sobre esta base se
construyen los patrones que siguen. Los ejemplos se presentan en su versión secuencial
para hacer visible la estructura de dependencias de cada uno, y los de la GPU omiten la
comprobación de errores para centrarse en el patrón. En código real, cada llamada a la
API se envuelve con la macro `CHECK_CUDA` del apartado anterior.

### Operadores _streaming_

Representan la forma más simple de un bucle _forall_. CUDA puede emplear tantos hilos
como elementos haya, ya que cada uno se procesa de manera independiente, como ocurre al
calcular la luminancia de una imagen a partir de sus tres canales de color.

???+ example "Luminancia de una imagen"

    ```c title="luminancia_imagen.c" linenums="1"
    #include <stdio.h>

    #define N (1920 * 1080)

    float r[N], g[N], b[N], luminancia[N];

    void calcula_luminancia(void)
    {
        for (int i = 0; i < N; i++)
        {
            // Coeficientes de luminancia de la recomendación BT.601
            luminancia[i] = 255 * (0.299 * r[i] + 0.587 * g[i] + 0.114 * b[i]);
        }
    }

    int main(void)
    {
        for (int i = 0; i < N; i++)
        {
            r[i] = g[i] = b[i] = 1.0f;
        }

        calcula_luminancia();
        printf("luminancia[0] = %.1f\n", luminancia[0]);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    luminancia[0] = 255.0
    ```

Aunque los ejemplos de este apartado son secuenciales, el operador _streaming_ admite
una traducción casi directa a la GPU. Basta asignar un hilo a cada elemento, y cuando el
dominio es una imagen resulta natural emplear una malla bidimensional, con la coordenada
`x` asociada a la columna y la `y` a la fila, igual que en la
[multiplicación de matrices 2D](#multiplicacion-de-matrices-2d), donde se describen las
variables del eje `y` y la declaración de bloques y mallas bidimensionales con `dim3`.

El negativo de una imagen RGB (_Red, Green, Blue_) de 8 bits por canal es el caso más
sencillo, ya que cada componente $c$ se sustituye por

$$c' = 255 - c,$$

sin que exista ninguna dependencia entre píxeles.

???+ example "Negativo de una imagen en la GPU"

    Cada hilo procesa un píxel. La malla se dimensiona con división por exceso y el
    _kernel_ descarta los hilos que caen fuera de la imagen.

    ```c title="negativo_imagen_gpu.cu" linenums="1"
    #include <stdio.h>

    #define ANCHO 100
    #define ALTO 70

    typedef struct
    {
        unsigned char b, g, r;
    } Pixel;

    __global__ void negativo(const Pixel *entrada, Pixel *salida, int ancho, int alto)
    {
        int col = blockIdx.x * blockDim.x + threadIdx.x;
        int fila = blockIdx.y * blockDim.y + threadIdx.y;

        if (fila < alto && col < ancho)
        {
            int pos = fila * ancho + col;
            salida[pos].r = 255 - entrada[pos].r;
            salida[pos].g = 255 - entrada[pos].g;
            salida[pos].b = 255 - entrada[pos].b;
        }
    }

    int main(void)
    {
        size_t size = ANCHO * ALTO * sizeof(Pixel);
        Pixel *entrada, *salida;
        cudaMallocManaged(&entrada, size);
        cudaMallocManaged(&salida, size);

        // Imagen sintética: el rojo crece con la columna y el verde con la fila
        for (int fila = 0; fila < ALTO; fila++)
        {
            for (int col = 0; col < ANCHO; col++)
            {
                Pixel p = {(unsigned char)(fila + col), (unsigned char)(fila * 3),
                           (unsigned char)(col * 2)};
                entrada[fila * ANCHO + col] = p;
            }
        }

        // Bloques de 16x16 hilos y malla que cubre la imagen completa
        dim3 bloque(16, 16);
        dim3 malla((ANCHO + bloque.x - 1) / bloque.x, (ALTO + bloque.y - 1) / bloque.y);

        negativo<<<malla, bloque>>>(entrada, salida, ANCHO, ALTO);
        cudaDeviceSynchronize();

        Pixel e = entrada[20 * ANCHO + 10];
        Pixel s = salida[20 * ANCHO + 10];
        printf("Entrada:  R=%d G=%d B=%d\n", e.r, e.g, e.b);
        printf("Negativo: R=%d G=%d B=%d\n", s.r, s.g, s.b);

        cudaFree(entrada);
        cudaFree(salida);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Entrada:  R=20 G=60 B=30
    Negativo: R=235 G=195 B=225
    ```

Con bloques de $16 \times 16$ hilos, la imagen de $100 \times 70$ píxeles requiere una
malla de $7 \times 5$ bloques, es decir, $112 \times 80$ hilos, de modo que la guarda de
límites es imprescindible para los hilos sobrantes. Una suma de matrices elemento a
elemento sigue exactamente el mismo esquema, con dos entradas y la operación
`c[pos] = a[pos] + b[pos]`.

!!! warning "División entera al calcular la malla"

    Calcular la malla como `ancho / 16` trunca el resultado y deja sin procesar las
    columnas y filas sobrantes cuando las dimensiones no son múltiplos del tamaño de
    bloque. La división por exceso, `(ancho + 15) / 16`, combinada con la guarda de
    límites, funciona para cualquier tamaño.

!!! note "Estructuras de 3 bytes y relleno de filas"

    Una estructura de 3 bytes produce accesos no alineados que se fusionan peor que los
    de un `float` o un `int`, por lo que en imágenes grandes suele preferirse almacenar
    cada canal en un _array_ propio o añadir un cuarto byte de relleno. Además, el
    formato BMP (_Bitmap_), que almacena cada píxel en el orden `b, g, r` de la
    estructura anterior, rellena cada fila hasta un múltiplo de 4 bytes, de modo que el
    ancho en bytes de una fila puede no coincidir con `3 * ancho`.

### Operadores sobre vectores

A diferencia del operador _streaming_, que realiza varias operaciones por cada elemento
leído, el operador sobre vectores efectúa una sola. Su rendimiento queda por tanto
limitado por el ancho de banda de la memoria global y no por la capacidad de cálculo.
Cada iteración del bucle puede asignarse a un hilo distinto, lo que maximiza el
paralelismo y la escalabilidad al no existir comunicación entre iteraciones.

???+ example "Suma de vectores"

    ```c title="suma_vectores.c" linenums="1"
    #include <stdio.h>

    #define N (1 << 20)

    float a[N], b[N], c[N];

    void suma_vectores(void)
    {
        for (int i = 0; i < N; i++)
        {
            c[i] = a[i] + b[i];
        }
    }

    int main(void)
    {
        for (int i = 0; i < N; i++)
        {
            a[i] = 1.0f;
            b[i] = 2.0f;
        }

        suma_vectores();
        printf("c[0] = %.1f\n", c[0]);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    c[0] = 3.0
    ```

!!! note "Tamaño de los _arrays_ declarados de forma estática"

    Los tres _arrays_ del ejemplo se reservan de forma estática, por lo que su tamaño
    total forma parte del ejecutable. Con $N = 2^{20}$ ocupan 12 MiB, una cifra
    manejable. Elevar `N` a $2^{30}$ exigiría 12 GiB, que no caben en un ejecutable de
    reserva estática, de modo que para volúmenes grandes la reserva debe ser dinámica.

### Operadores patrón

Los operadores patrón (_stencil operators_) calculan cada elemento a partir de sus
vecinos. Las iteraciones externas deben serializarse debido a las dependencias entre
pasos temporales, pero el cálculo de cada elemento dentro de un mismo paso sí puede
paralelizarse. La carga computacional depende del número de iteraciones.

???+ example "Cálculo de un _stencil_"

    ```c title="calculo_stencil.c" linenums="1"
    #include <stdio.h>

    #define N 1024
    #define NITERS 100

    float in[N][N], out[N][N];

    void aplica_stencil(void)
    {
        for (int iter = 0; iter < NITERS; iter++)
        {
            for (int i = 1; i < N - 1; i++)
            {
                for (int j = 1; j < N - 1; j++)
                {
                    out[i][j] = 0.2 * (in[i][j] + in[i - 1][j] + in[i + 1][j] +
                                       in[i][j - 1] + in[i][j + 1]);
                }
            }

            for (int i = 1; i < N - 1; i++)
            {
                for (int j = 1; j < N - 1; j++)
                {
                    in[i][j] = out[i][j];
                }
            }
        }
    }

    int main(void)
    {
        // Un único punto caliente en el centro de la matriz
        in[N / 2][N / 2] = 1.0f;

        aplica_stencil();
        printf("in[N/2][N/2] = %.4f\n", in[N / 2][N / 2]);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    in[N/2][N/2] = 0.0040
    ```

El grado de paralelismo disponible en cada paso temporal está determinado por el tamaño
de la matriz bidimensional, esto es, $N^2$.

### Operadores de reducción

Aunque el código presenta dependencias entre iteraciones, el paralelismo puede
desplegarse mediante una estructura en árbol binario. El número de pasos necesarios es
$\lceil \log_2 N \rceil$, y en cada uno de ellos el grado de paralelismo se reduce a la
mitad hasta llegar a un único hilo. La suma secuencial de un vector es el punto de
partida.

???+ example "Reducción secuencial de un vector"

    ```c title="reduccion_secuencial.c" linenums="1"
    #include <stdio.h>

    #define N (1 << 20)

    float x[N];

    float reduce_suma(void)
    {
        float suma = 0;

        for (int i = 0; i < N; i++)
        {
            suma += x[i];
        }

        return suma;
    }

    int main(void)
    {
        for (int i = 0; i < N; i++)
        {
            x[i] = 1.0f;
        }

        printf("Suma: %.0f\n", reduce_suma());

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Suma: 1048576
    ```

#### Reducción en un bloque con memoria compartida

La versión paralela de la suma anterior comienza por la reducción dentro de un bloque.
Esta reducción en árbol se apoya en la **memoria compartida**, una zona de baja latencia
situada en cada multiprocesador. Se reserva con el calificador `__shared__`, y todos los
hilos de un bloque la ven, pero ningún otro bloque puede acceder a ella.

Para evitar leer valores que otro hilo todavía no ha escrito, los hilos se coordinan con
la barrera `__syncthreads()`, que detiene a cada hilo hasta que todos los del bloque la
han alcanzado. Como la barrera exige la participación de todo el bloque, no puede
situarse dentro de una condición que solo cumplan algunos hilos. El capítulo de
[CUDA en Python](section_2_cuda_python.md) describe estos mismos conceptos con Numba.

El algoritmo carga un valor por hilo en la memoria compartida y repite una operación de
suma por pasos. En cada paso, los hilos con índice menor que `salto` suman a su valor el
de la posición `tid + salto`, y `salto` se divide entre dos hasta llegar a 1. Con un
bloque de 8 hilos la secuencia es la siguiente:

| Paso | `salto` | Hilos activos | Operación                      |
| ---- | ------- | ------------- | ------------------------------ |
| 1    | 4       | 0 a 3         | `c[t] += c[t + 4]`             |
| 2    | 2       | 0 y 1         | `c[t] += c[t + 2]`             |
| 3    | 1       | 0             | `c[0] += c[1]`, resultado en 0 |

Como los hilos activos son siempre los de menor índice, los _warps_ completos quedan
activos o inactivos, y la divergencia solo aparece en los últimos pasos, cuando quedan
menos de 32 hilos. El tamaño de bloque debe ser una potencia de 2 para que la mitad sea
exacta en todos los pasos, y los hilos que no tengan dato aportan un cero, que es el
elemento neutro de la suma.

???+ example "Suma de un vector con varios bloques"

    La suma de un bloque se encapsula en una función de dispositivo reutilizable, y el
    _kernel_ la aplica a un tramo del vector, de modo que cada bloque produce una suma
    parcial. Un solo bloque basta mientras el vector no supere `HILOS` elementos. Para
    volúmenes mayores, los bloques no pueden comunicarse entre sí, de modo que cada uno
    deja una suma parcial y el proceso se repite sobre esas sumas hasta que queda un
    único valor. El número de pasadas es

    $$\lceil \log_{B} n \rceil,$$

    donde $n$ es el número de elementos y $B$ el tamaño de bloque. Con $n = 60\,000$ y
    $B = 1024$ bastan dos, que reducen 60 000 valores a 59 y estos a 1.

    ```c title="suma_varios_bloques.cu" linenums="1"
    #include <stdio.h>

    // Máximo de hilos por bloque admitido por la memoria compartida reservada
    #define HILOS 1024

    // Suma los valores aportados por los hilos del bloque (blockDim.x potencia de 2)
    __device__ float suma_del_bloque(float valor)
    {
        __shared__ float compartida[HILOS];
        int tid = threadIdx.x;

        compartida[tid] = valor;
        __syncthreads();

        for (int salto = blockDim.x / 2; salto > 0; salto >>= 1)
        {
            if (tid < salto)
            {
                compartida[tid] += compartida[tid + salto];
            }

            // Barrera tras cada paso para que el siguiente lea valores ya escritos
            __syncthreads();
        }

        return compartida[0];
    }

    // Cada bloque suma un tramo de 'entrada' y escribe su resultado en 'parciales'
    __global__ void reduce_suma_bloques(const float *entrada, float *parciales, int n)
    {
        int i = blockIdx.x * blockDim.x + threadIdx.x;

        // Los hilos sin dato aportan el elemento neutro de la suma
        float valor = (i < n) ? entrada[i] : 0.0f;
        float total = suma_del_bloque(valor);

        if (threadIdx.x == 0)
        {
            parciales[blockIdx.x] = total;
        }
    }

    // Reduce 'restantes' valores hasta uno solo y devuelve el array que lo contiene.
    // Alterna los arrays de entrada y salida porque no se debe leer y escribir sobre el
    // mismo array, ya que un bloque podría sobrescribir datos que otro aún no ha leído
    float *reduce_en_gpu(float *datos, float *aux, int restantes)
    {
        while (restantes > 1)
        {
            int bloques = (restantes + HILOS - 1) / HILOS;

            reduce_suma_bloques<<<bloques, HILOS>>>(datos, aux, restantes);

            float *temporal = datos;
            datos = aux;
            aux = temporal;
            restantes = bloques;
        }

        return datos;
    }

    int main(void)
    {
        int n = 60000;
        int bloques = (n + HILOS - 1) / HILOS;
        float *datos, *aux;

        cudaMallocManaged(&datos, n * sizeof(float));
        cudaMallocManaged(&aux, bloques * sizeof(float));

        for (int i = 0; i < n; i++)
        {
            datos[i] = i % 10;
        }

        float *resultado = reduce_en_gpu(datos, aux, n);
        cudaDeviceSynchronize();

        printf("Suma en GPU: %.0f\n", resultado[0]);

        cudaFree(datos);
        cudaFree(aux);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Suma en GPU: 270000
    ```

!!! warning "Comparación de resultados en coma flotante"

    La suma en árbol agrupa los sumandos de forma distinta a un bucle secuencial, y la
    suma en coma flotante no es asociativa. Con datos reales el resultado puede diferir
    en los últimos dígitos, de modo que la verificación debe hacerse con una tolerancia
    y no con `==`. En el ejemplo el resultado es exacto porque los valores son enteros
    y las sumas son inferiores a $2^{24}$, el límite hasta el que un `float` representa
    enteros sin pérdida.

Existen alternativas con menos pasadas. La más simple es que el hilo 0 de cada bloque
sume su resultado parcial a un acumulador global con `atomicAdd()`, operación atómica
que se describe en el apartado de histogramas y que requiere un solo lanzamiento a costa
de un orden de suma no determinista. Otra opción es sustituir los últimos pasos de la
reducción por instrucciones de intercambio dentro del _warp_, como `__shfl_down_sync()`,
que evitan la memoria compartida y las barreras.

#### Producto escalar con un _kernel_ fusionado

El producto escalar de dos vectores combina un operador _streaming_ y una reducción. La
versión directa lanza primero un _kernel_ que multiplica elemento a elemento y escribe
el vector intermedio en memoria global, y después otro que lo reduce. Fusionar ambos
pasos elimina esa escritura y la lectura posterior, ya que el producto se calcula en un
registro del hilo y entra directamente en la reducción del bloque.

???+ example "Producto escalar con multiplicación y reducción en un solo _kernel_"

    Para que el programa se ejecute por sí solo incluye de nuevo las funciones de la
    reducción anterior. Lo único nuevo es el primer lanzamiento, que multiplica y reduce
    por bloques, y las pasadas restantes reutilizan `reduce_en_gpu()`.

    ```c title="producto_escalar_multiplicacion_reduccion.cu" linenums="1"
    #include <stdio.h>

    // Máximo de hilos por bloque admitido por la memoria compartida reservada
    #define HILOS 1024

    // Suma los valores aportados por los hilos del bloque (blockDim.x potencia de 2)
    __device__ float suma_del_bloque(float valor)
    {
        __shared__ float compartida[HILOS];
        int tid = threadIdx.x;

        compartida[tid] = valor;
        __syncthreads();

        for (int salto = blockDim.x / 2; salto > 0; salto >>= 1)
        {
            if (tid < salto)
            {
                compartida[tid] += compartida[tid + salto];
            }

            // Barrera tras cada paso para que el siguiente lea valores ya escritos
            __syncthreads();
        }

        return compartida[0];
    }

    // Cada bloque suma un tramo de 'entrada' y escribe su resultado en 'parciales'
    __global__ void reduce_suma_bloques(const float *entrada, float *parciales, int n)
    {
        int i = blockIdx.x * blockDim.x + threadIdx.x;

        // Los hilos sin dato aportan el elemento neutro de la suma
        float valor = (i < n) ? entrada[i] : 0.0f;
        float total = suma_del_bloque(valor);

        if (threadIdx.x == 0)
        {
            parciales[blockIdx.x] = total;
        }
    }

    // Reduce 'restantes' valores hasta uno solo y devuelve el array que lo contiene.
    // Alterna los arrays de entrada y salida porque no se debe leer y escribir sobre el
    // mismo array, ya que un bloque podría sobrescribir datos que otro aún no ha leído
    float *reduce_en_gpu(float *datos, float *aux, int restantes)
    {
        while (restantes > 1)
        {
            int bloques = (restantes + HILOS - 1) / HILOS;

            reduce_suma_bloques<<<bloques, HILOS>>>(datos, aux, restantes);

            float *temporal = datos;
            datos = aux;
            aux = temporal;
            restantes = bloques;
        }

        return datos;
    }

    // Cada bloque multiplica un tramo de a y b y deja la suma de los productos
    __global__ void producto_escalar_parcial(const float *a, const float *b,
                                             float *parciales, int n)
    {
        int i = blockIdx.x * blockDim.x + threadIdx.x;

        float producto = (i < n) ? a[i] * b[i] : 0.0f;
        float total = suma_del_bloque(producto);

        if (threadIdx.x == 0)
        {
            parciales[blockIdx.x] = total;
        }
    }

    // Producto escalar completo de dos vectores de n elementos accesibles desde la GPU
    float producto_escalar(const float *a, const float *b, int n)
    {
        int bloques = (n + HILOS - 1) / HILOS;
        float *parciales, *aux;

        cudaMallocManaged(&parciales, bloques * sizeof(float));
        cudaMallocManaged(&aux, bloques * sizeof(float));

        producto_escalar_parcial<<<bloques, HILOS>>>(a, b, parciales, n);

        float *resultado = reduce_en_gpu(parciales, aux, bloques);
        cudaDeviceSynchronize();

        // El valor se copia antes de liberar los arrays temporales
        float valor = resultado[0];
        cudaFree(parciales);
        cudaFree(aux);

        return valor;
    }

    int main(void)
    {
        int n = 60000;
        float *a, *b;

        cudaMallocManaged(&a, n * sizeof(float));
        cudaMallocManaged(&b, n * sizeof(float));

        for (int i = 0; i < n; i++)
        {
            a[i] = i % 10;
            b[i] = 2.0f;
        }

        printf("Producto escalar: %.0f\n", producto_escalar(a, b, n));

        cudaFree(a);
        cudaFree(b);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Producto escalar: 540000
    ```

Este producto escalar es, además, la operación que se repite en cada muestra de una
convolución discreta, que se aborda tras los histogramas.

### Histogramas

Los histogramas constituyen un patrón en el que los bucles presentan dependencias en la
escritura, ya que varios hilos pueden incrementar la misma posición del histograma. Las
lecturas, en cambio, pueden realizarse en paralelo si se asignan a hilos distintos.

???+ example "Cálculo de un histograma"

    ```c title="calculo_histograma.c" linenums="1"
    #include <stdio.h>

    #define N 1024
    #define NBINS 256

    unsigned int histo[NBINS];
    unsigned char image[N][N];

    void calcula_histograma(void)
    {
        for (int i = 0; i < NBINS; i++)
        {
            histo[i] = 0;
        }

        for (int i = 0; i < N; i++)
        {
            for (int j = 0; j < N; j++)
            {
                histo[image[i][j]]++;
            }
        }
    }

    int main(void)
    {
        // Imagen sintética en la que cada nivel de gris aparece el mismo número de veces
        for (int i = 0; i < N; i++)
        {
            for (int j = 0; j < N; j++)
            {
                image[i][j] = (i + j) % NBINS;
            }
        }

        calcula_histograma();
        printf("histo[0] = %u\nhisto[255] = %u\n", histo[0], histo[255]);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    histo[0] = 4096
    histo[255] = 4096
    ```

La versión paralela no puede utilizar el incremento habitual, porque dos hilos que
procesen píxeles del mismo nivel leerían el mismo valor y escribirían el mismo
resultado, con lo que una de las dos cuentas se perdería. Para evitarlo, CUDA
proporciona operaciones atómicas que resuelven la lectura, la modificación y la
escritura como una unidad indivisible. La forma adecuada de incrementar el contador es
`atomicAdd(&histo[image[i][j]], 1)`, que recibe la dirección de la posición a modificar
y el valor que se le suma.

Las características de cada patrón determinan cuánto se acelera en la GPU. El operador
_streaming_ es el que mejor se adapta, el operador sobre vectores queda limitado por el
ancho de banda de la memoria global, el operador patrón es el que más partido saca de la
memoria compartida, el operador de reducción requiere una mayor intervención del
programador y el histograma es el más difícil de implementar con eficiencia. La tabla
resume sus magnitudes para una entrada de $N$ elementos.

| Característica              | _Streaming_ | Sobre vectores | Patrón (_stencil_) | Reducción | Histograma       |
| --------------------------- | ----------- | -------------- | ------------------ | --------- | ---------------- |
| Tamaño de la entrada        | $3N$        | $2N$           | $N^2$              | $N$       | $N^2$            |
| Tamaño de la salida         | $N$         | $N$            | $N^2$              | 1         | Número de _bins_ |
| Carga computacional         | Baja        | Baja           | Alta               | Baja      | Alta             |
| Reutilización de datos      | Ninguna     | Ninguna        | Alta               | Baja      | Baja             |
| Aceleración estimada en GPU | Alta        | Alta           | Media              | Baja      | Baja             |

### Convolución discreta y filtros FIR

Los operadores patrón y de reducción se combinan en la **convolución discreta**, la
operación en la que se basan los filtros de señal. Un filtro de respuesta finita al
impulso (_Finite Impulse Response_, FIR) calcula cada muestra de salida como una suma
ponderada de las $M$ muestras de entrada más recientes:

$$y\lbrack n\rbrack = \sum_{k=0}^{M-1} h\lbrack k\rbrack \, x\lbrack n-k\rbrack.$$

En esta expresión, $x$ es la señal de entrada, $h$ el vector de $M$ coeficientes del
filtro, $y$ la señal filtrada y $n$ el índice de la muestra de salida. Las muestras
anteriores al inicio de la señal, con índice negativo, se consideran nulas, de modo que
las primeras $M-1$ salidas usan una ventana incompleta. Cada salida es el producto
escalar de los coeficientes con una ventana de la entrada, y ninguna depende de otra
salida, por lo que existen dos estrategias de paralelización.

La primera asigna un hilo a cada muestra de salida y recorre los coeficientes con un
bucle. Es la más eficiente cuando hay muchas muestras, porque los hilos consecutivos de
un _warp_ leen posiciones contiguas de la señal y el mismo coeficiente en cada
iteración.

Esa lectura uniforme encaja con la **memoria constante**, un espacio de solo lectura
para los _kernels_ con una capacidad total de 64 KiB. Se declara con `__constant__`, se
rellena desde el _host_ con `cudaMemcpyToSymbol()` y cada multiprocesador accede a ella
a través de una caché dedicada. Cuando todos los hilos de un _warp_ leen la misma
dirección, el valor se difunde (_broadcast_) en una sola transacción. Si leen
direcciones distintas, los accesos se serializan.

???+ example "Filtro FIR con un hilo por muestra y coeficientes en memoria constante"

    El filtro es una media móvil de 64 coeficientes iguales y la señal de entrada es
    constante, lo que permite anticipar la salida, que crece de forma lineal mientras la
    ventana se llena y se estabiliza en el valor de la señal. Un único lanzamiento
    cubre todas las muestras.

    ```c title="filtro_fir_hilo_muestra.cu" linenums="1"
    #include <stdio.h>

    #define NUM_COEFICIENTES 64
    #define N (1 << 16)

    // Coeficientes del filtro en memoria constante
    __constant__ float coeficientes[NUM_COEFICIENTES];

    __global__ void filtro_fir(const float *x, float *y, int n)
    {
        int muestra = blockIdx.x * blockDim.x + threadIdx.x;

        if (muestra < n)
        {
            float acumulado = 0.0f;

            for (int k = 0; k < NUM_COEFICIENTES; k++)
            {
                // Las muestras anteriores al inicio de la señal se consideran nulas
                int j = muestra - k;
                if (j >= 0)
                {
                    acumulado += coeficientes[k] * x[j];
                }
            }

            y[muestra] = acumulado;
        }
    }

    int main(void)
    {
        float h[NUM_COEFICIENTES];
        float *x, *y;
        cudaMallocManaged(&x, N * sizeof(float));
        cudaMallocManaged(&y, N * sizeof(float));

        for (int k = 0; k < NUM_COEFICIENTES; k++)
        {
            h[k] = 1.0f / NUM_COEFICIENTES;
        }
        for (int i = 0; i < N; i++)
        {
            x[i] = 64.0f;
        }

        // Copia de los coeficientes del host a la memoria constante del dispositivo
        cudaMemcpyToSymbol(coeficientes, h, sizeof(h));

        int hilos = 256;
        int bloques = (N + hilos - 1) / hilos;
        filtro_fir<<<bloques, hilos>>>(x, y, N);
        cudaDeviceSynchronize();

        printf("y[0] = %.1f\ny[9] = %.1f\ny[1000] = %.1f\n", y[0], y[9], y[1000]);

        cudaFree(x);
        cudaFree(y);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    y[0] = 1.0
    y[9] = 10.0
    y[1000] = 64.0
    ```

La segunda estrategia dedica un bloque completo a cada muestra de salida, con un hilo
por coeficiente. Cada hilo calcula un producto y la suma de todos se obtiene con la
reducción en un bloque descrita antes. Resulta adecuada cuando el filtro tiene muchos
coeficientes, hasta el máximo de hilos por bloque, y las muestras son pocas, porque
aprovecha el paralelismo dentro de cada salida. A cambio, los hilos de un _warp_ leen
coeficientes distintos y la memoria constante pierde su ventaja de difusión. Requiere
que `NUM_COEFICIENTES` sea una potencia de 2 por la restricción de la reducción.

???+ example "Filtro FIR por bloque"

    El programa usa el mismo filtro y la misma señal que el anterior, por lo que la
    salida coincide. Un bloque calcula cada muestra de salida y un hilo cada
    coeficiente.

    ```c title="filtro_fir_bloque.cu" linenums="1"
    #include <stdio.h>

    #define NUM_COEFICIENTES 64
    #define N 1024

    // Coeficientes del filtro en memoria constante
    __constant__ float coeficientes[NUM_COEFICIENTES];

    // Suma los valores aportados por los hilos del bloque (blockDim.x potencia de 2)
    __device__ float suma_del_bloque(float valor)
    {
        __shared__ float compartida[NUM_COEFICIENTES];
        int tid = threadIdx.x;

        compartida[tid] = valor;
        __syncthreads();

        for (int salto = blockDim.x / 2; salto > 0; salto >>= 1)
        {
            if (tid < salto)
            {
                compartida[tid] += compartida[tid + salto];
            }
            __syncthreads();
        }

        return compartida[0];
    }

    // Un bloque por muestra de salida y un hilo por coeficiente
    __global__ void filtro_fir_por_bloque(const float *x, float *y)
    {
        int muestra = blockIdx.x;
        int k = threadIdx.x;
        int j = muestra - k;

        float producto = (j >= 0) ? coeficientes[k] * x[j] : 0.0f;
        float total = suma_del_bloque(producto);

        if (k == 0)
        {
            y[muestra] = total;
        }
    }

    int main(void)
    {
        float h[NUM_COEFICIENTES];
        float *x, *y;
        cudaMallocManaged(&x, N * sizeof(float));
        cudaMallocManaged(&y, N * sizeof(float));

        for (int k = 0; k < NUM_COEFICIENTES; k++)
        {
            h[k] = 1.0f / NUM_COEFICIENTES;
        }
        for (int i = 0; i < N; i++)
        {
            x[i] = 64.0f;
        }

        cudaMemcpyToSymbol(coeficientes, h, sizeof(h));

        filtro_fir_por_bloque<<<N, NUM_COEFICIENTES>>>(x, y);
        cudaDeviceSynchronize();

        printf("y[0] = %.1f\ny[9] = %.1f\ny[1000] = %.1f\n", y[0], y[9], y[1000]);

        cudaFree(x);
        cudaFree(y);

        return 0;
    }
    ```

    ```plaintext title="Salida esperada" linenums="1"
    y[0] = 1.0
    y[9] = 10.0
    y[1000] = 64.0
    ```

!!! tip "Un lanzamiento para todas las muestras"

    Es habitual escribir el filtrado como un bucle del _host_ que lanza un _kernel_ por
    cada muestra. Cada lanzamiento tiene un coste fijo de varios microsegundos, que en
    una señal de miles de muestras supera con creces el tiempo de cálculo. Tanto la
    malla de bloques de la segunda estrategia como el reparto de muestras entre hilos de
    la primera lanzan el filtrado completo una sola vez.

## Perfilado de aplicaciones

NVIDIA recomienda abordar la optimización mediante el ciclo **APOD** (_Assess,
Parallelize, Optimize, Deploy_), que aplica las mejoras de forma incremental al evaluar
dónde está el cuello de botella, paralelizar esa parte, optimizar la implementación
resultante y desplegarla antes de abordar el siguiente punto caliente. El perfilado es
la herramienta que sustenta la primera y la tercera fase.

El perfilador `nsys`, incluido en NVIDIA Nsight Systems, permite analizar el rendimiento
de las aplicaciones CUDA. Se ejecuta con el siguiente comando.

???+ example "Perfilado con Nsight Systems"

    ```bash title="Terminal" linenums="1"
    nsys profile --stats=true ./nombre_del_ejecutable
    ```

Entre la información que proporciona se encuentra el tiempo medio de ejecución del
_kernel_, lo que resulta útil para comparar distintas configuraciones de bloques e hilos
y determinar la distribución más adecuada para un problema concreto. Devuelve además la
actividad de la memoria unificada y genera un informe que puede abrirse en la interfaz
gráfica de Nsight Systems para su inspección detallada.

El uso de `nsys` responde a un proceso iterativo, donde cada medición orienta la
siguiente modificación del código, como muestra el diagrama.

```mermaid
flowchart LR
    A["Código"] --> B["Compilar (nvcc)"]
    B --> C["Perfilar (nsys)"]
    C -->|Cambios en el código| A
```

!!! tip "Optimización de la configuración de ejecución"

    Para un volumen de datos de $2^{25}$ elementos y un máximo de 1024 hilos por bloque,
    se necesitan $2^{25} / 1024 = 32\,768$ bloques para cubrir todos los elementos.
    Consultar el número de multiprocesadores disponibles con `cudaDeviceProp` y
    contrastar varias configuraciones con `nsys` permite encontrar la combinación óptima
    de forma empírica. El rendimiento mejora cuando el número de bloques es múltiplo del
    número de multiprocesadores de la GPU, puesto que el reparto resulta equilibrado y
    ningún multiprocesador queda inactivo en la última tanda.

El capítulo de [CUDA en Python](section_2_cuda_python.md) aborda los mismos conceptos
con Numba y CuPy, donde muchas de estas decisiones se expresan de forma más concisa sin
dejar de estar presentes.
