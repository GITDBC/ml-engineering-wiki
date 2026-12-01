---
authors: Daniel Bazo Correa
description: Modelos secuenciales para datos temporales y secuencias.
title: Modelos secuenciales
---

!!! warning "Contenido sin revisar"

    El contenido de esta página no ha sido revisado ni corregido, por lo que puede
    estar incompleto, contener errores o presentar información desactualizada. Además,
    es posible que esté desordenado, carezca de una estructura clara o incluya notas
    copiadas directamente.

Muchos problemas en inteligencia artificial se caracterizan por involucrar datos
**secuenciales**, es decir, información organizada en un orden temporal o lógico.
Ejemplos destacados incluyen el reconocimiento de voz, la generación de música, el
análisis de sentimientos en texto, la interpretación de secuencias de ADN o la
traducción automática de idiomas. A diferencia de las imágenes, donde la información
espacial es clave, en las secuencias la dependencia entre elementos previos y
posteriores resulta esencial.

En el contexto de los modelos secuenciales, resulta importante definir el concepto de
**modelo causal**: una capa es causal si la salida correspondiente al $i$-ésimo elemento
de la secuencia depende únicamente de los elementos anteriores o del propio elemento.
Por ejemplo, una capa convolucional con _kernel_ de tamaño 1 es causal, ya que cada
elemento se procesa considerando solo a sí mismo. Sin embargo, una capa convolucional
con _kernel_ de tamaño 3 no es causal, ya que considera un elemento a la izquierda y
otro a la derecha. Cualquier convolución puede convertirse en su variante causal
mediante el enmascaramiento parcial de los pesos correspondientes a conexiones no
causales. Este es uno de los métodos utilizados en modelos como los _Transformers_ en la
parte del decodificador, que funciona como un modelo autoregresivo gracias al
enmascarado.

## Representación de secuencias

Antes de entrar en las arquitecturas conviene caracterizar los tipos de problema que
abordan. Según la relación entre el número de entradas y de salidas se distinguen tres
casos. Los problemas de múltiples entradas y una sola salida, como la clasificación de
sentimientos sobre un texto completo. Los de una entrada y múltiples salidas, como la
generación de texto a partir de un estímulo inicial. Y los de múltiples entradas y
múltiples salidas, como la traducción automática.

En el procesamiento del lenguaje natural, las palabras deben transformarse en
representaciones que puedan ser interpretadas por un modelo. Este procedimiento se
denomina **tokenización** y consiste en asignar a cada palabra un índice único dentro de
un diccionario y, posteriormente, transformarla en un vector que codifica su
información. El proceso contempla también el uso de **_tokens_ especiales**, como un
_token_ reservado para palabras desconocidas y un _token_ de fin de secuencia empleado
en tareas de generación de texto.

### Tokenización por subpalabras

Un vocabulario de palabras completas obliga a sustituir cualquier palabra ausente por el
_token_ desconocido, con la consiguiente pérdida de información, y crece sin límite con
las flexiones y los términos técnicos. La **codificación de pares de bytes** (_Byte Pair
Encoding_, BPE) resuelve este problema trabajando con subpalabras. Parte de un
vocabulario de caracteres y repite dos pasos: contar los pares de símbolos adyacentes en
el corpus y fusionar el más frecuente en un símbolo nuevo. Las fusiones aprendidas, en
orden, forman las reglas del tokenizador. Para tokenizar un texto nuevo se parte de sus
caracteres y se aplican las reglas en ese mismo orden, de modo que una palabra
desconocida se descompone en subpalabras conocidas. Es la base de los tokenizadores de
los modelos de lenguaje actuales.

