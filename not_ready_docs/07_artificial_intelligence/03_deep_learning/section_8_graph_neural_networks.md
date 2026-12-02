---
authors: Daniel Bazo Correa
description: Fundamentos de las Redes Neuronales de Grafos.
title: Redes Neuronales de Grafos
---

!!! warning "Contenido sin revisar"

    El contenido de esta página no ha sido revisado ni corregido, por lo que puede
    estar incompleto, contener errores o presentar información desactualizada. Además,
    es posible que esté desordenado, carezca de una estructura clara o incluya notas
    copiadas directamente.

Este capítulo introduce las redes neuronales de grafos, su representación matemática,
las propiedades estructurales, los métodos de predicción sobre datos relacionales y las
capas de paso de mensajes.

## Grafos y sus aplicaciones

En numerosos dominios del mundo real, como las redes sociales, la economía o los
sistemas de comunicaciones, los datos no se organizan de forma tabular, sino que adoptan
de manera natural una estructura relacional. Este tipo de datos se describe de forma más
adecuada mediante grafos, ya que permiten representar explícitamente las relaciones
entre entidades. El uso de grafos proporciona una representación más rica y expresiva,
capaz de capturar dependencias complejas entre los elementos de un sistema y de reflejar
interacciones que difícilmente pueden modelarse mediante estructuras vectoriales
tradicionales.

Desde un punto de vista conceptual, pueden distinguirse dos grandes categorías. Por un
lado, los grafos naturales, que surgen de manera intrínseca en el dominio de estudio,
como una red social, una red biológica o una red de transporte. Por otro lado, las
representaciones basadas en grafos, en las que estructuras originalmente no relacionales
se reinterpretan como grafos para facilitar su análisis computacional. En ambos casos,
el aprendizaje automático sobre grafos presenta desafíos adicionales frente a otros
tipos de datos, debido a su tamaño arbitrario, su compleja topología, la ausencia de un
orden fijo en los nodos, la posible dinámica temporal y la coexistencia de múltiples
tipos de información o modalidades.

## Arquitectura

El aprendizaje automático sobre grafos puede entenderse como un proceso en el que un
grafo se introduce como entrada a un modelo, típicamente una Red Neuronal de Grafos
(Graph Neural Network, GNN), con el objetivo de generar una predicción. Dependiendo del
problema planteado, dicha predicción puede consistir en la asignación de etiquetas a
nodos individuales, la inferencia de enlaces inexistentes, o la clasificación,
comparación o generación de grafos completos o subgrafos.

Un elemento central en este proceso es la representación de los nodos. Dado un nodo $u$,
se define una función que lo proyecta a un espacio vectorial de dimensión finita,

$$
f: u \rightarrow \mathbb{R}^d,
$$

donde el vector resultante constituye una representación densa que captura tanto
información estructural del grafo como, cuando está disponible, atributos propios del
nodo. Estas representaciones, también denominadas _embeddings_, son la base sobre la que
operan los modelos de aprendizaje y permiten aplicar técnicas de Deep Learning a datos
relacionales.

## Tipos de tareas en grafos

Las tareas de aprendizaje sobre grafos pueden organizarse según el nivel de granularidad
al que se aplica la predicción. Existen tareas a nivel de nodo, cuyo objetivo es
predecir propiedades individuales, como ocurre en la clasificación de nodos o la
estimación de su relevancia. También se consideran tareas a nivel de enlace, orientadas
a predecir relaciones faltantes, un problema habitual en la finalización de grafos de
conocimiento o en sistemas de recomendación. A un nivel intermedio se sitúan las tareas
sobre subgrafos, mientras que, finalmente, las tareas a nivel de grafo completo buscan
asignar categorías globales, comparar grafos entre sí o analizar su evolución y
generación, como sucede en simulaciones de sistemas complejos.

## Componentes y definición de un grafo

Un grafo se compone de un conjunto de nodos o vértices, denotado por $N$, y un conjunto
de enlaces o aristas, denotado por $E$. El sistema completo se representa como $G(N,
E)$. Para definir un grafo es necesario especificar ambos conjuntos, aunque en algunos
casos la representación es única y en otros pueden existir múltiples alternativas
igualmente válidas. En la práctica, la forma en que se asignan los enlaces resulta
especialmente relevante, ya que determina la estructura relacional del sistema y
condiciona los patrones que pueden ser aprendidos.

