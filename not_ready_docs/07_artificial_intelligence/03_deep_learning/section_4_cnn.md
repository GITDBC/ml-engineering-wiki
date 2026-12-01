---
authors: Daniel Bazo Correa
description: Redes neuronales convolucionales y procesamiento de imágenes.
title: Redes convolucionales
---

!!! warning "Contenido sin revisar"

    El contenido de esta página no ha sido revisado ni corregido, por lo que puede
    estar incompleto, contener errores o presentar información desactualizada. Además,
    es posible que esté desordenado, carezca de una estructura clara o incluya notas
    copiadas directamente.

Este capítulo presenta las redes neuronales convolucionales, su inspiración biológica,
los componentes fundamentales de la convolución, las arquitecturas más relevantes, los
mecanismos de atención y las técnicas de interpretabilidad.

## Procesamiento visual humano y su analogía con las redes convolucionales

El procesamiento visual humano es un proceso jerárquico que transforma la información
lumínica captada por los ojos en representaciones visuales complejas y significativas.
La luz ingresa al ojo a través de la córnea y atraviesa el cristalino, que actúa como
una lente convexa proyectando la imagen invertida sobre la retina. En la retina, los
fotorreceptores (conos y bastones) convierten la energía lumínica en señales eléctricas,
iniciando la codificación neuronal de la información visual.

Estas señales se transmiten por el nervio óptico hasta el quiasma óptico, donde ocurre
un cruce parcial de la información visual que permite la percepción binocular y
contribuye a la percepción de profundidad. Posteriormente, las señales continúan hasta
el núcleo geniculado lateral (LGN) del tálamo, que funciona como estación de relevo y
organiza la información entrante. Desde el LGN, las señales se transmiten hacia la
corteza visual primaria (V1), localizada en el lóbulo occipital, que se organiza de
manera retinotópica.

En la corteza visual primaria se distinguen tres tipos principales de células. Las
células simples responden a bordes con orientación específica. Las células complejas
detectan bordes o movimientos en rangos más amplios. Las células hipercomplejas
reaccionan ante combinaciones más sofisticadas, como esquinas o terminaciones de líneas.
El procesamiento continúa en áreas corticales posteriores (V2, V4, IT), donde se
analizan características más complejas, incluyendo texturas, formas tridimensionales,
rostros y objetos completos.

Las redes neuronales convolucionales, también conocidas como **_Convolutional Neural
Networks_ (CNNs)**, son modelos computacionales diseñados para procesar datos visuales
de manera eficiente, inspirados directamente en esta arquitectura del sistema visual
humano:

| Sistema Visual Humano                      | Redes Convolucionales (CNNs)                                     |
| ------------------------------------------ | ---------------------------------------------------------------- |
| Retina                                     | Imagen de entrada                                                |
| Nervio óptico / Quiasma óptico             | Preprocesamiento y alineación de la información visual           |
| LGN (núcleo geniculado lateral)            | División en canales o filtros por tipo de característica         |
| Corteza visual (V1, V2, V4, IT)            | Capas convolucionales jerárquicas                                |
| Células simples, complejas, hipercomplejas | Filtros convolucionales de bajo, medio y alto nivel              |
| Campos receptivos                          | Regiones locales (_receptive fields_) de los filtros (_kernels_) |
| Percepción jerárquica                      | Aprendizaje progresivo de características visuales               |

## Campo receptivo y jerarquía de procesamiento

El **campo receptivo** se define como la región del campo visual (o de la entrada) que
influye directamente en la actividad de una neurona específica. En las etapas iniciales
del procesamiento, los campos receptivos son pequeños y especializados en detectar
patrones simples. A medida que se avanza jerárquicamente, los campos receptivos se
expanden y se vuelven más complejos, integrando información de múltiples regiones para
formar representaciones más abstractas y globales.

En las redes convolucionales, el campo receptivo se puede simular definiendo ceros en
las matrices de pesos para aquellas regiones de píxeles que se encuentran fuera de la
zona de interés. Cada píxel tiene una relación con sus vecinos que puede representarse
como un grafo completamente conectado, donde la importancia de cada conexión depende de
la distancia entre los píxeles. Al colocar un cero en la matriz de pesos, se elimina la
influencia de un píxel vecino sobre el píxel evaluado. El campo receptivo crece
linealmente con el número de capas convolucionales, lo que motiva la noción de
**localidad**: aunque una sola capa está limitada por el tamaño del _kernel_, una pila
suficientemente grande de capas convolucionales resulta en un campo receptivo global.

<figure markdown="span">
  ![Jerarquía de características en una CNN](../../assets/img/docs/deep_learning/dl-cnn-feature-hierarchy.svg)
  <figcaption>Jerarquía de características que aprenden las capas de una red convolucional: bordes en las primeras capas, esquinas y texturas en las intermedias y partes de objetos en las profundas.</figcaption>
</figure>

## Conceptos fundamentales de la convolución

La visión computacional constituye uno de los campos más dinámicos de la inteligencia
artificial, con aplicaciones que abarcan desde la conducción autónoma hasta el
reconocimiento facial, la clasificación automática de imágenes y la segmentación de
objetos. Las redes convolucionales pueden trabajar con datos secuenciales de cualquier
tipo, aprovechando dos características fundamentales: la **capacidad de localización** y
el **compartimiento de parámetros**. Estas propiedades confieren a la operación de
convolución cierta invariancia a la traslación de la ventana (el propio _kernel_ o
filtro), aunque en la práctica esta propiedad se rompe cuando se combinan con otras
operaciones como mecanismos de _pooling_.

El principio subyacente que permite la transferencia de conocimiento entre dominios es
la existencia de una estructura espacio-temporal en los datos. En el caso de las
imágenes, esta estructura se refleja en la disposición relativa de los píxeles. Si se
logra transformar otros tipos de datos en representaciones visuales que conserven dicha
organización, es posible aplicar arquitecturas convolucionales de manera eficaz. Un
ejemplo de este enfoque se observa en la conversión de series temporales en imágenes
mediante técnicas como los _Gramian Angular Fields_, o en la transformación de señales
de audio en espectrogramas de tipo _Mel_.

El principal desafío al trabajar con imágenes radica en la elevada cantidad de
información que contienen. Una imagen en color de 64 × 64 píxeles con tres canales de
color requiere **12288 entradas** para la red neuronal. Introducir directamente esta
cantidad de datos en una arquitectura densa obligaría a disponer de capas iniciales con
decenas de miles de neuronas, lo que genera un coste computacional muy alto y un elevado
riesgo de sobreajuste.

La solución a este problema se encuentra en la operación de **convolución**. Este
procedimiento aplica filtros, también denominados _kernels_, que recorren la imagen en
busca de patrones característicos como bordes, esquinas o texturas. El resultado de cada
aplicación es un **mapa de características** (_activation map_), que cuantifica la
presencia del patrón detectado en diferentes regiones de la imagen. Desde el punto de
vista del procesamiento de señales, esta operación corresponde a un filtrado mediante
filtros de respuesta finita al impulso (FIR), implementado a través de una convolución
discreta. A diferencia de los filtros clásicos diseñados manualmente (como Sobel o
Scharr), los filtros de las redes convolucionales se inicializan aleatoriamente y se
entrenan mediante descenso del gradiente, lo que permite al modelo descubrir patrones
mucho más complejos y adaptados a la tarea específica.