???+ example "Tokenizador BPE desde cero"

    El ejemplo aprende seis fusiones sobre un corpus mínimo y compara el vocabulario de
    palabras completas con BPE ante una palabra conocida y otra que no aparece en el
    corpus.

    ```python title="tokenizador_bpe_desde_cero.py" linenums="1"
    from collections import Counter

    CORPUS = "low low low lower lowest newer newer newest wider widest".split()


    def entrenar_bpe(corpus: list[str], fusiones: int) -> list[tuple[str, str]]:
        """Aprende reglas de fusión de pares de símbolos con BPE.

        Args:
            corpus: Lista de palabras de entrenamiento.
            fusiones: Número de fusiones que se aprenden.

        Returns:
            Reglas de fusión en el orden en que se aprendieron.
        """
        palabras = Counter(tuple(palabra) for palabra in corpus)
        reglas: list[tuple[str, str]] = []
        for _ in range(fusiones):
            pares: Counter = Counter()
            for simbolos, frecuencia in palabras.items():
                for par in zip(simbolos, simbolos[1:]):
                    pares[par] += frecuencia
            # El par más frecuente gana y, en caso de empate, el menor alfabéticamente
            mejor = min(pares, key=lambda par: (-pares[par], par))
            reglas.append(mejor)
            palabras = Counter({fusionar(s, mejor): f for s, f in palabras.items()})
        return reglas


    def fusionar(simbolos: tuple[str, ...], par: tuple[str, str]) -> tuple[str, ...]:
        """Sustituye cada aparición consecutiva de un par por el símbolo fusionado."""
        resultado: list[str] = []
        i = 0
        while i < len(simbolos):
            if tuple(simbolos[i : i + 2]) == par:
                resultado.append(simbolos[i] + simbolos[i + 1])
                i += 2
            else:
                resultado.append(simbolos[i])
                i += 1
        return tuple(resultado)


    def tokenizar(palabra: str, reglas: list[tuple[str, str]]) -> list[str]:
        """Divide una palabra en subpalabras aplicando las reglas en orden."""
        simbolos = tuple(palabra)
        for regla in reglas:
            simbolos = fusionar(simbolos, regla)
        return list(simbolos)


    reglas = entrenar_bpe(CORPUS, fusiones=6)
    print("Reglas:", [a + b for a, b in reglas])

    palabras = sorted(set(CORPUS))
    vocabulario = {palabra: indice for indice, palabra in enumerate(palabras)}
    for palabra in ["lowest", "slower"]:
        indice = vocabulario.get(palabra, "<unk>")
        subpalabras = tokenizar(palabra, reglas)
        print(f"{palabra}: palabra completa={indice}, BPE={subpalabras}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Reglas: ['lo', 'low', 'er', 'es', 'ew', 'est']
    lowest: palabra completa=2, BPE=['low', 'est']
    slower: palabra completa=<unk>, BPE=['s', 'low', 'er']
    ```

    Las primeras fusiones reconstruyen la raíz `low` y las terminaciones `er` y `est`.
    La palabra `slower` no figura en el corpus y el vocabulario de palabras completas la
    convertiría en `<unk>`, mientras que BPE la representa como `s`, `low` y `er`.

## Redes neuronales recurrentes

Las **redes neuronales recurrentes (_Recurrent Neural Networks_, RNN)** constituyen una
extensión de las redes tradicionales diseñada para procesar datos secuenciales. Su
principal característica es la capacidad de **recordar información previa**, ya que
reutilizan la salida de un paso anterior como parte de la entrada en el siguiente. Este
mecanismo permite que los parámetros se compartan a lo largo de la secuencia, reduciendo
el número de variables que deben aprenderse.

El esquema general de estos modelos produce en cada instante $t$ una salida $\hat{y}_t$
que depende tanto de la entrada actual como del estado acumulado:

$$
\hat{y}_t = f(\mathbf{x}_t, \mathbf{h}_{t-1}),
$$

donde $\mathbf{h}_{t-1}$ representa la memoria del instante anterior. El estado de la
celda se actualiza mediante una función parametrizada por los pesos del modelo:

$$
\mathbf{h}_t = f_{\mathbf{W}}(\mathbf{x}_t, \mathbf{h}_{t-1}),
$$

donde $f_{\mathbf{W}}$ es la función con pesos $\mathbf{W}$, $\mathbf{x}_t$ la entrada
en el instante actual y $\mathbf{h}_{t-1}$ el estado anterior. Este diseño responde a
cuatro requisitos que los datos secuenciales imponen: admitir secuencias de longitud
variable, capturar dependencias a largo plazo (_long-term dependencies_), preservar el
orden de los elementos y compartir parámetros a lo largo de la secuencia.