Los grafos pueden clasificarse según la naturaleza de sus enlaces. En los grafos no
dirigidos, los enlaces no tienen orientación y existe simetría entre los nodos
conectados. En los grafos dirigidos, en cambio, cada enlace tiene una dirección
definida, lo que introduce una asimetría en las relaciones y permite modelar flujos,
jerarquías o dependencias causales.

## Propiedades de los nodos

En grafos no dirigidos, el grado de un nodo $i$, denotado como $K_i$, corresponde al
número de enlaces adyacentes a dicho nodo. El grado medio del grafo se obtiene como

$$
\langle K \rangle = \frac{1}{N} \sum_{i=1}^{N} K_i = \frac{2E}{N},
$$

donde cada enlace contribuye dos veces al cómputo total del grado. Esta magnitud ofrece
una primera aproximación a la densidad de conexiones del grafo.

En grafos dirigidos, el concepto de grado se descompone en grado de entrada
(_in-degree_), que cuenta los enlaces que llegan al nodo, y grado de salida
(_out-degree_), que cuenta los enlaces que parten de él. El grado total resulta de la
suma de ambos, y su valor promedio se relaciona directamente con el número de enlaces
existentes en el grafo.

Un caso particular lo constituyen los grafos bipartitos, en los que los nodos pueden
dividirse en dos conjuntos disjuntos de tal forma que cada enlace conecta un nodo de un
conjunto con uno del otro, sin enlaces internos dentro de un mismo conjunto. Este tipo
de grafos es frecuente en problemas de recomendación y análisis de relaciones
usuario-objeto.

## Representación matricial de los grafos

Una de las representaciones más habituales de un grafo es la matriz de adyacencia $A \in
\mathbb{R}^{N \times N}$, definida como

$$
A_{ij} = 1 \quad \text{si existe un enlace entre los nodos } i \text{ y } j,
$$

y $A_{ij} = 0$ en caso contrario. En grafos no dirigidos, la matriz es simétrica,
mientras que en grafos dirigidos generalmente no lo es, reflejando la direccionalidad de
las relaciones.

Las matrices de adyacencia suelen ser muy dispersas, ya que la mayoría de las posibles
conexiones no existen. Por esta razón, en grafos grandes resulta más eficiente emplear
representaciones basadas en listas de adyacencia, que almacenan únicamente los enlaces
presentes y reducen el coste computacional.

Además, los grafos pueden incorporar atributos en nodos o enlaces, como pesos, rangos o
tipos. En grafos ponderados, la matriz de adyacencia se generaliza a una matriz de pesos
$W$, donde cada entrada refleja la intensidad o relevancia de la relación. También
pueden existir bucles propios o _self-loops_, representados en la diagonal principal,
así como multigrafos, en los que múltiples enlaces entre dos nodos codifican distintas
propiedades.

## Conectividad y componentes

La conectividad describe la posibilidad de desplazarse entre nodos siguiendo los enlaces
del grafo. Un grafo completamente conectado permite alcanzar cualquier nodo desde
cualquier otro, mientras que la presencia de nodos aislados da lugar a subgrafos
independientes o componentes conexas. En grafos dirigidos, la conectividad puede ser más
sutil, ya que la dirección de los enlaces puede impedir alcanzar ciertos nodos, dando
lugar a componentes fuertemente conectadas, en las que existe un camino dirigido entre
cualquier par de nodos del componente.

## Características estructurales y medidas de centralidad

En el aprendizaje sobre grafos se distinguen las características estructurales, que
describen la posición de un nodo dentro del grafo, y las características atributivas,
que reflejan propiedades propias del nodo o del enlace. Entre las características
estructurales más relevantes se encuentran el grado y diversas medidas de centralidad,
que cuantifican diferentes nociones de importancia de un nodo.

La centralidad de vector propio asigna mayor importancia a los nodos que están
conectados con otros nodos importantes. Formalmente, la centralidad $C$ satisface la
relación

$$
\lambda C = A C,
$$

donde $A$ es la matriz de adyacencia y $\lambda > 0$ es una constante de normalización.
Esta definición implica que la importancia de un nodo depende recursivamente de la
importancia de sus vecinos.

La centralidad de intermediación (_betweenness centrality_) mide la relevancia de un
nodo en función del número de caminos más cortos entre pares de nodos que pasan por él,
reflejando su papel como intermediario en la red. Por su parte, la centralidad de
cercanía (_closeness centrality_) evalúa cuán próximo se encuentra un nodo al resto,
considerando la suma de las distancias mínimas hacia los demás nodos del grafo.