Una propiedad fundamental de este mecanismo es la **invariancia al desplazamiento**, que
permite reconocer un mismo patrón independientemente de su ubicación. Esta invariancia
se origina gracias al compartimiento de pesos entre los diferentes filtros: lo que se
aprende en una parte de la imagen se traslada a otra parte. No obstante, esta propiedad
se manifiesta de manera estricta únicamente cuando la convolución se realiza con un
tamaño de paso igual a uno, y puede perderse parcialmente al introducir variaciones como
_stride_, _padding_ o capas densas posteriores.

A medida que la información avanza a través de las capas convolucionales, el tamaño
espacial de las representaciones disminuye mientras que el número de canales se
incrementa. Este proceso permite capturar progresivamente patrones de mayor nivel de
abstracción. En las imágenes, la influencia de un píxel sobre sus vecinos suele
reducirse con el incremento de la distancia, lo que implica que a mayor distancia entre
píxeles, menor correlación existe entre ellos. Esta propiedad de **localidad** es
fundamental en mecanismos modernos como la atención, que evalúan la importancia de los
píxeles vecinos para obtener un mejor entendimiento de la semántica de la imagen.

Las capas convolucionales no dependen del tamaño de la imagen de entrada, sino del
tamaño del filtro y del número de canales utilizados. Sin embargo, en la práctica
resulta complicado procesar tensores de tamaños variables en un mismo lote, y además
pueden surgir problemas como el olvido catastrófico, ya que entrenar con distribuciones
de datos de tamaños muy diferentes altera las relaciones entre píxeles vecinos y las
componentes de alta frecuencia.

## Componentes de una capa convolucional

El uso de convoluciones en redes neuronales introduce una serie de elementos esenciales.
El **relleno (_padding_)** consiste en añadir bordes artificiales alrededor de la imagen
para evitar la pérdida de información en los márgenes y mantener las dimensiones
originales de la entrada. El **desplazamiento (_stride_)** define el número de píxeles
que el filtro avanza en cada paso al recorrer la imagen. Un valor mayor reduce las
dimensiones de la salida y disminuye el número de cálculos necesarios. Cuando el tamaño
del _stride_ coincide con el del filtro, el proceso es equivalente a dividir la imagen
en fragmentos independientes (_patches_), concepto que ha dado lugar a arquitecturas
avanzadas basadas en _Transformers_, como **ViT** (_Vision Transformer_), donde cada
submatriz de la imagen se convierte en un _token_ que el modelo procesa.

En el caso de imágenes en color, los filtros se extienden a tres dimensiones para
recorrer simultáneamente los canales rojo, verde y azul. El número de parámetros de una
capa convolucional depende únicamente del tamaño y la cantidad de filtros, y no de las
dimensiones de la imagen de entrada. Por ejemplo, una capa con 10 filtros de 3 × 3 × 3
requiere solo 280 parámetros, cifra muy reducida frente a los millones de conexiones que
implicaría una arquitectura densa equivalente.

Las convoluciones resultan efectivas por dos motivos principales: permiten una
**reducción drástica del número de parámetros** y implementan la **compartición de
parámetros**, ya que un patrón aprendido en una región de la imagen puede aplicarse en
cualquier otra.

Tras la convolución, suele aplicarse una etapa de **agrupamiento (_pooling_)**,
destinada a reducir las dimensiones intermedias y aportar robustez frente a pequeñas
variaciones espaciales. La técnica más extendida es el **_max pooling_**, que selecciona
el valor máximo dentro de cada región, priorizando la detección de la presencia de una
característica por encima de su ubicación exacta. Otra variante frecuente es el
**_average pooling_**, que sustituye cada región por el valor promedio de sus elementos.
Los mecanismos de _pooling_ global destruyen la información espacial, por lo que se
implementan técnicas parciales como el _max pooling_ con ventanas de 2 × 2, que permite
reducir la resolución espacial a la mitad manteniendo el número de canales intacto.

En la gran mayoría de arquitecturas modernas basadas en convolución, ya no se utilizan
capas densas finales con aplanamiento de tensores. En su lugar, se emplea **_Global
Average Pooling_**, que consiste en calcular el promedio global de los valores de cada
mapa de características, obteniendo un único valor por canal. Este mecanismo es
invariante a los desplazamientos, preserva la información espacial, y reduce
significativamente la cantidad de parámetros en comparación con el aplanamiento seguido
de capas densas. Sin embargo, la agregación uniforme del _Global Average Pooling_ puede
generar una geometría pobre en las representaciones embebidas del modelo.

La arquitectura típica de una red convolucional se divide en dos partes: el
**_backbone_** (esqueleto del modelo), que utiliza capas convolucionales para extraer
características de los datos de entrada, y la **cabeza** (_head_), que emplea las capas
finales para realizar la tarea específica (clasificación, regresión, etc.).

<figure markdown="span">
  ![Estructura de una red convolucional](../../assets/img/docs/deep_learning/dl-cnn-architecture.svg)
  <figcaption>Estructura de una red convolucional: el _backbone_ alterna convoluciones con ReLU y capas de _pooling_ para extraer características, y la cabeza de clasificación produce las puntuaciones de cada clase.</figcaption>
</figure>

En PyTorch, un tensor de imágenes sigue el orden NCHW: (lote, canales, alto, ancho). Una
red convolucional pequeña encadena bloques de convolución, activación y _max pooling_ y
termina con un _Global Average Pooling_ y una capa lineal como cabeza.

???+ example "Formas y parámetros de una CNN pequeña"

    El ejemplo imprime la forma del tensor tras cada capa para un lote sintético de 8
    imágenes RGB de 32 × 32 píxeles y cuenta los parámetros de la primera convolución.

    ```python title="formas_parametros_cnn_pequena.py" linenums="1"
    import torch
    from torch import nn


    def mostrar_formas(modelo: nn.Sequential, x: torch.Tensor) -> None:
        """Imprime la forma del tensor tras cada capa de un modelo secuencial.

        Args:
            modelo: Modelo formado por una secuencia de capas.
            x: Lote de entrada con forma (lote, canales, alto, ancho).
        """
        print(f"{'Entrada':<18}{tuple(x.shape)}")
        for capa in modelo:
            x = capa(x)
            print(f"{type(capa).__name__:<18}{tuple(x.shape)}")


    torch.manual_seed(0)

    # Bloques de convolución, activación y agrupamiento seguidos de la cabeza
    modelo = nn.Sequential(
        nn.Conv2d(3, 10, kernel_size=3, padding=1),
        nn.ReLU(),
        nn.MaxPool2d(2),
        nn.Conv2d(10, 20, kernel_size=3, padding=1),
        nn.ReLU(),
        nn.MaxPool2d(2),
        nn.AdaptiveAvgPool2d(1),
        nn.Flatten(),
        nn.Linear(20, 5),
    )

    # Lote sintético de 8 imágenes RGB de 32 x 32 píxeles
    mostrar_formas(modelo, torch.randn(8, 3, 32, 32))

    # Parámetros de la primera capa: 10 filtros de 3 x 3 x 3 más 10 sesgos
    n_parametros = sum(p.numel() for p in modelo[0].parameters())
    print(f"Parámetros de la primera capa: {n_parametros}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Entrada           (8, 3, 32, 32)
    Conv2d            (8, 10, 32, 32)
    ReLU              (8, 10, 32, 32)
    MaxPool2d         (8, 10, 16, 16)
    Conv2d            (8, 20, 16, 16)
    ReLU              (8, 20, 16, 16)
    MaxPool2d         (8, 20, 8, 8)
    AdaptiveAvgPool2d (8, 20, 1, 1)
    Flatten           (8, 20)
    Linear            (8, 5)
    Parámetros de la primera capa: 280
    ```

    El relleno de 1 con filtros de 3 × 3 conserva el tamaño espacial, cada _max pooling_
    de 2 × 2 lo reduce a la mitad y el _Global Average Pooling_ deja un valor por canal.
    Los 280 parámetros de la primera capa corresponden a 10 filtros de 3 × 3 × 3 más un
    sesgo por filtro, es decir, 10 · 27 + 10.