El entrenamiento aplica el algoritmo de **retropropagación** a través de cada celda,
recorriendo la secuencia desde el último instante $T_x$ hasta el inicial $T_0$. Este
desplegado temporal es precisamente el origen de las dificultades de optimización que se
describen a continuación.

<figure markdown="span">
  ![Red neuronal recurrente desplegada en el tiempo](../../assets/img/docs/deep_learning/dl-sequential-rnn-unrolled.svg)
  <figcaption>Red neuronal recurrente: la celda plegada comparte sus pesos y, al desplegarla en el tiempo, el estado oculto transporta la información de un paso al siguiente. Durante el entrenamiento, el gradiente retrocede por todos los pasos y tiende a reducirse.</figcaption>
</figure>

No obstante, las RNN se enfrentan a problemas significativos de desvanecimiento y
explosión de gradientes. Para superar estas limitaciones, se desarrollaron variantes más
sofisticadas:

- **RNN bidireccionales**: Procesan la secuencia tanto hacia adelante como hacia atrás,
  integrando simultáneamente información del pasado y del futuro.
- **LSTM (_Long Short-Term Memory_)**: Introducen celdas de memoria acompañadas de
  puertas de control que regulan qué información se conserva, cuál se descarta y cuál se
  utiliza en cada paso.
- **GRU (_Gated Recurrent Unit_)**: Constituyen una variante simplificada de las LSTM,
  con una estructura más ligera y eficiente.

<figure markdown="span">
  ![Celda LSTM](../../assets/img/docs/deep_learning/dl-sequential-lstm-cell.svg)
  <figcaption>Celda LSTM: las puertas de olvido, entrada y salida, con activación sigmoide, regulan qué información se conserva en el estado de la celda y cuál se emite como estado oculto.</figcaption>
</figure>

Una alternativa complementaria actúa sobre la inicialización de los pesos. Inicializar
la matriz de pesos recurrentes como la matriz identidad, en lugar de emplear los
esquemas habituales de Xavier o He, mitiga el desvanecimiento del gradiente al preservar
inicialmente la magnitud de la señal que atraviesa cada paso temporal.

### Puertas de una celda LSTM

Una celda LSTM mantiene dos estados, el estado de la celda $\mathbf{c}_t$, que
transporta la memoria a largo plazo, y el estado oculto $\mathbf{h}_t$, que es la salida
del paso. Tres puertas, con salidas en $(0, 1)$, controlan el flujo de información. La
**puerta de olvido** $\mathbf{f}_t$ decide qué parte de la memoria se conserva, la
**puerta de entrada** $\mathbf{i}_t$ decide cuánto del contenido nuevo se escribe y la
**puerta de salida** $\mathbf{o}_t$ decide cuánto de la memoria se expone:

$$
\mathbf{f}_t = \sigma(\mathbf{W}_f \mathbf{x}_t + \mathbf{U}_f \mathbf{h}_{t-1} + \mathbf{b}_f),
\qquad
\mathbf{i}_t = \sigma(\mathbf{W}_i \mathbf{x}_t + \mathbf{U}_i \mathbf{h}_{t-1} + \mathbf{b}_i),
$$

$$
\mathbf{o}_t = \sigma(\mathbf{W}_o \mathbf{x}_t + \mathbf{U}_o \mathbf{h}_{t-1} + \mathbf{b}_o),
\qquad
\tilde{\mathbf{c}}_t = \tanh(\mathbf{W}_c \mathbf{x}_t + \mathbf{U}_c \mathbf{h}_{t-1} + \mathbf{b}_c).
$$

La memoria y la salida se actualizan con el producto de Hadamard $\odot$, el producto
elemento a elemento:

$$
\mathbf{c}_t = \mathbf{f}_t \odot \mathbf{c}_{t-1} + \mathbf{i}_t \odot \tilde{\mathbf{c}}_t,
\qquad
\mathbf{h}_t = \mathbf{o}_t \odot \tanh(\mathbf{c}_t).
$$

Aquí $\mathbf{W}_\ast$ y $\mathbf{U}_\ast$ son las matrices de pesos que actúan sobre la
entrada $\mathbf{x}_t$ y el estado anterior $\mathbf{h}_{t-1}$, $\mathbf{b}_\ast$ son
sesgos y $\tilde{\mathbf{c}}_t$ es el contenido candidato. Como el estado de la celda se
actualiza de forma aditiva, el gradiente puede atravesar muchos pasos sin desvanecerse,
siempre que la puerta de olvido permanezca cerca de uno.