Otra medida fundamental es el coeficiente de _clustering_, que cuantifica hasta qué
punto los vecinos de un nodo están conectados entre sí. Valores próximos a uno indican
una alta densidad de triángulos locales, mientras que valores cercanos a cero reflejan
una estructura más dispersa.

## Graphlets y patrones locales

Los _graphlets_ son pequeños subgrafos inducidos que permiten capturar patrones locales
de conectividad. Un caso particular es la _ego-network_, que se construye alrededor de
un nodo central, denominado _ego_, junto con sus vecinos directos o _alters_. Este tipo
de estructuras resulta especialmente útil para analizar la influencia local de un nodo
en redes sociales o para estudiar comportamientos específicos dentro de comunidades.

El estudio de graphlets no isomorfos, es decir, subgrafos con estructuras distintas,
permite identificar y comparar patrones locales característicos de un grafo. A partir de
ellos se definen propiedades como el grado, el coeficiente de _clustering_ y el vector
de grado de graphlets (_Graphlet Degree Vector_), que cuenta cuántos graphlets de cada
tipo están asociados a un nodo. Estas herramientas proporcionan una descripción
detallada de la estructura local y resultan de gran valor en el análisis y aprendizaje
automático sobre grafos.

## Predicción de enlaces y métodos basados en similitud

En la tarea de predicción de enlaces, el objetivo es inferir relaciones inexistentes a
partir de la estructura observada del grafo. Un enfoque habitual consiste en considerar
todos los pares de nodos no conectados y asignarles una puntuación que refleje la
probabilidad de que exista un enlace entre ellos. Esta puntuación se calcula a partir de
características construidas para cada pareja de nodos, aunque la simple concatenación de
características individuales puede provocar pérdida de información estructural.

Entre las métricas locales más utilizadas se encuentra el número de vecinos comunes
entre dos nodos, que captura el solapamiento de sus entornos inmediatos. Para introducir
una normalización se emplea el coeficiente de Jaccard, definido como la razón entre la
intersección y la unión de los conjuntos de vecinos. Otra métrica relevante es el índice
de Adamic-Adar, que pondera los vecinos comunes de forma inversamente proporcional a su
grado, penalizando nodos muy conectados.

A nivel global, cuando las distancias entre nodos superan los dos saltos, se utilizan
métricas que consideran el grafo completo, como el _global neighborhood overlap_, el
índice Katz o potencias de la matriz de adyacencia, que capturan la conectividad a mayor
escala.

## Métodos kernel para grafos

Los métodos basados en _kernels_ consisten en definir funciones de similitud entre
grafos en lugar de construir explícitamente características. Un _kernel_ entre dos
grafos $G$ y $G'$ mide su similitud mediante una función $K(G, G')$ que es simétrica y
semidefinida positiva, lo que garantiza la existencia de una representación implícita en
un espacio de características.

Entre los _kernels_ más utilizados se encuentran los _graphlet kernels_, que representan
cada grafo como un vector de frecuencias de subgrafos pequeños, y el _kernel_ de
Weisfeiler-Lehman, que se basa en un proceso iterativo de _relabeling_. En este último,
cada nodo recibe inicialmente una etiqueta según sus características y, en cada
iteración, la actualiza combinándola con las de sus vecinos. El histograma de etiquetas
obtenido tras varias iteraciones describe el grafo, y el _kernel_ mide la similitud
entre esos histogramas.

## Redes neuronales de grafos

Las GNN aprenden la representación de cada nodo combinando sus propias características
con las de su vecindad. A diferencia de una red densa, que trata cada nodo de forma
aislada, la estructura del grafo decide qué nodos pueden influirse entre sí. Las
secciones siguientes presentan el mecanismo común de paso de mensajes y dos capas
representativas, la convolucional y la de atención.

### Difusión y paso de mensajes

El **grado** de un nodo $i$ es el número de nodos con los que está conectado, $d_i =
\sum_j A_{ij}$, donde $\mathbf{A}$ es la matriz de adyacencia. Los grados se agrupan en
la **matriz de grados** $\mathbf{D}$, diagonal con $D_{ii} = d_i$. A partir de ambas se
define la **adyacencia normalizada simétrica**