## Tipos de operaciones convolucionales

Existen variantes especializadas de la convolución que permiten optimizar el
procesamiento:

- **Convolución 1×1 (_pointwise convolution_)**: Actualiza la representación de cada
  píxel mediante una combinación ponderada de sus canales, sin considerar los píxeles
  vecinos. Resulta útil para modificar la dimensión de canales.
- **Convolución en profundidad (_depthwise convolution_)**: Combina píxeles en un
  vecindario pequeño, pero procesando cada canal de manera independiente. Puede
  generalizarse considerando grupos de canales (_groupwise convolution_).
- **Convolución separable en profundidad (_depthwise separable convolution_)**: Alterna
  convoluciones 1×1 (para mezclar canales) y convoluciones en profundidad (para mezclar
  píxeles). Es común en CNNs diseñadas para dispositivos de bajo consumo, como
  MobileNet.

## Evolución de las arquitecturas

Las redes **VGG** (2014) demostraron que la profundidad con filtros pequeños resulta más
eficiente que los filtros grandes. Dos convoluciones $3 \times 3$ consecutivas cubren el
mismo campo receptivo que una de $5 \times 5$, pero con $18C^2$ parámetros en lugar de
$25C^2$ para $C$ canales de entrada y de salida, y añaden una no linealidad más. VGG-16
apila 13 capas convolucionales de $3 \times 3$ y tres capas densas, con unos 138
millones de parámetros, la mayoría en las capas densas.

El incremento en la profundidad de las redes neuronales ha permitido avances
significativos en la visión computacional. Sin embargo, a partir de cierto punto, el
rendimiento no mejora sino que se degrada, debido a fenómenos como la desaparición o
explosión de gradientes.

La solución a este desafío surgió con las **redes residuales (ResNet)**, que incorporan
**conexiones de atajo (_skip connections_)** que transmiten directamente las
activaciones de una capa hacia otra más profunda. Cada bloque residual no aprende una
transformación completa, sino la diferencia (_residuo_) entre la entrada y la salida
esperada. Las redes residuales pueden verse como la suma de múltiples caminos donde la
entrada permanece sin alterar a la par que recibe transformaciones o combinaciones de
múltiples transformaciones. El número de caminos crece exponencialmente con el número de
bloques residuales, y estos caminos pueden interpretarse como pequeños modelos que
comparten información entre sí mediante _weight-sharing_. Desde una perspectiva
neurocientífica, este mecanismo recuerda a la organización de la **columna cortical**,
que se estructura en seis niveles jerárquicos: desde las capas superiores de reconexión
con pocas neuronas, pasando por las capas intermedias de procesamiento y las capas que
reciben información sensorial directa, hasta las capas inferiores que almacenan
información espacial y de posición. El salto de información desde las capas inferiores
(nivel 6) hacia las capas superiores (niveles 2 y 3) constituye una analogía biológica
directa de las _skip connections_ empleadas en las redes residuales.

Otra innovación relevante fue la **arquitectura Inception** (GoogLeNet), que aplica en
paralelo filtros de distintos tamaños (1×1, 3×3 y 5×5) junto con una operación de
_pooling_, y concatena los resultados. Para controlar el coste computacional, se
introdujeron convoluciones de 1×1 como cuellos de botella.

Con la expansión de los dispositivos móviles surgieron las **MobileNet**, basadas en
**convoluciones separables en profundidad**. La segunda generación, **MobileNetV2**,
incorporó conexiones residuales junto con capas de expansión mediante filtros 1×1.

Las arquitecturas anteriores se distribuyen con pesos preentrenados y se reutilizan
mediante el aprendizaje por transferencia descrito en
[Redes neuronales](section_3_neural_networks.md). En `torchvision`,
`ResNet18_Weights.DEFAULT` carga esos pesos y `weights.transforms()` devuelve el
preprocesado con el que se entrenaron, que debe aplicarse a las entradas. Con pocos
datos se congela la red y se entrena solo una cabeza nueva (extracción de
características). Con más datos se descongelan además los últimos bloques con una tasa
de aprendizaje menor (_fine-tuning_).

???+ example "Transferencia con ResNet18"

    El ejemplo usa `weights=None` para no descargar nada, de modo que ilustra el
    mecanismo y no el resultado. Congela la red, sustituye la cabeza por una de 3 clases
    y comprueba qué parámetros se actualizan en cada fase con un lote sintético de 4
    imágenes de 224 × 224.

    ```python title="transferencia_resnet18.py" linenums="1"
    import torch
    from torch import nn, optim
    from torchvision.models import resnet18


    def contar_entrenables(modelo: nn.Module) -> int:
        """Cuenta los parámetros que el optimizador puede actualizar.

        Args:
            modelo: Modelo de PyTorch.

        Returns:
            Número de parámetros con ``requires_grad`` activado.
        """
        return sum(p.numel() for p in modelo.parameters() if p.requires_grad)


    def paso_entrenamiento(modelo: nn.Module, optimizador: optim.Optimizer) -> bool:
        """Ejecuta un paso de entrenamiento sobre un lote sintético.

        Args:
            modelo: Modelo que se entrena.
            optimizador: Optimizador asociado a los parámetros entrenables.

        Returns:
            ``True`` si los pesos de ``layer4`` cambiaron tras el paso.
        """
        antes = modelo.layer4[0].conv1.weight.detach().clone()
        # Lote de 4 imágenes RGB de 224 x 224 con sus etiquetas
        x = torch.randn(4, 3, 224, 224)
        y = torch.tensor([0, 1, 2, 0])
        optimizador.zero_grad()
        nn.functional.cross_entropy(modelo(x), y).backward()
        optimizador.step()
        return not torch.equal(antes, modelo.layer4[0].conv1.weight)


    torch.manual_seed(0)

    # Red sin pesos preentrenados para no descargar nada
    modelo = resnet18(weights=None)
    print(f"Parámetros totales: {sum(p.numel() for p in modelo.parameters())}")

    # Extracción de características: se congela todo y se sustituye la cabeza
    for p in modelo.parameters():
        p.requires_grad = False
    modelo.fc = nn.Linear(512, 3)
    entrenables = [p for p in modelo.parameters() if p.requires_grad]
    optimizador = optim.Adam(entrenables, lr=1e-3)
    print(f"Entrenables con la cabeza nueva: {contar_entrenables(modelo)}")
    print(f"layer4 cambia: {paso_entrenamiento(modelo, optimizador)}")

    # Ajuste fino: se descongela el último bloque con una tasa de aprendizaje menor
    for p in modelo.layer4.parameters():
        p.requires_grad = True
    optimizador = optim.Adam(
        [
            {"params": modelo.layer4.parameters(), "lr": 1e-4},
            {"params": modelo.fc.parameters(), "lr": 1e-3},
        ]
    )
    print(f"Entrenables tras descongelar layer4: {contar_entrenables(modelo)}")
    print(f"layer4 cambia: {paso_entrenamiento(modelo, optimizador)}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Parámetros totales: 11689512
    Entrenables con la cabeza nueva: 1539
    layer4 cambia: False
    Entrenables tras descongelar layer4: 8395267
    layer4 cambia: True
    ```

    Con la red congelada solo se entrenan los 1539 parámetros de la nueva capa `fc` (512
    · 3 + 3) y `layer4` no cambia. Tras descongelar `layer4` se entrenan 8395267
    parámetros y sus pesos sí se actualizan. Congelar con `requires_grad` no detiene las
    estadísticas de `BatchNorm`, que se siguen actualizando en modo `train()`.