???+ example "Celda LSTM frente a `nn.LSTM`"

    El ejemplo implementa la celda con las ecuaciones anteriores, copia en ella los
    pesos de `nn.LSTM` y comprueba que ambas producen los mismos resultados sobre una
    secuencia de 10 pasos.

    ```python title="celda_lstm_frente_nn.py" linenums="1"
    import torch
    from torch import nn


    class CeldaLSTM(nn.Module):
        """Celda LSTM escrita con las ecuaciones de sus cuatro puertas."""

        def __init__(self, entrada: int, oculto: int) -> None:
            super().__init__()
            self.desde_entrada = nn.Linear(entrada, 4 * oculto)
            self.desde_estado = nn.Linear(oculto, 4 * oculto)

        def forward(
            self, x: torch.Tensor, estado: tuple[torch.Tensor, torch.Tensor]
        ) -> tuple[torch.Tensor, torch.Tensor]:
            h, c = estado
            z = self.desde_entrada(x) + self.desde_estado(h)
            entrada, olvido, candidato, salida = z.chunk(4, dim=-1)
            nueva = torch.sigmoid(entrada) * torch.tanh(candidato)
            c = torch.sigmoid(olvido) * c + nueva
            h = torch.sigmoid(salida) * torch.tanh(c)
            return h, c


    torch.manual_seed(0)
    lote, pasos, entrada, oculto = 3, 10, 5, 8
    x = torch.randn(lote, pasos, entrada)

    referencia = nn.LSTM(entrada, oculto, batch_first=True)
    celda = CeldaLSTM(entrada, oculto)
    # Los pesos de nn.LSTM se agrupan en el orden entrada, olvido, candidato y salida
    with torch.no_grad():
        celda.desde_entrada.weight.copy_(referencia.weight_ih_l0)
        celda.desde_entrada.bias.copy_(referencia.bias_ih_l0)
        celda.desde_estado.weight.copy_(referencia.weight_hh_l0)
        celda.desde_estado.bias.copy_(referencia.bias_hh_l0)

    h = c = torch.zeros(lote, oculto)
    salidas = []
    for t in range(pasos):
        h, c = celda(x[:, t], (h, c))
        salidas.append(h)
    manual = torch.stack(salidas, dim=1)

    esperada, (h_n, c_n) = referencia(x)
    print("Salidas iguales:", torch.allclose(manual, esperada, atol=1e-6))
    print("Estado final igual:", torch.allclose(c, c_n[0], atol=1e-6))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Salidas iguales: True
    Estado final igual: True
    ```

    PyTorch agrupa los pesos de las cuatro puertas en una sola matriz y por eso las
    separa `chunk`, en el orden entrada, olvido, candidato y salida. Agruparlas permite
    calcular todas las puertas con una única multiplicación matricial.

## Modelos de lenguaje y predicción de secuencias

Los **modelos de lenguaje** son sistemas diseñados para asignar probabilidades a
secuencias de palabras, permitiendo predecir la siguiente palabra en un texto dado el
contexto previo. En el procesamiento del lenguaje natural, un concepto central es el de
los **_word embeddings_**, vectores densos que representan palabras en un espacio
continuo donde las relaciones semánticas se reflejan en la geometría.

El aprendizaje de _embeddings_ puede realizarse mediante diferentes técnicas.
**Word2Vec** entrena modelos para predecir palabras a partir de su contexto en ventanas
de texto, utilizando estrategias como _negative sampling_. **GloVe** combina información
de coocurrencia global con factorización de matrices, integrando información local y
estadística global del corpus. Estas representaciones pueden preentrenarse en grandes
corpus y transferirse a tareas específicas, aunque es importante señalar que los
_embeddings_ también reflejan **sesgos presentes en los datos de entrenamiento**, los
cuales pueden identificarse y mitigarse mediante técnicas de neutralización o ajuste
post-entrenamiento.

## Mecanismo de atención