$$
\mathbf{A}' = \mathbf{D}^{-1/2} \mathbf{A} \mathbf{D}^{-1/2},
\qquad A'_{ij} = \frac{A_{ij}}{\sqrt{d_i d_j}},
$$

que pondera cada conexión según el grado de sus dos extremos. La operación básica sobre
un grafo es la **difusión**, un suavizado de las características de los nodos según la
topología. Para una característica escalar por nodo, agrupada en $\mathbf{x} \in
\mathbb{R}^n$, el valor actualizado del nodo $i$ es

$$
x'_i = \sum_{j \in \mathcal{N}(i)} A_{ij} \, x_j,
$$

donde $\mathcal{N}(i)$ es el conjunto de nodos conectados con $i$, su vecindad a un
salto. Las GNN explotan esta idea mediante el **paso de mensajes** (_message passing_).
Cada nodo recibe las características de sus vecinos y las agrega con una suma o una
media. Al apilar $L$ pasos, la representación de cada nodo incorpora información de su
vecindad a $L$ saltos. Un número excesivo de capas provoca el **sobresuavizado**
(_oversmoothing_), en el que las representaciones de nodos distintos convergen hacia
valores parecidos y dejan de ser distinguibles. Por ello las GNN suelen tener entre dos
y cuatro capas.

### Redes convolucionales de grafos

La **Graph Convolutional Network** (GCN), de Kipf y Welling (2016), convierte el paso de
mensajes en una sola operación matricial. Cada capa proyecta las características con una
matriz de pesos, promedia las de los vecinos y aplica una no linealidad:

$$
\mathbf{H}^{(l+1)} = \sigma\left( \hat{\mathbf{D}}^{-1/2} \hat{\mathbf{A}}
\hat{\mathbf{D}}^{-1/2} \mathbf{H}^{(l)} \mathbf{W}^{(l)} \right).
$$

Aquí $\mathbf{H}^{(l)}$ es la matriz de representaciones de los nodos en la capa $l$,
con $\mathbf{H}^{(0)} = \mathbf{X}$ las características de entrada, $\mathbf{W}^{(l)}$
son los pesos aprendibles y $\sigma$ es una no linealidad, normalmente ReLU. La matriz
$\hat{\mathbf{A}} = \mathbf{A} + \mathbf{I}$ añade bucles propios para que cada nodo
incluya sus características en el promedio, y $\hat{\mathbf{D}}$ es su matriz de grados.
La normalización evita que un nodo con muchos vecinos acumule vectores de mayor magnitud
y que las activaciones crezcan sin control al repetir la operación en varias capas. Para
un nodo concreto, la actualización es

$$
\mathbf{h}_i^{(l+1)} = \sigma\left( \sum_{j \in \mathcal{N}(i) \cup \{i\}}
\frac{1}{\sqrt{\hat{d}_i \hat{d}_j}} \, \mathbf{W}^{(l)} \mathbf{h}_j^{(l)} \right),
$$

con $\hat{d}_i = 1 + d_i$ el grado tras añadir el bucle propio.

### Redes de atención de grafos

La **Graph Attention Network** (GAT), de Veličković y colaboradores (2018), sustituye
los coeficientes fijos de la GCN por pesos que cada nodo aprende para sus vecinos, de
forma análoga a la atención de un _Transformer_. Primero se calcula una puntuación no
normalizada para cada arista de $i$ a su vecino $j$:

$$
e_{ij} = \text{LeakyReLU}\left( \mathbf{a}^\top \lbrack \mathbf{W} \mathbf{h}_i \,\Vert\,
\mathbf{W} \mathbf{h}_j \rbrack \right),
$$

donde $\mathbf{W}$ es una transformación lineal compartida, $\Vert$ denota la
concatenación y $\mathbf{a}$ es un vector aprendible que reduce el resultado a un
número. Después, una softmax convierte las puntuaciones de la vecindad en pesos que
suman uno:

$$
\alpha_{ij} = \frac{\exp(e_{ij})}{\sum_{k \in \mathcal{N}(i) \cup \{i\}} \exp(e_{ik})},
\qquad
\mathbf{h}_i' = \sigma\left( \sum_{j \in \mathcal{N}(i) \cup \{i\}} \alpha_{ij} \,
\mathbf{W} \mathbf{h}_j \right).
$$

