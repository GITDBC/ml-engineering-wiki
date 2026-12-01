---
authors: Daniel Bazo Correa
description:
    Modelo de capas TCP/IP, direccionamiento IPv4 con subredes y CIDR, puertos, TCP y
    UDP, DNS y herramientas de diagnóstico de conectividad.
title: TCP/IP
---

Los servidores y los equipos personales rara vez trabajan de forma aislada. Los modelos
de aprendizaje automático, como cualquier software que se ofrece como servicio, se
sirven a través de puertos, los contenedores se comunican por redes virtuales y las
instancias en la nube se organizan en subredes, de modo que razonar sobre la red es una
parte habitual de la administración del sistema.

## Modelo de capas

**TCP/IP** (_Transmission Control Protocol/Internet Protocol_) es el conjunto de
protocolos que sostiene la comunicación en internet. Los equipos finales, denominados
_hosts_, ejecutan las aplicaciones, y los _routers_ de los nodos intermedios reenvían
los paquetes entre redes. La comunicación se divide en cuatro capas, cada una de las
cuales presta un servicio a la superior y se comunica con su capa homóloga del otro
extremo:

| Capa            | Descripción                                        | Protocolos           |
| --------------- | -------------------------------------------------- | -------------------- |
| Aplicación      | Ofrece servicios a las aplicaciones.               | HTTP, DNS, SSH, DHCP |
| Transporte      | Transfiere datos extremo a extremo entre procesos. | TCP, UDP             |
| Internet        | Encamina los datos entre redes mediante _routers_. | IP, ICMP             |
| Acceso a la red | Entrega las tramas dentro de la red local.         | Ethernet, Wi-Fi, ARP |

Los protocolos de la tabla son HTTP, el sistema de nombres de dominio (_Domain Name
System_, DNS), SSH, DHCP (_Dynamic Host Configuration Protocol_), TCP, UDP (_User
Datagram Protocol_), IP (_Internet Protocol_), ICMP (_Internet Control Message
Protocol_) y ARP (_Address Resolution Protocol_), además de las tecnologías Ethernet y
Wi-Fi.

Al enviar datos, cada capa añade su información de control al inicio en forma de
**cabecera**, un proceso denominado **encapsulamiento** que el receptor deshace en
sentido inverso. Los _routers_ solo procesan hasta la capa de internet, por lo que la
fiabilidad de la comunicación se decide en la capa de transporte, en los equipos
finales.

## Direccionamiento IPv4

Una comunicación necesita identificar la interfaz de destino y el proceso que recibe los
datos. La **dirección MAC** (_Media Access Control_), de 6 bytes, identifica una tarjeta
de red y solo es válida dentro de la red local. La **dirección IP** identifica una
interfaz en una red de alcance global y puede cambiar al conectar el equipo a otra red.

Una dirección **IPv4** tiene 32 bits y se escribe como cuatro números decimales
separados por puntos, por ejemplo `192.168.1.130`. Una parte de esos bits identifica la
red a la que pertenece el equipo y el resto identifica al equipo dentro de ella.

La **máscara de red** indica qué parte es cuál. Se trata de otro número de 32 bits que
se escribe igual que una dirección, donde los bits a uno señalan la parte de la red y
los bits a cero la parte del equipo. Con la máscara `255.255.255.0`, los tres primeros
números (24 bits) identifican la red y el último (8 bits) al equipo, de modo que
`192.168.1.130` es el equipo `130` de la red `192.168.1.0`.

Escribir la máscara completa resulta farragoso, por lo que la notación **CIDR**
(_Classless Inter-Domain Routing_) indica únicamente cuántos bits forman la red, el
**prefijo**, tras una barra. Así, `192.168.1.0/24` equivale a la red `192.168.1.0` con
máscara `255.255.255.0`, porque esa máscara tiene 24 bits a uno.

El prefijo determina el tamaño de la red. En general, una red con prefijo $p$ deja $32 -
p$ bits para los equipos y contiene $2^{32 - p}$ direcciones. En el ejemplo anterior, $p
= 24$, de modo que quedan 8 bits para los equipos y la red contiene $2^8 = 256$
direcciones. Dos de ellas no se asignan a equipos. Son la dirección de red
(`192.168.1.0`), que identifica la propia red, y la de _broadcast_ (`192.168.1.255`),
que alcanza a todos sus equipos a la vez. Quedan así 254 direcciones utilizables.