## Mecanismos de atención en convoluciones

Los mecanismos de atención permiten que una red convolucional recalibre sus activaciones
intermedias, asignando pesos de importancia distintos a los canales o a las posiciones
espaciales. Se denominan **atención por canal** (_channel attention_) y **atención
espacial** (_spatial attention_), respectivamente. Aumentan la capacidad de
representación con muy pocos parámetros adicionales y se integran como módulos en
bloques existentes, como los bloques residuales de ResNet.

El bloque **Squeeze-and-Excitation** (SE), propuesto en
[Squeeze-and-Excitation Networks](https://arxiv.org/abs/1709.01507), modela la
dependencia entre canales en dos fases. En la fase _squeeze_ se reduce cada mapa de
características a un escalar mediante una agrupación media global. Si $\mathbf{X} \in
\mathbb{R}^{B \times C \times H \times W}$ es el tensor de entrada, con tamaño de lote
$B$, $C$ canales y dimensiones espaciales $H \times W$, el resumen del canal $c$ es

$$
z_c = \frac{1}{HW} \sum_{i=1}^{H} \sum_{j=1}^{W} X_c(i, j).
$$

En la fase _excitation_, el vector $\mathbf{z} \in \mathbb{R}^{C}$ atraviesa una red
densa de dos capas con un cuello de botella. La salida es un vector de pesos en el
intervalo $(0, 1)$ que reescala cada canal:

$$
\mathbf{s} = \sigma\left(\mathbf{W}_2 \, \mathrm{ReLU}(\mathbf{W}_1 \mathbf{z})\right),
\qquad \tilde{X}_c(i, j) = s_c \cdot X_c(i, j).
$$

Aquí $\mathbf{W}_1 \in \mathbb{R}^{C/r \times C}$ y $\mathbf{W}_2 \in \mathbb{R}^{C
\times C/r}$ son los pesos de las dos capas, $r$ es la razón de reducción que fija el
tamaño del cuello de botella y $\sigma$ es la función sigmoide. Valores mayores de $r$
reducen el coste a cambio de capacidad, y $r = 16$ suele dar un buen equilibrio.

El **Convolutional Block Attention Module** (CBAM), descrito en
[CBAM](https://arxiv.org/abs/1807.06521), encadena ambos tipos de atención. La atención
por canal es similar a la de SE, pero combina un resumen de agrupación media y otro de
agrupación máxima, procesados por un mismo perceptrón de convoluciones $1 \times 1$ y
sumados antes de la sigmoide. La atención espacial se aplica después sobre el mapa ya
recalibrado. Calcula la media y el máximo a lo largo de los canales, concatena ambos
mapas y los procesa con una convolución de tamaño $k \times k$, habitualmente con $k =
7$, seguida de una sigmoide. El resultado pondera la importancia de cada posición $(i,
j)$.

???+ example "Bloques SE y CBAM"

    El ejemplo implementa ambos módulos y comprueba que conservan la forma del tensor.
    También muestra su coste en parámetros para 64 canales y $r = 16$.

    ```python title="bloques_cbam.py" linenums="1"
    import torch
    from torch import nn


    class SqueezeExcitation(nn.Module):
        """Bloque de atención por canal Squeeze-and-Excitation.

        Args:
            canales: Número de canales de entrada y de salida.
            reduccion: Factor de reducción del cuello de botella.
        """

        def __init__(self, canales: int, reduccion: int = 16) -> None:
            super().__init__()
            oculto = max(canales // reduccion, 1)
            self.excitacion = nn.Sequential(
                nn.Linear(canales, oculto),
                nn.ReLU(),
                nn.Linear(oculto, canales),
                nn.Sigmoid(),
            )

        def forward(self, x: torch.Tensor) -> torch.Tensor:
            # Squeeze: media espacial de cada canal
            resumen = x.mean(dim=(2, 3))
            # Excitation: un peso en (0, 1) por canal
            pesos = self.excitacion(resumen)
            return x * pesos[:, :, None, None]


    class AtencionCanal(nn.Module):
        """Atención por canal de CBAM con agrupación media y máxima."""

        def __init__(self, canales: int, reduccion: int = 16) -> None:
            super().__init__()
            oculto = max(canales // reduccion, 1)
            self.mlp = nn.Sequential(
                nn.Conv2d(canales, oculto, kernel_size=1),
                nn.ReLU(),
                nn.Conv2d(oculto, canales, kernel_size=1),
            )

        def forward(self, x: torch.Tensor) -> torch.Tensor:
            media = self.mlp(x.mean(dim=(2, 3), keepdim=True))
            maximo = self.mlp(x.amax(dim=(2, 3), keepdim=True))
            return x * torch.sigmoid(media + maximo)


    class AtencionEspacial(nn.Module):
        """Atención espacial de CBAM sobre la media y el máximo por canal."""

        def __init__(self, kernel: int = 7) -> None:
            super().__init__()
            self.conv = nn.Conv2d(2, 1, kernel_size=kernel, padding=kernel // 2)

        def forward(self, x: torch.Tensor) -> torch.Tensor:
            media = x.mean(dim=1, keepdim=True)
            maximo = x.amax(dim=1, keepdim=True)
            mapas = torch.cat([media, maximo], dim=1)
            return x * torch.sigmoid(self.conv(mapas))


    class CBAM(nn.Module):
        """Atención por canal seguida de atención espacial."""

        def __init__(self, canales: int, reduccion: int = 16) -> None:
            super().__init__()
            self.canal = AtencionCanal(canales, reduccion)
            self.espacial = AtencionEspacial()

        def forward(self, x: torch.Tensor) -> torch.Tensor:
            return self.espacial(self.canal(x))


    def parametros(modulo: nn.Module) -> int:
        """Cuenta los parámetros entrenables de un módulo."""
        return sum(p.numel() for p in modulo.parameters())


    torch.manual_seed(0)
    x = torch.randn(4, 64, 32, 32)
    for nombre, modulo in [("SE", SqueezeExcitation(64)), ("CBAM", CBAM(64))]:
        y = modulo(x)
        print(f"{nombre}: forma={tuple(y.shape)}, parámetros={parametros(modulo)}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    SE: forma=(4, 64, 32, 32), parámetros=580
    CBAM: forma=(4, 64, 32, 32), parámetros=679
    ```

    SE añade 580 parámetros, de los cuales 260 pertenecen a la capa de reducción y 320 a
    la de expansión. CBAM añade 99 más para la convolución espacial de $7 \times 7$ con
    dos canales de entrada. Ambos módulos se insertan normalmente tras las convoluciones
    de un bloque residual y antes de sumar el atajo.

La atención espacial resulta especialmente útil cuando la localización de los objetos es
determinante, como en la detección, la segmentación o el reconocimiento de varias
instancias por imagen.

## Sistemas de detección de objetos

En muchas aplicaciones de la visión computacional no basta con clasificar una imagen en
su conjunto, sino que es imprescindible identificar **qué objetos aparecen en la escena
y en qué lugar se encuentran**. Este desafío se aborda mediante la **detección de
objetos**, que combina simultáneamente la clasificación y la localización de los
elementos presentes a través de recuadros delimitadores (_bounding boxes_).

Una estrategia habitual consiste en dividir la imagen en una **malla de celdas**, donde
cada celda predice la presencia de objetos cuyo centro se encuentra en su interior. Uno
de los algoritmos más influyentes es **YOLO (_You Only Look Once_)**, que aplica la red
convolucional a toda la imagen de manera simultánea, permitiendo detecciones en tiempo
real.

El desempeño de los modelos de detección se evalúa mediante métricas como la
**Intersección sobre Unión (IoU)**, que cuantifica el solapamiento entre dos cajas como
el cociente entre el área común y el área de su unión. En el proceso intervienen además
dos elementos que no son métricas: las **Cajas de Anclaje (_anchor boxes_)**, formas de
referencia definidas por su anchura y su altura sobre las que cada celda predice sus
cajas, y la **Supresión de No Máximos (NMS)**, un posprocesado que descarta las cajas
redundantes de un mismo objeto. Cada caja recibe una puntuación de clase $p_c\cdot c_i$,
producto de la probabilidad $p_c$ de que exista un objeto y de la probabilidad $c_i$ de
que sea de la clase $i$. NMS conserva la caja de mayor puntuación y elimina las que se
solapan con ella por encima de un umbral de IoU. Además de la detección convencional,
existen variantes como la detección de puntos de referencia y los métodos basados en
regiones.

???+ example "IoU y supresión de no máximos"

    El ejemplo calcula la IoU de dos cajas con formato $(x_1, y_1, x_2, y_2)$ a mano y
    con `torchvision.ops.box_iou`, y aplica `torchvision.ops.nms` a tres cajas con sus
    puntuaciones de clase.

    ```python title="iou_supresion_no_maximos.py" linenums="1"
    import torch
    from torchvision.ops import box_iou, nms


    def iou(a: torch.Tensor, b: torch.Tensor) -> float:
        """Calcula la intersección sobre unión de dos cajas.

        Args:
            a: Caja (x1, y1, x2, y2).
            b: Caja (x1, y1, x2, y2).

        Returns:
            Cociente entre el área común y el área de la unión.
        """
        ancho = (torch.min(a[2], b[2]) - torch.max(a[0], b[0])).clamp(min=0)
        alto = (torch.min(a[3], b[3]) - torch.max(a[1], b[1])).clamp(min=0)
        interseccion = ancho * alto
        area_a = (a[2] - a[0]) * (a[3] - a[1])
        area_b = (b[2] - b[0]) * (b[3] - b[1])
        return (interseccion / (area_a + area_b - interseccion)).item()


    # Cajas con formato (x1, y1, x2, y2)
    cajas = torch.tensor(
        [
            [0.0, 0.0, 10.0, 10.0],
            [1.0, 1.0, 11.0, 11.0],
            [20.0, 20.0, 30.0, 30.0],
        ]
    )
    print(f"IoU manual: {iou(cajas[0], cajas[1]):.4f}")
    print(f"IoU de torchvision: {box_iou(cajas[:1], cajas[1:2]).item():.4f}")

    # Puntuación de clase: probabilidad de objeto por probabilidad de la clase
    p_c = torch.tensor([0.9, 0.8, 0.7])
    c_i = torch.tensor([0.95, 0.9, 0.8])
    puntuaciones = p_c * c_i
    print(f"Puntuaciones: {puntuaciones}")

    # Se conservan las cajas con mayor puntuación que no se solapan en exceso
    conservadas = nms(cajas, puntuaciones, iou_threshold=0.5)
    print(f"Índices conservados: {conservadas}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    IoU manual: 0.6807
    IoU de torchvision: 0.6807
    Puntuaciones: tensor([0.8550, 0.7200, 0.5600])
    Índices conservados: tensor([0, 2])
    ```

    Las dos primeras cajas se solapan con una IoU de 0.68, superior al umbral de 0.5,
    por lo que NMS descarta la segunda, de menor puntuación, y conserva la primera y la
    tercera.

## Segmentación semántica y convoluciones transpuestas

La **segmentación semántica** asigna una **clase específica a cada píxel** de la imagen.
Para reconstruir la resolución espacial original a partir de representaciones
comprimidas, se emplea la **convolución transpuesta**, que expande las dimensiones
espaciales.

Un hito en este ámbito lo constituye la **arquitectura U-Net**, que se estructura en una
etapa de compresión (_encoder_) y una etapa de expansión (_decoder_), conectadas
mediante **conexiones de omisión (_skip connections_)** que transfieren información
directamente desde las capas de compresión a las de expansión, conservando detalles
finos de bordes y contornos.

## _One-shot learning_

Los modelos de visión por computador suelen requerir grandes volúmenes de datos para
alcanzar un entrenamiento eficaz. Sin embargo, en numerosos escenarios prácticos solo se
dispone de un número muy reducido de ejemplos por clase. Este desafío se aborda mediante
técnicas como el **_One-Shot Learning_** y el **_Few-Shot Learning_**, que buscan dotar
a los sistemas de la capacidad de generalizar a partir de datos escasos.

El principio fundamental consiste en aprender un **espacio de representación** en el que
las imágenes similares se ubiquen próximas entre sí, mientras que las correspondientes a
clases distintas aparezcan más alejadas. Una de las arquitecturas más representativas
son las **redes siamesas**, que procesan en paralelo dos imágenes mediante una misma red
convolucional que comparte parámetros. Otra estrategia ampliamente utilizada es la
basada en la **pérdida triple (_triplet loss_)**, que organiza el entrenamiento a partir
de tríos de imágenes: _anchor_, positiva y negativa.

## Aprendizaje contrastivo y autosupervisado

El **aprendizaje autosupervisado** permite entrenar modelos robustos sin la necesidad de
disponer de grandes volúmenes de datos etiquetados, generando automáticamente señales de
supervisión a partir de los propios datos. Dentro de este paradigma, una de las
estrategias más influyentes emplea la **pérdida contrastiva**, cuyo propósito es
aprender un espacio de representación en el que las imágenes similares se ubiquen
próximas entre sí.

En escenarios sin etiquetas, los **pares positivos** se generan mediante
transformaciones aplicadas a una misma imagen (rotaciones, cambios de escala, recortes
aleatorios, modificaciones de color), mientras que las **imágenes distintas** se
consideran pares negativos.

El proceso de entrenamiento contrastivo incluye varias etapas esenciales: obtención de
un conjunto de datos no etiquetados, generación de _embeddings_ mediante un modelo
preentrenado, optimización mediante _fine-tuning_ utilizando medidas de distancia entre
_embeddings_, e iteración con ajuste manual de las muestras más problemáticas.

Entre las funciones de pérdida más utilizadas destacan:

La **Triplet Loss** se fundamenta en tres elementos (ancla, par positivo y par
negativo):

$$
L = \min_{\theta}\left(\max\left(0, \text{dist}(X, X^+) - \text{dist}(X, X^-) + \text{margen}\right)\right).
$$

La **Contrastive Loss** se aplica a pares de datos:

$$
L = (1 - y) \frac{1}{2} \left( \text{dist}(X_1, X_2) \right)^2 + y \frac{1}{2} \left( \max(0, m - \text{dist}(X_1, X_2)) \right)^2.
$$

La **InfoNCE Loss**, utilizada en arquitecturas como **SimCLR**, maximiza la similitud
entre un dato ancla y su par positivo mientras minimiza la similitud con los pares
negativos:

$$
L = -\frac{1}{N} \sum_{i=1}^N \log \frac{\exp(\text{sim}(z_i, z_i^+)/\tau)}{\sum_{j=1}^K \exp(\text{sim}(z_i, z_j^-)/\tau)}.
$$

Entre las limitaciones del aprendizaje contrastivo se encuentran la dependencia de
transformaciones adecuadas de aumentación de datos y la necesidad de un gran número de
épocas y lotes suficientemente grandes para obtener pares negativos efectivos. Además,
en sistemas con múltiples atributos finos, puede producirse un fenómeno de
**_entanglement_** donde las características finas no son fácilmente separables, lo que
provoca un colapso de las representaciones embebidas: muestras que deberían estar
diferenciadas acaban con representaciones muy similares en el espacio latente. Este
colapso también puede ocurrir con los filtros que aprenden las redes convolucionales,
donde un número excesivo de filtros puede llevar a que muchos de ellos aprendan
características redundantes.

Modelos como **DINOv1** y **DINOv2** de Meta han demostrado la eficacia del aprendizaje
autosupervisado en visión computacional, utilizando representaciones de imágenes con
recortes parciales para el estudiante y visiones completas para el maestro, lo que
permite obtener representaciones globales de alta calidad. Estos sistemas también se
emplean para refinar conjuntos de datos, eliminando duplicados y filtrando imágenes no
apropiadas mediante búsqueda de similitud entre representaciones embebidas.

## Convolución en otros tipos de datos

Las convoluciones no se limitan al procesamiento de imágenes, sino que pueden aplicarse
a cualquier tipo de datos que presente una estructura espacio-temporal. En **series
temporales**, se emplean convoluciones unidimensionales que capturan patrones locales a
lo largo del eje temporal. En **audio**, la señal puede representarse mediante
espectrogramas _Mel_ obtenidos a partir de la transformada discreta de Fourier, lo que
convierte el sonido en una imagen bidimensional que evoluciona con la frecuencia y el
tiempo. En **vídeo**, la representación corresponde a un tensor de cuatro dimensiones
(alto, ancho, canales y tiempo), donde el tiempo refleja la sucesión de fotogramas.

Es importante señalar que las dimensiones espaciales (como las de una imagen) pueden
considerarse simétricas, mientras que las dimensiones temporales son asimétricas: una
señal de audio invertida en su eje temporal es, en general, inválida, y una serie
temporal invertida representa una evolución del futuro hacia el pasado.

En el ámbito del **procesamiento del lenguaje natural**, las frases o palabras se
dividen en secuencias de unidades más pequeñas denominadas **_tokens_**. Un _token_
puede representar un carácter, una palabra completa, un fragmento intermedio entre
ambos, signos de puntuación, símbolos especiales o incluso emojis, que pueden aportar
información contextual relevante (por ejemplo, para la detección de sentimientos). Esta
división depende del tipo de arquitectura y de las decisiones de diseño durante la
creación del modelo. Cada _token_ se convierte posteriormente en una representación
embebida (_embedding_) que el modelo puede procesar.

Empresas como OpenAI han publicado de forma abierta sus tokenizadores, que cuentan con
un vocabulario definido para convertir el corpus de texto en _tokens_. La conversión de
_tokens_ a _embeddings_ puede realizarse mediante modelos preentrenados o integrando el
entrenamiento de los _embeddings_ junto con el resto de la red. Técnicas como _one-hot
encoding_ resultan menos eficientes debido a la gran cantidad de ceros que generan,
produciendo vectores dispersos (_sparse_) que pueden sufrir la maldición de la
dimensionalidad al realizar operaciones vectoriales. Los _embeddings_ densos, en cambio,
permiten obtener representaciones que codifican relaciones semánticas directas entre
palabras, como sinónimos, antónimos, cambios de género o variaciones de capitalización.

Dado que las secuencias de texto suelen ser extensas, la convolución estándar puede
quedarse limitada en capturar todo el contexto. Para ampliar el campo receptivo sin
incrementar el número de parámetros, se emplean **convoluciones dilatadas** (_dilated
convolutions_): una dilatación igual a uno equivale a una convolución estándar, mientras
que una dilatación igual a dos implica que el filtro solo considera píxeles alternos,
ampliando el campo receptivo sin aumentar la complejidad del modelo. Este tipo de
convoluciones se ha utilizado en arquitecturas como **WaveNet** para la generación de
audio.

## Otras técnicas del procesamiento de imágenes

En el preprocesamiento de imágenes existen diversas técnicas que permiten mejorar la
calidad visual y la distribución de intensidades antes de alimentar un modelo. La
**ecualización de histograma** extiende el rango de colores distribuyendo los valores
entre los diferentes intervalos (_bins_) del histograma. Una variante más sofisticada es
**CLAHE** (_Contrast Limited Adaptive Histogram Equalization_), que divide la imagen en
ventanas (_patches_) y ecualiza cada una de forma independiente. Aunque esto mejora el
contraste local, puede incrementar el ruido al perder información global. El parámetro
de _clip limit_ permite limitar esta amplificación del ruido, controlando el contraste
máximo permitido en cada ventana.

Durante el entrenamiento, la aumentación de datos aplica transformaciones aleatorias
(recortes, giros, rotaciones y cambios de color) que generan variantes de cada imagen.
La validación solo lleva un preprocesado determinista (redimensionar, escalar y
normalizar) para que la métrica sea comparable entre épocas. En `torchvision`,
`transforms.v2` encadena estas operaciones con `Compose`.

???+ example "Aumentación de datos con `transforms.v2`"

    El ejemplo define un _pipeline_ de entrenamiento y otro de validación y los aplica a
    una imagen sintética `uint8` con forma (canales, alto, ancho).

    ```python title="aumentacion_datos_transforms_v2.py" linenums="1"
    import torch
    from torchvision.transforms import v2


    def describir(nombre: str, imagen: torch.Tensor) -> None:
        """Imprime forma, tipo y rango de una imagen.

        Args:
            nombre: Etiqueta del resultado.
            imagen: Tensor con forma (canales, alto, ancho).
        """
        print(
            f"{nombre}: forma={tuple(imagen.shape)}, tipo={imagen.dtype}, "
            f"rango=({imagen.min():.2f}, {imagen.max():.2f})"
        )


    torch.manual_seed(0)

    # Aumento aleatorio solo en entrenamiento
    entrenamiento = v2.Compose(
        [
            v2.RandomResizedCrop(32, antialias=True),
            v2.RandomHorizontalFlip(),
            v2.RandomRotation(15),
            v2.ColorJitter(brightness=0.2, contrast=0.2),
            v2.ToDtype(torch.float32, scale=True),
            v2.Normalize(mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5]),
        ]
    )
    # Validación: transformación determinista sin aumento
    validacion = v2.Compose(
        [
            v2.Resize((32, 32), antialias=True),
            v2.ToDtype(torch.float32, scale=True),
            v2.Normalize(mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5]),
        ]
    )

    # Imagen sintética uint8 con forma (canales, alto, ancho)
    imagen = torch.randint(0, 256, (3, 64, 64), dtype=torch.uint8)
    describir("original", imagen)
    describir("entrenamiento", entrenamiento(imagen))
    describir("validación", validacion(imagen))
    # Dos aplicaciones sobre la misma imagen: aleatoria solo en entrenamiento
    igual_entrenamiento = torch.equal(entrenamiento(imagen), entrenamiento(imagen))
    igual_validacion = torch.equal(validacion(imagen), validacion(imagen))
    print(f"Entrenamiento repetible: {igual_entrenamiento}")
    print(f"Validación repetible: {igual_validacion}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    original: forma=(3, 64, 64), tipo=torch.uint8, rango=(0.00, 255.00)
    entrenamiento: forma=(3, 32, 32), tipo=torch.float32, rango=(-0.91, 0.59)
    validación: forma=(3, 32, 32), tipo=torch.float32, rango=(-0.62, 0.62)
    Entrenamiento repetible: False
    Validación repetible: True
    ```

    La imagen pasa de `uint8` en [0, 255] a `float32` en [0, 1] y, tras `Normalize` con
    media y desviación de 0.5, a valores dentro de [-1, 1]. El _pipeline_ de
    entrenamiento da un resultado distinto en cada llamada y el de validación siempre el
    mismo.

Estas técnicas de procesamiento pueden combinarse con las capacidades de las redes
convolucionales para crear sistemas o _pipelines_ que permitan recopilar y curar datos
de Internet. Por ejemplo, si se dispone de una representación embebida de una categoría
de imágenes (como gatos), es posible utilizar sistemas de búsqueda por similitud entre
_embeddings_ para ampliar el conjunto de datos, eliminar duplicados o filtrar imágenes
no apropiadas, reduciendo así el coste de almacenamiento y refinando la calidad del
conjunto de datos.

## Interpretabilidad de las redes convolucionales

Las redes convolucionales combinan muchas capas y no linealidades, por lo que sus
decisiones no se pueden inspeccionar directamente. Las técnicas de **interpretabilidad**
estiman qué regiones de la entrada influyen más en una predicción. Ayudan a detectar
sesgos, como un clasificador que se apoya en el fondo de la imagen, y a evaluar la
robustez ante perturbaciones. Cada familia ofrece un equilibrio distinto entre coste,
resolución y fundamento teórico:

| Método                | Enfoque                                                | Limitación principal                            |
| --------------------- | ------------------------------------------------------ | ----------------------------------------------- |
| Mapas de saliencia    | Gradiente de la salida respecto a los píxeles.         | Ruidosos y poco claros semánticamente.          |
| Grad-CAM              | Mapas de activación ponderados por gradientes.         | Resolución limitada por la capa elegida.        |
| Análisis de oclusión  | Enmascarar regiones y medir el cambio en la confianza. | Coste alto y sensibilidad al tamaño del parche. |
| Gradientes integrados | Integral del gradiente desde una referencia.           | Varias pasadas y dependencia de la referencia.  |

### Mapas de saliencia

Un **mapa de saliencia** (_saliency map_) usa el gradiente de la puntuación de una clase
respecto a cada píxel de entrada. Si una variación pequeña de un píxel cambia mucho la
puntuación, ese píxel se considera importante. Para un modelo $f$, una imagen
$\mathbf{x}$ y una clase $c$, la importancia del píxel $(i, j)$ se agrega sobre los
canales $k$ tomando el máximo del valor absoluto:

$$
S_{i,j} = \max_{k} \left| \frac{\partial f_c(\mathbf{x})}{\partial x_{k,i,j}} \right|.
$$

Solo requiere una pasada hacia atrás, pero el resultado suele ser ruidoso. La
**retropropagación guiada** (_guided backpropagation_) lo mejora al conservar en cada
ReLU únicamente los gradientes positivos que corresponden a activaciones positivas. Su
combinación con Grad-CAM, denominada Guided Grad-CAM, produce mapas de alta resolución,
aunque se ha cuestionado que reflejen el comportamiento del modelo y no solo los bordes
de la entrada.

### Grad-CAM

**Grad-CAM** (_Gradient-weighted Class Activation Mapping_) trabaja sobre los mapas de
activación $\mathbf{A}^k \in \mathbb{R}^{H \times W}$ de una capa convolucional,
normalmente la última, que conservan información espacial y semántica. La importancia
del canal $k$ para la clase $c$ es la media espacial del gradiente de la puntuación
respecto a ese mapa:

$$
\alpha_k^c = \frac{1}{HW} \sum_{i=1}^{H} \sum_{j=1}^{W} \frac{\partial f_c}{\partial A_{ij}^k}.
$$

El mapa de calor es la combinación lineal de los mapas de activación con esos pesos, y
la ReLU descarta las posiciones que influyen negativamente en la clase:

$$
L_{\text{Grad-CAM}}^c = \mathrm{ReLU}\left( \sum_{k} \alpha_k^c \, \mathbf{A}^k \right).
$$

Como $L_{\text{Grad-CAM}}^c$ tiene la resolución de la capa elegida, se escala después
al tamaño de la imagen para superponerlo.

### Análisis de oclusión

El **análisis de oclusión** (_occlusion analysis_) modifica la entrada en lugar de
inspeccionar el modelo. Se desliza un parche sobre la imagen, se oculta cada región y se
mide cuánto cae la probabilidad de la clase. Para la posición $(i, j)$ del parche,

$$
\Delta p_c^{(i,j)} = p_c(\mathbf{x}) - p_c\left(\mathbf{x}^{(i,j)}\right),
$$

donde $\mathbf{x}^{(i,j)}$ es la imagen con esa región ocluida. No necesita gradientes
ni conocer la arquitectura, de modo que sirve para cualquier modelo, pero requiere una
pasada hacia delante por cada posición del parche.

### Gradientes integrados

Los **gradientes integrados** (_integrated gradients_) acumulan el gradiente a lo largo
de un camino recto entre una referencia $\mathbf{x}'$, por ejemplo una imagen negra, y
la imagen real $\mathbf{x}$. Esto mitiga la saturación del gradiente y cumple
propiedades deseables de atribución como la sensibilidad. La integral se aproxima con
$m$ pasos uniformes:

$$
\text{IG}_i(\mathbf{x}) \approx (x_i - x'_i) \cdot \frac{1}{m} \sum_{k=1}^{m}
\frac{\partial f_c\left(\mathbf{x}' + \tfrac{k}{m}(\mathbf{x} - \mathbf{x}')\right)}{\partial x_i}.
$$

La elección de la referencia condiciona el resultado. Entre las habituales están la
imagen nula, una versión desenfocada de la entrada o ruido aleatorio.

???+ example "Comparación de métodos sobre una tarea sintética"

    La red se entrena para decidir si un cuadrado brillante de $4 \times 4$ píxeles está
    en la mitad izquierda o en la derecha de una imagen de $16 \times 16$ con ruido. Con
    la red entrenada, cada método asigna importancia a los píxeles de una imagen con el
    cuadrado a la izquierda. La métrica es la fracción de la atribución total que cae
    dentro del cuadrado, que ocupa el 6,2 % de la imagen.

    ```python title="comparacion_metodos_sobre_tarea.py" linenums="1"
    import torch
    import torch.nn.functional as F
    from torch import nn

    torch.manual_seed(0)
    LADO = 16
    CUADRADO = 4


    def generar(n: int) -> tuple[torch.Tensor, torch.Tensor]:
        """Genera imágenes con ruido y un cuadrado a la izquierda (0) o derecha (1)."""
        x = 0.1 * torch.randn(n, 1, LADO, LADO)
        y = torch.randint(0, 2, (n,))
        for i in range(n):
            fila = torch.randint(0, LADO - CUADRADO + 1, (1,)).item()
            mitad = LADO // 2
            col = torch.randint(0, mitad - CUADRADO + 1, (1,)).item()
            col += int(y[i]) * mitad
            x[i, 0, fila : fila + CUADRADO, col : col + CUADRADO] += 1.0
        return x, y


    class RedPequena(nn.Module):
        """CNN mínima con dos convoluciones, agrupación media global y capa lineal."""

        def __init__(self) -> None:
            super().__init__()
            self.conv1 = nn.Conv2d(1, 8, 3, padding=1)
            self.conv2 = nn.Conv2d(8, 16, 3, padding=1)
            self.clasificador = nn.Linear(16, 2)

        def forward(self, x: torch.Tensor) -> torch.Tensor:
            self.mapas = F.relu(self.conv2(F.relu(self.conv1(x))))
            return self.clasificador(self.mapas.mean(dim=(2, 3)))


    modelo = RedPequena()
    optimizador = torch.optim.Adam(modelo.parameters(), lr=1e-2)
    for _ in range(150):
        x, y = generar(64)
        perdida = F.cross_entropy(modelo(x), y)
        optimizador.zero_grad()
        perdida.backward()
        optimizador.step()
    modelo.eval()

    # Imagen de prueba con el cuadrado en filas 6-9 y columnas 2-5 (clase 0)
    imagen = 0.1 * torch.randn(1, 1, LADO, LADO)
    imagen[0, 0, 6:10, 2:6] += 1.0
    clase = 0
    region = torch.zeros(LADO, LADO, dtype=torch.bool)
    region[6:10, 2:6] = True


    def saliencia(x: torch.Tensor) -> torch.Tensor:
        """Valor absoluto del gradiente de la puntuación respecto a la imagen."""
        x = x.clone().requires_grad_(True)
        modelo(x)[0, clase].backward()
        return x.grad.abs()[0, 0]


    def grad_cam(x: torch.Tensor) -> torch.Tensor:
        """Grad-CAM sobre los mapas de activación de la última convolución."""
        puntuacion = modelo(x)[0, clase]
        gradientes = torch.autograd.grad(puntuacion, modelo.mapas)[0]
        pesos = gradientes.mean(dim=(2, 3), keepdim=True)
        return F.relu((pesos * modelo.mapas).sum(dim=1))[0].detach()


    def oclusion(x: torch.Tensor, parche: int = 4, paso: int = 2) -> torch.Tensor:
        """Caída media de probabilidad al ocultar cada región con un parche."""
        with torch.no_grad():
            base = F.softmax(modelo(x), dim=1)[0, clase]
            mapa = torch.zeros(LADO, LADO)
            cuenta = torch.zeros(LADO, LADO)
            for i in range(0, LADO - parche + 1, paso):
                for j in range(0, LADO - parche + 1, paso):
                    ocluida = x.clone()
                    ocluida[:, :, i : i + parche, j : j + parche] = 0
                    caida = base - F.softmax(modelo(ocluida), dim=1)[0, clase]
                    mapa[i : i + parche, j : j + parche] += caida
                    cuenta[i : i + parche, j : j + parche] += 1
        return (mapa / cuenta).clamp(min=0)


    def gradientes_integrados(x: torch.Tensor, pasos: int = 32) -> torch.Tensor:
        """Gradientes integrados con una imagen nula como referencia."""
        alfas = torch.linspace(1 / pasos, 1, pasos).view(-1, 1, 1, 1)
        camino = (alfas * x).requires_grad_(True)
        modelo(camino)[:, clase].sum().backward()
        return (x * camino.grad.mean(dim=0, keepdim=True)).abs()[0, 0]


    def proporcion(mapa: torch.Tensor) -> float:
        """Fracción de la atribución total que cae dentro del cuadrado."""
        return (mapa[region].sum() / mapa.sum()).item()


    print(f"Superficie del cuadrado: {region.float().mean().item():.3f}")
    for nombre, metodo in [
        ("Saliencia", saliencia),
        ("Grad-CAM", grad_cam),
        ("Oclusión", oclusion),
        ("Gradientes integrados", gradientes_integrados),
    ]:
        print(f"{nombre}: {proporcion(metodo(imagen)):.3f}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Superficie del cuadrado: 0.062
    Saliencia: 0.249
    Grad-CAM: 0.484
    Oclusión: 0.481
    Gradientes integrados: 0.843
    ```

    Los cuatro métodos concentran la atribución en el cuadrado muy por encima de lo que
    correspondería a un reparto uniforme. Los gradientes integrados son los que más
    concentran la atribución en este caso, y la saliencia, la más dispersa, algo
    coherente con su ruido. El resultado procede de una tarea sintética y de una única
    imagen, por lo que no sirve para clasificar los métodos en general.

!!! warning "Las atribuciones no son explicaciones causales"

    Un mapa de calor muestra dónde mira el modelo, pero no demuestra por qué decide así.
    Distintos métodos pueden dar mapas diferentes para la misma predicción, y algunos
    pueden parecer correctos sin reflejar el comportamiento real de la red. Conviene
    contrastar varios métodos y verificar las conclusiones con intervenciones, como la
    oclusión.

## Cierre

Las redes convolucionales aprovechan la estructura espacial de los datos, pero muchos
problemas dependen del orden de los elementos. El
[siguiente capítulo](section_5_sequential_models.md) trata los modelos secuenciales,
desde las redes recurrentes hasta el mecanismo de atención, los _Transformers_ y
_Mixture of Experts_.