El mecanismo de atención constituye un componente fundamental en las arquitecturas
modernas de procesamiento de secuencias. Se implementa a través de tres vectores. El
vector **Query (Q)** representa lo que se está buscando. El vector **Key (K)** codifica
la información disponible que puede ser relevante. El vector **Value (V)** contiene el
contenido asociado para construir la representación final. El funcionamiento consiste en
comparar la _Query_ con cada _Key_ para calcular pesos de relevancia relativa, que se
aplican a los _Values_ correspondientes para generar representaciones contextuales.

Una analogía útil para fijar la intuición es la de una búsqueda de vídeos. La _Query_
corresponde a los términos introducidos en el buscador, las _Keys_ a los títulos de los
vídeos disponibles, y los _Values_ al contenido que se extrae de aquel título que guarda
mayor relación con la búsqueda. El mecanismo selecciona, en definitiva, la información
asociada a las claves más afines a la consulta.

Las tres matrices se obtienen a partir de la misma representación de entrada. Tanto si
la entrada es una frase como si es una imagen dividida en parches, se parte de una
matriz de _embeddings_ con codificación posicional que se multiplica por tres capas
lineales con parámetros independientes, produciendo respectivamente $\mathbf{Q}$,
$\mathbf{K}$ y $\mathbf{V}$.

```mermaid
flowchart LR
    frase["frase"] --> E["embeddings (E)"]
    imagen["imagen → parches"] --> E
    E --> Q["Q = E · W_Q"]
    E --> K["K = E · W_K"]
    E --> V["V = E · W_V"]
    Q --> QK["Q · K^T (relevancia)"]
    K --> QK
    QK --> SM["softmax"]
    SM --> OUT["· V"]
    V --> OUT
```

La operación completa se expresa de forma compacta como:

$$
\mathrm{Attention}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) =
\mathrm{softmax}\left(\frac{\mathbf{Q}\mathbf{K}^T}{\sqrt{d_K}}\right)\mathbf{V},
$$

donde $d_K$ es la dimensión de los vectores clave. La división por $\sqrt{d_K}$ escala
los productos internos para evitar que, al crecer la dimensión, los valores alcancen
magnitudes que saturen la función _softmax_ y degraden el gradiente.

### Atención multicabeza y máscara causal

La **atención multicabeza** ejecuta $h$ mecanismos de atención en paralelo, cada uno con
sus propias proyecciones, de modo que cada cabeza puede captar un tipo de relación
distinto. Con dimensión del modelo $d$, cada cabeza trabaja en un subespacio de
dimensión $d_K = d / h$, y sus resultados se concatenan y se proyectan:

$$
\mathrm{MultiHead}(\mathbf{X}) = \lbrack \mathrm{head}_1 \,\Vert\, \dots \,\Vert\,
\mathrm{head}_h \rbrack \, \mathbf{W}^O,
\qquad
\mathrm{head}_i = \mathrm{Attention}(\mathbf{X}\mathbf{W}_i^Q,
\mathbf{X}\mathbf{W}_i^K, \mathbf{X}\mathbf{W}_i^V).
$$

Aquí $\mathbf{W}_i^Q$, $\mathbf{W}_i^K$ y $\mathbf{W}_i^V$ son las proyecciones de la
cabeza $i$, $\Vert$ denota la concatenación y $\mathbf{W}^O$ la proyección de salida. En
un decodificador, la atención debe ser causal, de modo que la posición $i$ no vea las
posiciones posteriores. Para ello se suma $-\infty$ a las puntuaciones de las posiciones
futuras antes de la softmax, y sus pesos quedan en cero.