| Prefijo | Máscara         | Direcciones totales | Equipos utilizables |
| ------- | --------------- | ------------------- | ------------------- |
| `/8`    | 255.0.0.0       | 16 777 216          | 16 777 214          |
| `/16`   | 255.255.0.0     | 65 536              | 65 534              |
| `/24`   | 255.255.255.0   | 256                 | 254                 |
| `/26`   | 255.255.255.192 | 64                  | 62                  |
| `/30`   | 255.255.255.252 | 4                   | 2                   |

Una red puede dividirse en subredes más pequeñas reservando algunos de los bits de los
equipos para identificar la subred, lo que alarga el prefijo. La red `192.168.1.0/24`
tiene 8 bits de equipo. Si se toman 2 de ellos, el prefijo pasa a `/26` y se obtienen
$2^2 = 4$ subredes. A cada una le quedan $32 - 26 = 6$ bits para los equipos, es decir,
$2^6 = 64$ direcciones, de las cuales 62 son utilizables al descontar la de red y la de
_broadcast_. Las cuatro subredes ocupan bloques consecutivos de 64 direcciones:

| Subred             | Direcciones     | Equipos utilizables |
| ------------------ | --------------- | ------------------- |
| `192.168.1.0/26`   | `.0` a `.63`    | `.1` a `.62`        |
| `192.168.1.64/26`  | `.64` a `.127`  | `.65` a `.126`      |
| `192.168.1.128/26` | `.128` a `.191` | `.129` a `.190`     |
| `192.168.1.192/26` | `.192` a `.255` | `.193` a `.254`     |

Algunos rangos (`10.0.0.0/8`, `172.16.0.0/12` y `192.168.0.0/16`) se reservan para redes
privadas, y los _routers_ de internet descartan los paquetes que los usan. Para que un
equipo con dirección privada acceda a internet, el _router_ de salida sustituye la
dirección de origen por una pública mediante **NAT** (_Network Address Translation_) y
conserva la correspondencia para devolver las respuestas. Entre las direcciones
reservadas destacan `127.0.0.1`, el _loopback_ que apunta al propio equipo, y `0.0.0.0`,
que en un servicio que escucha indica todas sus interfaces. La forma `0.0.0.0/0` designa
la ruta por defecto, que el equipo usa cuando ninguna otra coincide con el destino.

## Puertos, TCP y UDP

El **puerto** es un número de 16 bits, entre 0 y 65535, que distingue los procesos
dentro de un equipo. Un servidor escucha en un puerto conocido y cada cliente recibe un
puerto efímero por conexión. Dos procesos no pueden escuchar a la vez en la misma
dirección, puerto y protocolo. Los rangos habituales son:

| Rango         | Denominación        | Uso                                                                                           |
| ------------- | ------------------- | --------------------------------------------------------------------------------------------- |
| 0 a 1023      | Puertos conocidos   | Servicios estándar, como SSH (22), DNS (53) o HTTP (80).                                      |
| 1024 a 49151  | Puertos registrados | Aplicaciones concretas que se registran ante la IANA (_Internet Assigned Numbers Authority_). |
| 49152 a 65535 | Puertos dinámicos   | Puertos efímeros que el sistema asigna a los clientes.                                        |

En Linux, los puertos efímeros salen por defecto del rango 32768 a 60999.

La capa de transporte ofrece dos protocolos con propósitos distintos. **UDP** envía
datagramas sin conexión y con una cabecera mínima, lo que reduce la sobrecarga cuando la
fiabilidad no es lo más importante, como en DNS o en la transmisión multimedia, donde un
paquete perdido apenas afecta y una retransmisión resulta más perjudicial.

**TCP**, en cambio, proporciona una comunicación fiable y orientada a conexión que trata
la información como un flujo de bytes numerados y confirma su llegada. Antes de
transferir datos, ambos extremos establecen la conexión con el _three-way handshake_, un
intercambio de tres segmentos. El cliente envía un segmento con el indicador SYN
(_synchronize_, sincronizar) para solicitar la conexión, el servidor responde con SYN y
con ACK (_acknowledgment_, confirmar) y el cliente cierra el intercambio con un último
ACK. A partir de ese momento comienza la transferencia de datos.

Además de retransmitir los segmentos perdidos, TCP regula el ritmo de envío. El
**control de flujo** evita que un emisor rápido sature a un receptor lento mediante la
ventana de recepción que este anuncia, y el **control de congestión** reduce el ritmo
cuando se detectan pérdidas en la red. Cada retransmisión añade latencia, que repercute
en el tiempo de respuesta de un servicio.