Como en la atención de un _Transformer_, el nodo $i$ actúa como consulta y sus vecinos
como claves y valores. La GAT suele usar **atención multicabeza** con $K$ mecanismos
independientes. En las capas ocultas se concatenan sus salidas, y en la capa de salida
se promedian porque se necesita un único conjunto de puntuaciones por clase. Dado que el
vector $\mathbf{a}$ multiplica una concatenación, puede dividirse en una mitad para el
nodo origen y otra para el destino. La puntuación pasa a ser $e_{ij} =
\text{LeakyReLU}(s_i + t_j)$, con $s_i$ y $t_j$ calculados por separado, lo que permite
construir toda la matriz de puntuaciones por _broadcasting_ sin concatenar pares de
nodos.

### Lectura global en grafos completos

Para clasificar un grafo entero hace falta resumir las representaciones de todos sus
nodos en un único vector. Esa agregación, denominada **lectura global** (_readout_) o
_pooling_, debe ser invariante al orden de los nodos, ya que un grafo no tiene un orden
natural. Por eso se emplean operadores simétricos como la suma, la media o el máximo
sobre los nodos.

???+ example "GCN y GAT con pocas etiquetas"

    El ejemplo genera un grafo sintético de dos comunidades, con aristas mucho más
    frecuentes dentro de cada comunidad que entre ellas, y con características de nodo
    apenas informativas. Solo seis nodos tienen etiqueta. Se compara un perceptrón que
    ignora el grafo con una GCN y una GAT de una sola cabeza, ambas escritas con
    matrices densas. La exactitud es la media sobre los nodos sin etiqueta en cinco
    semillas.

    ```python title="gcn_gat_pocas_etiquetas.py" linenums="1"
    import torch
    import torch.nn.functional as F
    from torch import nn


    def grafo_sintetico(
        n: int = 60, dim: int = 8
    ) -> tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
        """Crea un grafo de dos comunidades con características poco informativas.

        Args:
            n: Número de nodos, repartidos a partes iguales entre las dos clases.
            dim: Dimensión de las características de cada nodo.

        Returns:
            Matriz de adyacencia simétrica, características y etiquetas.
        """
        y = (torch.arange(n) >= n // 2).long()
        prob = torch.where(y[:, None] == y[None, :], 0.25, 0.02)
        adyacencia = torch.triu((torch.rand(n, n) < prob).float(), diagonal=1)
        adyacencia = adyacencia + adyacencia.T
        x = torch.randn(n, dim) + 0.3 * y[:, None]
        return adyacencia, x, y


    def normalizar(adyacencia: torch.Tensor) -> torch.Tensor:
        """Calcula la adyacencia renormalizada D^(-1/2) (A + I) D^(-1/2) de la GCN."""
        a_hat = adyacencia + torch.eye(adyacencia.shape[0])
        d_inv_raiz = a_hat.sum(dim=1).pow(-0.5)
        return d_inv_raiz[:, None] * a_hat * d_inv_raiz[None, :]


    class CapaGCN(nn.Module):
        """Proyección lineal seguida de la media ponderada sobre los vecinos."""

        def __init__(self, entrada: int, salida: int) -> None:
            super().__init__()
            self.lineal = nn.Linear(entrada, salida)

        def forward(self, x: torch.Tensor, a_norm: torch.Tensor) -> torch.Tensor:
            return a_norm @ self.lineal(x)


    class CapaGAT(nn.Module):
        """Capa de atención con una sola cabeza sobre una adyacencia densa."""

        def __init__(self, entrada: int, salida: int) -> None:
            super().__init__()
            self.lineal = nn.Linear(entrada, salida, bias=False)
            self.a_origen = nn.Parameter(0.1 * torch.randn(salida))
            self.a_destino = nn.Parameter(0.1 * torch.randn(salida))

        def forward(self, x: torch.Tensor, adyacencia: torch.Tensor) -> torch.Tensor:
            wh = self.lineal(x)
            # La puntuación e_ij = LeakyReLU(s_i + t_j) evita concatenar pares de nodos
            origen = (wh @ self.a_origen)[:, None]
            destino = (wh @ self.a_destino)[None, :]
            puntuacion = F.leaky_relu(origen + destino, 0.2)
            conectados = (adyacencia + torch.eye(adyacencia.shape[0])) > 0
            pesos = F.softmax(puntuacion.masked_fill(~conectados, float("-inf")), dim=1)
            return pesos @ wh


    class Red(nn.Module):
        """Red de dos capas con una capa de grafo intercambiable."""

        def __init__(self, tipo: str, entrada: int, oculto: int = 16) -> None:
            super().__init__()
            capa = {"MLP": None, "GCN": CapaGCN, "GAT": CapaGAT}[tipo]
            self.tipo = tipo
            if capa is None:
                self.capa1 = nn.Linear(entrada, oculto)
                self.capa2 = nn.Linear(oculto, 2)
            else:
                self.capa1, self.capa2 = capa(entrada, oculto), capa(oculto, 2)

        def forward(self, x: torch.Tensor, grafo: torch.Tensor) -> torch.Tensor:
            if self.tipo == "MLP":
                return self.capa2(F.relu(self.capa1(x)))
            return self.capa2(F.relu(self.capa1(x, grafo)), grafo)


    def precision_prueba(tipo: str, semilla: int) -> float:
        """Entrena con 6 nodos etiquetados y devuelve la exactitud en el resto."""
        torch.manual_seed(semilla)
        adyacencia, x, y = grafo_sintetico()
        grafos = {"MLP": None, "GCN": normalizar(adyacencia), "GAT": adyacencia}
        entrenamiento = torch.tensor([0, 1, 2, 30, 31, 32])
        prueba = torch.ones(len(y), dtype=torch.bool)
        prueba[entrenamiento] = False
        modelo = Red(tipo, x.shape[1])
        optimizador = torch.optim.Adam(modelo.parameters(), lr=0.01, weight_decay=5e-4)
        for _ in range(200):
            salida = modelo(x, grafos[tipo])
            perdida = F.cross_entropy(salida[entrenamiento], y[entrenamiento])
            optimizador.zero_grad()
            perdida.backward()
            optimizador.step()
        prediccion = modelo(x, grafos[tipo]).argmax(dim=1)
        return (prediccion[prueba] == y[prueba]).float().mean().item()


    for tipo in ["MLP", "GCN", "GAT"]:
        exactitudes = [precision_prueba(tipo, semilla) for semilla in range(5)]
        print(f"{tipo}: {sum(exactitudes) / len(exactitudes):.3f}")
    ```

    ```plaintext title="Salida esperada" linenums="1"
    MLP: 0.556
    GCN: 0.922
    GAT: 0.856
    ```

    El perceptrón apenas supera el azar porque las características casi no distinguen
    las clases. Las dos capas de grafo promedian las características de la vecindad y
    explotan la estructura de comunidades, lo que eleva la exactitud por encima de 0,85.
    Las diferencias entre GCN y GAT dependen del problema y de la semilla, y no indican
    que una arquitectura sea mejor en general.