???+ example "Atención multicabeza causal"

    El ejemplo implementa la capa con una única proyección para $\mathbf{Q}$,
    $\mathbf{K}$ y $\mathbf{V}$, comprueba las propiedades de los pesos y contrasta el
    resultado con `F.scaled_dot_product_attention`, la versión fusionada de PyTorch.

    ```python title="atencion_multicabeza_causal.py" linenums="1"
    import math

    import torch
    import torch.nn.functional as F
    from torch import nn


    class AtencionMulticabeza(nn.Module):
        """Autoatención multicabeza con máscara causal opcional.

        Args:
            dim: Dimensión del modelo, divisible por el número de cabezas.
            cabezas: Número de cabezas de atención.
        """

        def __init__(self, dim: int, cabezas: int) -> None:
            super().__init__()
            self.cabezas = cabezas
            self.qkv = nn.Linear(dim, 3 * dim)
            self.salida = nn.Linear(dim, dim)

        def forward(
            self, x: torch.Tensor, causal: bool = False
        ) -> tuple[torch.Tensor, torch.Tensor]:
            lote, pasos, dim = x.shape
            d_cabeza = dim // self.cabezas
            qkv = self.qkv(x).view(lote, pasos, 3, self.cabezas, d_cabeza)
            q, k, v = qkv.permute(2, 0, 3, 1, 4)
            puntuaciones = q @ k.transpose(-2, -1) / math.sqrt(d_cabeza)
            if causal:
                unos = torch.ones(pasos, pasos, dtype=torch.bool)
                futuro = torch.triu(unos, diagonal=1)
                puntuaciones = puntuaciones.masked_fill(futuro, float("-inf"))
            pesos = F.softmax(puntuaciones, dim=-1)
            contexto = (pesos @ v).transpose(1, 2).reshape(lote, pasos, dim)
            return self.salida(contexto), pesos


    torch.manual_seed(0)
    capa = AtencionMulticabeza(dim=16, cabezas=4)
    x = torch.randn(2, 6, 16)
    y, pesos = capa(x, causal=True)

    print("Forma de la salida:", tuple(y.shape))
    print("Forma de los pesos:", tuple(pesos.shape))
    print("Filas que suman 1:", torch.allclose(pesos.sum(dim=-1), torch.ones(2, 4, 6)))
    print("Sin atención al futuro:", bool(pesos.triu(diagonal=1).abs().sum() == 0))

    # Misma operación con la implementación fusionada de PyTorch
    q, k, v = capa.qkv(x).view(2, 6, 3, 4, 4).permute(2, 0, 3, 1, 4)
    referencia = F.scaled_dot_product_attention(q, k, v, is_causal=True)
    manual = pesos @ v
    print("Igual a PyTorch:", torch.allclose(manual, referencia, atol=1e-6))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Forma de la salida: (2, 6, 16)
    Forma de los pesos: (2, 4, 6, 6)
    Filas que suman 1: True
    Sin atención al futuro: True
    Igual a PyTorch: True
    ```

    Los pesos tienen una matriz $6 \times 6$ por cabeza y por elemento del lote. Con la
    máscara causal, la parte triangular superior es nula y cada fila suma uno.

## _Transformers_

Los _Transformers_, introducidos en el artículo _Attention is All You Need_,
revolucionaron el procesamiento de secuencias al eliminar la necesidad de recurrir a
RNN, permitiendo un procesamiento paralelo de los datos. Desde una perspectiva
neurocientífica, los _Transformers_ presentan similitudes funcionales con las **máquinas
de Tolman-Eichenbaum (TEM)**, modelos computacionales del hipocampo que obtienen
información de diferentes entornos, realizan una autocorrelación para evaluar las
relaciones entre ellos (análoga al mecanismo de atención) y determinan la acción o
posición a tomar en función de dichas relaciones. La arquitectura se organiza en dos
componentes principales:

- **_Encoder_**: Procesa la secuencia de entrada y genera representaciones internas
  enriquecidas. Se encarga de transformar la entrada en una representación vectorial
  interna, aplicando mecanismos de _self-attention_ y _cross-attention_ para identificar
  las partes más relevantes.
- **_Decoder_**: Utiliza estas representaciones para generar la secuencia de salida de
  manera autoregresiva. Emplea la representación generada por el _encoder_, junto con
  información adicional, para generar nuevo contenido.

Cada bloque del _Transformer_ combina mecanismos de **autoatención (_self-attention_)**
y redes totalmente conectadas. Dado que los _Transformers_ no procesan los elementos de
manera secuencial, se incorporan **_positional encodings_** para preservar información
sobre el orden de los elementos. El **_multi-head attention_** constituye una extensión
clave que permite al modelo observar relaciones desde múltiples perspectivas
simultáneamente.

Existen múltiples variantes de la arquitectura _Transformer_:

- **BERT (_Bidirectional Encoder Representations from Transformers_)**: Utiliza
  únicamente el _encoder_. Su entrenamiento se basa en la enmascaración de palabras en
  un texto y la predicción de las mismas. Es especialmente eficaz en tareas de
  clasificación y análisis de sentimientos.
- **GPT (_Generative Pre-trained Transformer_)**: Utiliza solamente el _decoder_ y está
  orientado a la generación de texto. Se entrena proporcionando secuencias incompletas
  que el modelo debe completar. Es un **modelo autoregresivo**, donde la salida generada
  en el tiempo $t$ se utiliza como entrada en el tiempo $t+1$, lo que permite mantener
  coherencia en la generación.
- **_Autoencoders_ enmascarados**: Se aplican principalmente en modelos visuales.
  Dividen una imagen en múltiples parches, ocultan algunos de ellos, y el objetivo es
  reconstruir los parches faltantes, de manera análoga al entrenamiento de BERT pero
  aplicado al dominio visual.

Estas arquitecturas basadas en _Transformers_ han destacado especialmente en el ámbito
de la **inteligencia artificial generativa**, donde el modelo es capaz de generar nuevos
datos a partir de una distribución de probabilidades aprendida. Las alucinaciones que
pueden presentar estos modelos se deben a factores como la insuficiencia de datos, la
presencia de ruido o datos sucios, la falta de contexto o la ausencia de restricciones y
pautas adecuadas.

## Mixture of Experts

Los modelos de mayor tamaño resultan más eficientes respecto al número de muestras
necesarias para alcanzar un rendimiento dado, lo que ha motivado la búsqueda de formas
de escalar la capacidad sin incrementar proporcionalmente el coste de cómputo. La
**dispersión** (_sparsity_) constituye una nueva dimensión de escalado en este sentido:
los pesos aplicados dependen de la entrada, de modo que cada muestra recibe la misma
cantidad de cómputo pero atravesando pesos distintos según el caso.

La arquitectura **Mixture of Experts** (MoE) materializa esta idea mediante múltiples
**expertos**, cada uno implementado como una pequeña red, junto con una red adicional
denominada **_gating network_** que determina a qué experto dirigir cada entrada. Esta
red de encaminamiento produce una distribución de probabilidad mediante _softmax_ sobre
el conjunto de expertos, lo que permite seleccionar uno o varios de ellos
simultáneamente.

La implementación de un experto individual no difiere de una red densa convencional, con
una capa oculta y una activación no lineal:

```python title="mixture_of_experts.py" linenums="1"
import torch
import torch.nn as nn


class Expert(nn.Module):
    """Experto individual de una arquitectura Mixture of Experts.

    Args:
        input_dim: Dimensión del vector de entrada.
        hidden_dim: Número de unidades de la capa oculta.
        output_dim: Dimensión del vector de salida.
    """

    def __init__(self, input_dim: int, hidden_dim: int, output_dim: int) -> None:
        super().__init__()
        self.layer1 = nn.Linear(input_dim, hidden_dim)
        self.layer2 = nn.Linear(hidden_dim, output_dim)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """Propaga la entrada a través del experto.

        Args:
            x: Tensor de entrada de forma (batch, input_dim).

        Returns:
            Distribución de probabilidad sobre las clases de salida.
        """
        x = torch.relu(self.layer1(x))
        return torch.softmax(self.layer2(x), dim=1)
```

La red de encaminamiento tiene como particularidad que su capa de salida produce tantos
valores como expertos existan, de forma que cada valor indica el peso asignado al
experto correspondiente:

```python title="mixture_of_experts_2.py" linenums="1"
class Gating(nn.Module):
    """Red de encaminamiento que asigna pesos a cada experto.

    Args:
        input_dim: Dimensión del vector de entrada.
        num_experts: Número de expertos disponibles.
        dropout_rate: Probabilidad de desactivación de unidades.
    """

    def __init__(
        self, input_dim: int, num_experts: int, dropout_rate: float = 0.1
    ) -> None:
        super().__init__()
        self.layer1 = nn.Linear(input_dim, 128)
        self.dropout1 = nn.Dropout(dropout_rate)
        self.layer2 = nn.Linear(128, 256)
        self.leaky_relu1 = nn.LeakyReLU()
        self.dropout2 = nn.Dropout(dropout_rate)
        self.layer3 = nn.Linear(256, 128)
        self.leaky_relu2 = nn.LeakyReLU()
        self.dropout3 = nn.Dropout(dropout_rate)
        # La salida tiene tantas unidades como expertos
        self.layer4 = nn.Linear(128, num_experts)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """Calcula la distribución de pesos sobre los expertos.

        Args:
            x: Tensor de entrada de forma (batch, input_dim).

        Returns:
            Pesos normalizados de forma (batch, num_experts).
        """
        x = torch.relu(self.layer1(x))
        x = self.dropout1(x)
        x = self.leaky_relu1(self.layer2(x))
        x = self.dropout2(x)
        x = self.leaky_relu2(self.layer3(x))
        x = self.dropout3(x)
        return torch.softmax(self.layer4(x), dim=1)
```

El módulo final combina ambos componentes. Calcula los pesos mediante la red de
encaminamiento, evalúa todos los expertos y agrega sus salidas ponderadas:

```python title="mixture_of_experts_3.py" linenums="1"
class MoE(nn.Module):
    """Combina un conjunto de expertos mediante una red de encaminamiento.

    Args:
        trained_experts: Lista de expertos previamente entrenados.
    """

    def __init__(self, trained_experts: list[nn.Module]) -> None:
        super().__init__()
        self.experts = nn.ModuleList(trained_experts)
        num_experts = len(trained_experts)
        # Se asume que todos los expertos comparten la dimensión de entrada
        input_dim = trained_experts[0].layer1.in_features
        self.gating = Gating(input_dim, num_experts)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """Agrega las salidas de los expertos ponderadas por la red de encaminamiento.

        Args:
            x: Tensor de entrada de forma (batch, input_dim).

        Returns:
            Salida combinada de todos los expertos.
        """
        weights = self.gating(x)
        outputs = torch.stack([expert(x) for expert in self.experts], dim=2)
        # Se ajusta la forma de los pesos para que coincida con las salidas
        weights = weights.unsqueeze(1).expand_as(outputs)
        return torch.sum(outputs * weights, dim=2)
```

### Switch Transformer

El **Switch Transformer** aplica esta arquitectura al _Transformer_ sustituyendo la red
_feed-forward_ de cada bloque por una capa Mixture of Experts. Su comportamiento
presenta varias características de interés práctico.

En cuanto a precisión numérica, admite trabajar con precisión reducida respecto a
float32 pero no resulta estable con float16. Es además más propenso al sobreajuste, lo
que se compensa incrementando la tasa de _dropout_. A cambio, ofrece un mapeo eficiente
al _hardware_ y aprovecha tanto el paralelismo de datos como el paralelismo entre
expertos. Incrementar el número de expertos aumenta el número de parámetros del modelo
sin aumentar el número de operaciones en coma flotante por muestra, que es precisamente
la propiedad que justifica el enfoque. Los resultados superan a la red _feed-forward_
del modelo base incluso con solo dos expertos.

Dos mecanismos resuelven las dificultades que plantea el encaminamiento dinámico. El
primero es el **equilibrado de carga entre expertos** (_load balance across experts_),
que busca distribuir de forma homogénea la misma cantidad de _tokens_ a cada experto y
evitar así que unos pocos concentren el trabajo. El segundo responde a un problema de
implementación: el grafo de cómputo se compila de forma estática mientras que la
arquitectura es dinámica, puesto que el destino de cada _token_ se decide en tiempo de
ejecución. Compiladores como XLA exigen una forma fija para todos los tensores, de modo
que se introduce un hiperparámetro denominado **_capacity factor_** que fija la
capacidad máxima de cada experto. Cuando un experto alcanza su capacidad, los _tokens_
sobrantes se descartan.

## Cierre

Con las arquitecturas principales ya presentadas, el
[siguiente capítulo](section_6_other_paradigms.md) explora paradigmas de aprendizaje
complementarios como el aprendizaje multitarea, el _meta-learning_, el _few-shot
learning_ y los _autoencoders_, y cierra con un flujo de trabajo para desarrollar
modelos. Sigue a este porque describe formas de entrenar y reutilizar esas
arquitecturas.