## DNS

El **sistema de nombres de dominio** (DNS) traduce nombres legibles, como `example.com`,
a direcciones IP. Las consultas usan habitualmente UDP en el puerto 53 y recurren a TCP
cuando la respuesta no cabe en un datagrama. El equipo consulta primero el servidor
configurado en `/etc/resolv.conf`, y este reenvía la consulta a otros servidores hasta
llegar a los autoritativos de la zona. El comando `getent hosts` resuelve un nombre con
la misma configuración que usan las aplicaciones.

???+ example "Resolver un nombre con `getent`"

    ```bash title="Terminal" linenums="1"
    getent hosts example.com
    ```

    ```plaintext title="Salida esperada" linenums="1"
    2606:4700:10::6814:179a example.com
    2606:4700:10::ac42:93f3 example.com
    ```

Este comando prioriza las direcciones IPv6 cuando el nombre dispone de ellas. Con
`getent ahostsv4` se obtienen las IPv4.

## Herramientas de diagnóstico

En entornos de desarrollo y de administración de sistemas es habitual inspeccionar el
estado de la red, identificar qué puertos están en uso o verificar la conectividad con
servicios remotos. Estas tareas se apoyan en un conjunto reducido de herramientas que
pueden faltar en las distribuciones mínimas y en las imágenes de contenedor.

???+ example "Inspección de red y puertos"

    Instalación de las herramientas necesarias, que incluyen `ss` (paquete `iproute2`) y
    `nc` (_netcat_):

    ```bash title="Terminal" linenums="1"
    sudo apt install iproute2 netcat-openbsd
    ```

    Una vez instaladas, es posible listar los puertos TCP y UDP en escucha junto con el
    proceso que los utiliza:

    ```bash title="Terminal" linenums="1"
    sudo ss -tulnp
    ```

    Para localizar el proceso que está utilizando un puerto específico, como el 9000:

    ```bash title="Terminal" linenums="1"
    sudo ss -tlnp 'sport = :9000'
    ```

    Las conexiones TCP ya establecidas se listan con un filtro de estado:

    ```bash title="Terminal" linenums="1"
    ss -tn state established
    ```

    Por último, para comprobar la conectividad con un servicio concreto se indican la
    dirección y el puerto de destino. La opción `-z` se limita a comprobar si el puerto
    acepta conexiones, sin enviar datos, y `-v` muestra el resultado:

    ```bash title="Terminal" linenums="1"
    nc -zv localhost 5433
    ```

El paquete `iproute2` incluye además el comando `ip`, que permite consultar el
encaminamiento del sistema. Junto con `ping` y `traceroute`, completa las herramientas
básicas de diagnóstico. El comando `traceroute` se instala con el paquete del mismo
nombre.

| Comando                | Descripción                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `ip route`             | Muestra la tabla de encaminamiento del sistema.                                      |
| `ip route get 8.8.8.8` | Indica por qué interfaz y con qué dirección origen se enviaría un destino.           |
| `ping -c 4 host`       | Envía mensajes ICMP de eco y mide el tiempo de ida y vuelta.                         |
| `traceroute host`      | Revela los saltos de la ruta mediante datagramas con TTL (_Time To Live_) creciente. |

`ip route get` indica la puerta de enlace (_gateway_), es decir, el _router_ al que se
entrega el tráfico destinado a otras redes, junto con la interfaz y la dirección origen
para un destino remoto.

???+ example "Consultar la ruta hacia un destino"

    ```bash title="Terminal" linenums="1"
    ip route get 8.8.8.8
    ```

    ```plaintext title="Salida esperada" linenums="1"
    8.8.8.8 via 192.168.48.1 dev eth0 src 192.168.49.117 uid 1000
        cache
    ```

La trama Ethernet se dirige a la MAC del _router_ `192.168.48.1`, mientras que el
datagrama IP conserva como destino final `8.8.8.8`. Como la pasarela y la dirección
origen difieren en el tercer octeto, ambas solo pertenecen a la misma red con una
máscara más corta que `/24`, por ejemplo `/23`.

Estos conceptos son la base sobre la que los contenedores se comunican entre sí y con el
exterior. El capítulo de [contenedores](../../06_operations/section_1_containers.md)
describe sus redes virtuales y el mapeo de puertos.