Las implementaciones densas son didácticas pero no escalan a grafos grandes, que son
dispersos. **PyTorch Geometric** representa un grafo con `Data`, que guarda las
características de los nodos y una lista de aristas `edge_index` con una columna por
arista, e incluye capas como `GCNConv` y `GATConv` que operan sobre esa lista.

???+ example "Grafo y capa GCN en PyTorch Geometric"

    ```python title="grafo_capa_gcn_pytorch.py" linenums="1"
    import torch
    from torch_geometric.data import Data
    from torch_geometric.nn import GCNConv

    torch.manual_seed(0)
    # Cada columna de edge_index es una arista dirigida (origen, destino)
    aristas = torch.tensor([[0, 1, 1, 2], [1, 0, 2, 1]])
    grafo = Data(x=torch.randn(3, 4), edge_index=aristas)
    capa = GCNConv(in_channels=4, out_channels=2)
    print(grafo)
    print(tuple(capa(grafo.x, grafo.edge_index).shape))
    ```

    ```plaintext title="Salida esperada" linenums="1"
    Data(x=[3, 4], edge_index=[2, 4])
    (3, 2)
    ```

    El grafo tiene tres nodos con cuatro características y cuatro aristas dirigidas, que
    representan dos aristas no dirigidas. `GCNConv` devuelve una representación de dos
    dimensiones para cada nodo.

## Cierre

El [siguiente capítulo](section_9_reinforcement_learning.md) presenta el aprendizaje por
refuerzo, un paradigma en el que un agente aprende a decidir mediante la interacción con
un entorno y un sistema de recompensas, sin ejemplos etiquetados. Sigue a este porque
pasa de aprender a partir de datos estáticos a aprender a partir de la interacción.
