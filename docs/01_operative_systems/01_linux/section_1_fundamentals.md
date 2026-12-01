---
authors: Daniel Bazo Correa
description:
    Conceptos esenciales de GNU/Linux, la terminal, los comandos básicos, la
    administración de usuarios, los procesos y la automatización.
title: Fundamentos
---

GNU/Linux es el sistema sobre el que se ejecuta la mayor parte de la infraestructura
donde se desarrolla y se despliega software, desde servidores hasta clústeres de
unidades de procesamiento gráfico (_Graphics Processing Unit_, GPU). Conocer su entorno
de trabajo es, por ello, la base de la ingeniería de software.

## Bibliografía

- NetworkChuck. (2023). _60 comandos de Linux que NECESITAS saber (en 10 minutos)_
  \[Vídeo\]. YouTube. <https://www.youtube.com/watch?v=gd7BXuUQ91w>
- DeciLearn. (2023). _Linux Para Principiantes - Curso completo_ \[Vídeo\]. YouTube.
  <https://youtu.be/jVQKk8IB9pA>

## Introducción

<figure markdown="span">
  ![Logo de Linux](../../assets/img/docs/logos/linux-logo.png)
  <figcaption>Logo de Linux, representado por la mascota Tux.</figcaption>
</figure>

**Linux** no es un sistema operativo completo, sino un **_kernel_** de software libre
desarrollado inicialmente por Linus Torvalds. Su código fuente es público, lo que
permite a cualquier persona examinarlo, modificarlo, contribuir a su desarrollo o crear
su propia distribución.

El _kernel_ de Linux se combina con las utilidades del proyecto **GNU** (_GNU's Not
Unix_), que aportan las herramientas esenciales del entorno de usuario, como
compiladores, intérpretes de comandos y bibliotecas básicas. Por esta razón, la
denominación más precisa para referirse al sistema es **GNU/Linux**.

GNU/Linux se caracteriza por ser una plataforma robusta, segura y flexible, capaz de
adaptarse tanto a entornos personales como a infraestructuras críticas, incluyendo
servidores y sistemas embebidos. Esta versatilidad ha hecho de él el sistema
predominante en entornos distribuidos y plataformas en la nube, aunque también encuentra
un lugar destacado en el ámbito doméstico.

El modelo de desarrollo abierto, sustentado por una comunidad global de desarrolladores
y usuarios, facilita una evolución constante y ha dado lugar a múltiples proyectos que
integran el _kernel_ con diferentes herramientas, entornos gráficos y gestores de
paquetes.

Cuando estos componentes se combinan con configuraciones específicas, se obtiene una
**distribución**. Ejemplos representativos como Ubuntu, Debian, Fedora o Arch Linux
ilustran cómo un mismo núcleo puede ajustarse a contextos de uso muy distintos.

## La terminal

La interacción directa con el sistema se realiza principalmente a través de la terminal
o **_shell_**, un intérprete de comandos que traduce las órdenes del usuario en acciones
ejecutables. Aunque existen alternativas modernas, **Bash** se mantiene como la _shell_
más extendida y estandarizada.

<figure markdown="span">
  ![Ventana de una shell o terminal en Pop!_OS](../../assets/img/docs/linux/linux-shell-example.png)
  <figcaption>Ejemplo de una ventana de <em>shell</em> o terminal en Pop!_OS.</figcaption>
</figure>

Los comandos disponibles en la terminal presentan una sintaxis basada en un nombre
principal, un conjunto de opciones que modifican su comportamiento y una serie de
argumentos que especifican el objetivo de la acción.

???+ example "Anatomía de un comando"

    El comando `ls -l /home/usuario` combina el nombre principal `ls`, que lista los
    archivos y directorios, con la opción `-l`, que indica que la información se muestre
    en formato detallado, y el argumento `/home/usuario`, que especifica la ubicación
    del directorio cuyo contenido se desea visualizar.

El propio sistema facilita la consulta y el aprendizaje mediante documentación
integrada. Herramientas como `man` y `help` documentan el uso de los comandos, y `type`
permite distinguir entre utilidades externas, comandos internos de la _shell_ o alias
definidos por el usuario.

Los manuales se encuentran organizados en secciones que agrupan la información según su
naturaleza, lo que permite acceder de manera más precisa a la documentación. Las
secciones más comunes son las siguientes:

1. **Comandos de usuario**: Incluye programas ejecutables y comandos que pueden
   invocarse desde la _shell_. Por ejemplo, `ls` y `cp`.
2. **Llamadas al sistema**: Documenta las funciones proporcionadas por el _kernel_ que
   permiten a los programas interactuar con el sistema operativo. Por ejemplo, `open()`
   y `read()`.
3. **Funciones de biblioteca**: Contiene funciones disponibles en bibliotecas estándar,
   como la biblioteca C (`libc`). Por ejemplo, `printf()` y `malloc()`.
4. **Archivos especiales y dispositivos**: Describe archivos del sistema y dispositivos
   especiales ubicados en `/dev` u otras rutas del sistema de archivos. Por ejemplo,
   `/dev/null`.
5. **Formatos de archivo y convenciones**: Incluye descripciones de formatos de archivo,
   convenciones de configuración y estructuras de datos. Por ejemplo, `/etc/passwd`.
6. **Juegos y diversiones**: Contiene documentación sobre juegos, ejemplos o programas
   de entretenimiento incluidos en el sistema.
7. **Miscelánea**: Agrupa temas varios, convenciones, estándares o programas que no
   encajan en otras secciones.
8. **Comandos de administración del sistema**: Incluye comandos reservados para la
   administración y configuración del sistema, normalmente accesibles solo por el
   superusuario (`root`). Por ejemplo, `mount` y `useradd`.

Al consultar un manual es posible especificar la sección deseada para acceder
directamente a la información relevante.

???+ example "Secciones del manual"

    El comando `man 3 printf` muestra la documentación de la función de biblioteca
    `printf()`, mientras que `man 1 printf` se refiere al comando de usuario homónimo.

No todos los comandos cuentan con una sección específica en el manual. En algunos casos,
la información solo está disponible a través de otras herramientas de ayuda o de
documentación externa.

## Comandos básicos

La interacción cotidiana con el sistema se apoya en un conjunto de comandos
fundamentales que permiten administrarlo, navegar por su estructura de directorios y
manipular información.

Entre ellos, `pwd` indica el directorio de trabajo actual, `ls` permite explorar el
contenido de los directorios mostrando información detallada, permisos o archivos
ocultos, y `cd` posibilita el desplazamiento entre directorios.

<figure markdown="span">
  ![Ejemplo de los comandos pwd, ls y cd](../../assets/img/docs/linux/linux-comandos-pwd-ls-cd.png)
  <figcaption>Ejemplo de los comandos pwd, ls y cd.</figcaption>
</figure>

La creación de elementos básicos se realiza con `touch` para archivos y `mkdir` para
directorios. La lectura de archivos puede efectuarse mediante `cat`, adecuada para
contenidos breves, o `less`, que permite una navegación paginada en textos extensos. La
gestión de archivos y directorios se completa con `cp` para copiar, `mv` para mover o
renombrar, y `rm` o `rmdir` para eliminar elementos.

También son habituales utilidades como `whoami`, que identifica al usuario activo,
`useradd`, que crea nuevas cuentas, y `wget`, que descarga recursos desde la red.

!!! danger "`rm` no envía nada a la papelera"

    A diferencia de los gestores de archivos gráficos, `rm` elimina de forma inmediata y
    definitiva, sin paso intermedio por ninguna papelera. La combinación `rm -rf`, que
    borra de manera recursiva y sin pedir confirmación, es la forma más rápida de
    destruir un directorio completo por error, especialmente si la ruta se construye a
    partir de una variable que puede estar vacía.

    Conviene comprobar la ruta antes de ejecutar la orden, por ejemplo listándola con
    `ls`, y emplear `rm -i` cuando se borre de forma interactiva.

El catálogo real de comandos es mucho más amplio, y el comportamiento de cada uno puede
alterarse mediante sus opciones, por lo que enumerarlos todos resulta impracticable. En
su lugar, la opción `--help` está disponible en prácticamente cualquier comando y resume
su uso, las opciones admitidas y una breve descripción de su funcionalidad. También son
útiles la documentación oficial y los motores de búsqueda, aunque explorar el propio
sistema resulta igualmente enriquecedor, preferiblemente en un entorno controlado como
una máquina virtual.

La siguiente tabla recopila los comandos de uso más frecuente, algunos de los cuales se
describen con detalle en los apartados posteriores:

| Comando   | Función                                                                                | Ejemplo de uso                          |
| --------- | -------------------------------------------------------------------------------------- | --------------------------------------- |
| `pwd`     | Muestra el directorio de trabajo actual.                                               | `pwd`                                   |
| `ls`      | Lista el contenido de directorios, mostrando información detallada y archivos ocultos. | `ls -la /home/usuario`                  |
| `cd`      | Cambia el directorio de trabajo.                                                       | `cd /var/log`                           |
| `touch`   | Crea archivos vacíos.                                                                  | `touch archivo.txt`                     |
| `mkdir`   | Crea nuevos directorios.                                                               | `mkdir proyecto`                        |
| `cat`     | Muestra el contenido de archivos pequeños.                                             | `cat archivo.txt`                       |
| `less`    | Visualiza archivos largos de forma paginada.                                           | `less archivo_grande.txt`               |
| `cp`      | Copia archivos o directorios.                                                          | `cp archivo.txt /home/usuario/backup/`  |
| `mv`      | Mueve o renombra archivos o directorios.                                               | `mv archivo.txt documento.txt`          |
| `rm`      | Elimina archivos.                                                                      | `rm archivo.txt`                        |
| `rmdir`   | Elimina directorios vacíos.                                                            | `rmdir directorio_vacio`                |
| `whoami`  | Muestra el usuario activo.                                                             | `whoami`                                |
| `useradd` | Crea nuevas cuentas de usuario.                                                        | `sudo useradd nuevo_usuario`            |
| `passwd`  | Cambia la contraseña de un usuario.                                                    | `sudo passwd usuario`                   |
| `man`     | Accede a la documentación integrada de los comandos.                                   | `man ls`                                |
| `wget`    | Descarga archivos desde la red.                                                        | `wget https://ejemplo.com/archivo.zip`  |
| `ssh`     | Abre una sesión remota segura en otro equipo.                                          | `ssh usuario@192.168.1.10`              |
| `chmod`   | Modifica los permisos de archivos y directorios.                                       | `chmod 755 script.sh`                   |
| `chown`   | Cambia el propietario de archivos o directorios.                                       | `chown usuario:grupo archivo.txt`       |
| `find`    | Busca archivos y directorios según criterios específicos.                              | `find /home -name "*.txt"`              |
| `grep`    | Busca cadenas de texto dentro de archivos.                                             | `grep "error" log.txt`                  |
| `tar`     | Comprime o descomprime archivos y directorios.                                         | `tar -czvf backup.tar.gz /home/usuario` |
| `zip`     | Comprime archivos y directorios en formato ZIP.                                        | `zip -r nombre.zip nombre_directorio`   |
| `unzip`   | Descomprime archivos en formato ZIP.                                                   | `unzip nombre.zip`                      |
| `df`      | Muestra el espacio disponible en los sistemas de archivos.                             | `df -h`                                 |
| `du`      | Muestra el tamaño de archivos y directorios.                                           | `du -sh /home/usuario`                  |
| `top`     | Muestra los procesos en ejecución y el uso de recursos en tiempo real.                 | `top`                                   |
| `ps`      | Lista los procesos en ejecución.                                                       | `ps aux`                                |
| `kill`    | Envía una señal a un proceso identificado por su identificador (PID).                  | `kill -15 1234`                         |

## Estructura de directorios

El almacenamiento se organiza siguiendo una estructura jerárquica unificada en forma de
árbol cuyo origen se encuentra en el directorio raíz (`/`). A diferencia de otros
sistemas operativos, no existen unidades identificadas por letras. Todos los
dispositivos de almacenamiento se incorporan a esta jerarquía mediante el proceso de
montaje.

<figure markdown="span">
  ![Jerarquía de los directorios de Linux](../../assets/img/docs/linux/linux-file-system.png)
  <figcaption>Jerarquía de los directorios de Linux. <a href="https://goldinscrib.hashnode.dev/the-linux-file-system">Referencia</a></figcaption>
</figure>

Dentro de esta estructura destacan una serie de directorios esenciales:

- `/boot`: Alberga los componentes necesarios para el arranque del sistema, incluidos el
  _kernel_ y el gestor **GRUB** (_GRand Unified Bootloader_), el programa que se muestra
  al iniciar el equipo y que permite seleccionar el sistema operativo cuando existen
  varias instalaciones.
- `/etc`: Concentra los archivos de configuración en formato de texto plano, que
  determinan el comportamiento del sistema y de sus servicios.
- `/bin` y `/sbin`: Contienen los ejecutables imprescindibles para la operación básica y
  la administración del sistema.
- `/home`: Contiene los espacios de trabajo de los usuarios, mientras que `/root` se
  reserva exclusivamente para el superusuario.
- `/var`: Almacena datos variables como registros (_logs_), colas y bases de datos.
- `/dev`, `/proc` y `/sys`: Proporcionan representaciones virtuales del hardware y del
  estado interno del _kernel_, lo que permite un acceso sistemático y controlado a los
  recursos del sistema.

En la imagen siguiente, correspondiente a un equipo con Arch Linux, cada entrada del
menú de GRUB representa un _kernel_ instalado (`linux`, `linux-lts` y `linux-zen`) junto
con su variante de recuperación (_fallback initramfs_), y la última opción da acceso a
la configuración del _firmware_ UEFI (_Unified Extensible Firmware Interface_).

<figure markdown="span">
  ![Menú del gestor de arranque GRUB en Arch Linux](../../assets/img/docs/linux/linux-grub-menu.jpg)
  <figcaption>Menú de GRUB con varias entradas de arranque en Arch Linux.</figcaption>
</figure>

Entre los directorios del usuario, uno de los más visitados es el directorio oculto
`~/.cache`, que almacena datos temporales generados por diversas aplicaciones para
acelerar operaciones. En esta ubicación, las herramientas de gestión de dependencias
mantienen sus propios directorios de **caché**, donde guardan paquetes descargados,
compilaciones intermedias y metadatos. Ejemplos representativos son `~/.cache/uv` para
el gestor de paquetes uv de Python o `~/.cache/pip` para pip.

Con el tiempo, estos directorios de caché pueden acumular un volumen considerable de
datos. Para identificar qué directorios consumen más espacio en disco resulta útil el
comando `du` con opciones que limitan la profundidad de exploración.

???+ example "Comprobar el espacio ocupado por directorios"

    Para visualizar el tamaño de cada subdirectorio inmediato dentro del directorio
    personal del usuario:

    ```bash title="Terminal" linenums="1"
    du -h --max-depth=1 ~
    ```

    Este comando muestra el espacio ocupado por cada directorio en formato legible (`-h`
    de _human-readable_), limitando la exploración a un solo nivel de profundidad.
    Resulta especialmente práctico para detectar directorios de caché que han crecido de
    forma descontrolada y que pueden limpiarse sin afectar al funcionamiento del
    sistema.

## Usuarios y grupos

GNU/Linux es un sistema multiusuario en el que la seguridad y el control de acceso se
articulan mediante un modelo basado en usuarios, grupos y permisos. Este enfoque permite
que múltiples personas trabajen simultáneamente en el mismo sistema sin interferir entre
sí, y garantiza al mismo tiempo la protección de los recursos y la estabilidad del
entorno.

Los permisos no se asignan únicamente a individuos, sino que también se agrupan mediante
**grupos**, que actúan como conjuntos de privilegios compartidos.

Cada usuario dispone de un **grupo primario**, asociado por defecto a los archivos que
crea, y puede pertenecer a varios **grupos secundarios** que amplían sus capacidades,
como ocurre con el grupo `sudo`, destinado a la ejecución controlada de tareas
administrativas.

### Permisos

Cada archivo o directorio define privilegios de **lectura**, **escritura** y
**ejecución** para tres categorías claramente diferenciadas: 1) el **propietario**, 2)
el **grupo** asociado, y 3) el resto de usuarios, denominados **otros**. Esta última
categoría representa a cualquier usuario que no sea el propietario del archivo ni
miembro del grupo asociado.

Este esquema limita el acceso indebido a los recursos. Por encima de estas restricciones
se sitúa el **superusuario**, identificado como `root`, que posee control total sobre el
sistema y puede ignorar el modelo de permisos convencional.

El sistema evalúa los permisos siguiendo un orden de prioridad estricto. Primero
comprueba si el usuario es el propietario, en cuyo caso aplica los permisos
correspondientes. Si no lo es, verifica si pertenece al grupo y, solo cuando no se
cumple ninguna de estas condiciones, se aplican los permisos definidos para otros.

<figure markdown="span">
  ![Esquema de los permisos de Linux](../../assets/img/docs/linux/linux-file-permissions.png)
  <figcaption>Esquema de los permisos de Linux. <a href="https://bytebytego.com/guides/linux-file-permission-illustrated/">Referencia</a></figcaption>
</figure>

Los permisos se visualizan habitualmente mediante el comando `ls -l`, que muestra una
cadena simbólica como `rwxr-xr--`. Esta notación agrupa los permisos en tres bloques de
tres caracteres, correspondientes al propietario, al grupo y a otros, respectivamente.
Cada carácter indica si el permiso de lectura (`r`), escritura (`w`) o ejecución (`x`)
está concedido. Cuando un permiso no está habilitado, se sustituye por un guion. En la
salida completa de `ls -l`, la cadena va precedida de un carácter que indica el tipo de
elemento, `-` para un archivo regular y `d` para un directorio.

!!! warning "Los permisos significan otra cosa en un directorio"

    Sobre un archivo, `r` permite leer su contenido, `w` modificarlo y `x` ejecutarlo.
    El significado cambia sobre un directorio. Así, `r` permite listar los nombres que
    contiene, `w` permite crear, renombrar y borrar entradas dentro de él, y `x` permite
    atravesarlo para acceder a lo que hay debajo.

    De ahí se derivan dos consecuencias que suelen sorprender. Un directorio con `r`
    pero sin `x` permite ver los nombres de los archivos, pero no abrirlos. Y los
    permisos `w` y `x` sobre un directorio bastan para borrar un archivo que hay
    dentro, aunque ese archivo pertenezca a otro usuario y no conceda permiso de
    escritura.

???+ example "Interpretar permisos con `ls -l`"

    Al ejecutar `ls -l` sobre un archivo se obtiene una cadena de permisos como la
    siguiente:

    ```plaintext title="permisos.txt" linenums="1"
    rwxr-xr--
    ```

    La cadena se divide en bloques de tres caracteres (`rwx`, `r-x` y `r--`) que
    representan los permisos del propietario, del grupo y de los demás usuarios:

    | Permiso       | Propietario | Grupo | Otros |
    | ------------- | ----------- | ----- | ----- |
    | Lectura (r)   | ✔           | ✔     | ✔     |
    | Escritura (w) | ✔           | ✖     | ✖     |
    | Ejecución (x) | ✔           | ✔     | ✖     |

    En este contexto:

    - **Propietario**: Tiene permisos completos sobre el archivo, por lo que puede leer
      su contenido, modificarlo y ejecutarlo si se trata de un archivo ejecutable.
    - **Grupo**: Posee permisos de lectura y ejecución, lo que le permite abrir y
      ejecutar el archivo, pero no modificarlo.
    - **Otros**: Solo cuentan con permiso de lectura, por lo que pueden consultar el
      contenido del archivo, pero no ejecutarlo ni realizar cambios sobre él.

    Siguiendo la misma lógica, `r--` indica que únicamente se permite la lectura,
    mientras que `rw-` permite lectura y escritura, pero no ejecución.

### Modificación de permisos

Los permisos de archivos y directorios se modifican con el comando `chmod`, que admite
dos notaciones principales, la **octal** y la **simbólica**.

En la notación octal, cada permiso tiene un valor numérico fijo, donde la lectura
equivale a 4, la escritura a 2 y la ejecución a 1. La suma de estos valores determina el
permiso final para cada categoría. El comando recibe habitualmente tres dígitos que
representan de izquierda a derecha los permisos del propietario, del grupo y de otros.
La tabla siguiente recoge las ocho combinaciones posibles de cada dígito.

| Valor octal | Cadena simbólica | Permisos                        |
| ----------- | ---------------- | ------------------------------- |
| 0           | `---`            | Ninguno.                        |
| 1           | `--x`            | Ejecución.                      |
| 2           | `-w-`            | Escritura.                      |
| 3           | `-wx`            | Escritura y ejecución.          |
| 4           | `r--`            | Lectura.                        |
| 5           | `r-x`            | Lectura y ejecución.            |
| 6           | `rw-`            | Lectura y escritura.            |
| 7           | `rwx`            | Lectura, escritura y ejecución. |

???+ example "Notación octal"

    Los comandos siguientes crean un archivo, le asignan el valor 754 y muestran sus
    permisos con `stat`, que ofrece la cadena simbólica, el valor octal y el nombre.

    ```bash title="Terminal" linenums="1"
    touch archivo
    chmod 754 archivo
    stat -c "%A %a %n" archivo
    ```

    ```plaintext title="Salida esperada" linenums="1"
    -rwxr-xr-- 754 archivo
    ```

    Al aplicar `chmod 754 archivo`, cada dígito resulta de sumar los valores de los
    permisos concedidos. El propietario obtiene el valor 7 (4 + 2 + 1), lo que equivale
    a lectura, escritura y ejecución. El grupo recibe el valor 5 (4 + 1), es decir,
    lectura y ejecución, pero no escritura. El resto de usuarios obtiene el valor 4, que
    corresponde únicamente a lectura.

Por otra parte, la notación simbólica utiliza letras para identificar a los sujetos, `u`
para el propietario, `g` para el grupo, `o` para otros y `a` para todos, además de
emplear operadores para añadir, quitar o asignar permisos.

???+ example "Notación simbólica"

    - **Añadir permisos de ejecución a todos**: `chmod a+x backup.sh`. El operador `+`
      suma el permiso de ejecución (`x`) a todas las categorías (`a` de _all_).
    - **Dar acceso de lectura al grupo**: `chmod g+r backup.sh`. Únicamente el grupo
      (`g`) recibe el atributo de lectura (`r`).
    - **Retirar permisos de escritura a otros**: `chmod o-w backup.sh`. El operador `-`
      garantiza que cualquier permiso de escritura previo para terceros sea revocado,
      sin alterar los permisos del propietario o del grupo.
    - **Asignación exacta de permisos**: `chmod g=rx backup.sh`. El operador `=`
      establece que el grupo tenga lectura y ejecución, y elimina de una sola vez
      cualquier otro permiso previo, como el de escritura.

    Partiendo de un archivo con permisos `rw--w-rw-` (626), cada comando modifica los
    permisos y `stat` muestra el resultado, que coincide con lo descrito en los puntos
    anteriores.

    ```bash title="Terminal" linenums="1"
    touch backup.sh
    chmod 626 backup.sh
    stat -c "%A" backup.sh
    chmod a+x backup.sh && stat -c "%A" backup.sh
    chmod g+r backup.sh && stat -c "%A" backup.sh
    chmod o-w backup.sh && stat -c "%A" backup.sh
    chmod g=rx backup.sh && stat -c "%A" backup.sh
    ```

    ```plaintext title="Salida esperada" linenums="1"
    -rw--w-rw-
    -rwx-wxrwx
    -rwxrwxrwx
    -rwxrwxr-x
    -rwxr-xr-x
    ```

El comando `umask` define los permisos **por defecto** de los nuevos archivos y
directorios. Mientras que `chmod` modifica permisos existentes, `umask` actúa como una
máscara que restringe los permisos máximos iniciales.

Para los archivos, el sistema parte de un valor máximo de lectura y escritura para todos
y, para los directorios, de permisos completos. El valor de `umask` indica qué permisos
deben eliminarse automáticamente, de modo que cuanto más restrictiva sea la máscara, más
limitados serán los permisos resultantes.

???+ example "Máscara `umask`"

    Con la máscara `022`:

    - **Archivo nuevo**: El sistema parte de los permisos máximos `rw-rw-rw-` (lectura y
      escritura para todos). La máscara elimina los permisos de escritura para el grupo
      y para otros, por lo que el archivo se crea con permisos finales `rw-r--r--`.
    - **Directorio nuevo**: El sistema parte de permisos máximos `rwxrwxrwx` (lectura,
      escritura y ejecución para todos). Al aplicar la misma máscara se eliminan los
      permisos de escritura para el grupo y para otros, lo que resulta en permisos
      finales `rwxr-xr-x`.

    Los comandos siguientes lo comprueban.

    ```bash title="Terminal" linenums="1"
    umask 022
    touch nuevo_archivo
    mkdir nuevo_directorio
    stat -c "%A %n" nuevo_archivo nuevo_directorio
    ```

    ```plaintext title="Salida esperada" linenums="1"
    -rw-r--r-- nuevo_archivo
    drwxr-xr-x nuevo_directorio
    ```

### Propiedad de archivos

Además de los permisos, cada archivo y directorio posee un **propietario** y un
**grupo** que determinan quién ejerce la autoridad principal sobre él.

El comando `chown` permite modificar esta propiedad, es decir, definir quién es el dueño
y a qué grupo pertenece un recurso. A diferencia de `chmod`, que puede ser utilizado por
el propietario del archivo para ajustar sus permisos, `chown` requiere privilegios
administrativos para cambiar el usuario propietario, ya que esta operación implica
transferir el control efectivo del recurso.

Este comando permite modificar solo el usuario propietario, solo el grupo o ambos de
forma simultánea, y puede aplicarse de manera recursiva a directorios completos.

???+ example "Cambiar propietario con `chown`"

    Para asignar la propiedad de un directorio llamado `proyecto` al usuario `ana`:

    ```bash title="Terminal" linenums="1"
    sudo chown ana proyecto
    ```

    Tras ejecutar el comando, `ana` es la propietaria del directorio, mientras que el
    grupo permanece sin cambios. Para cambiar solo el grupo a `desarrolladores`:

    ```bash title="Terminal" linenums="1"
    sudo chown :desarrolladores proyecto
    ```

    El propietario actual se mantiene, pero el grupo asociado pasa a ser
    `desarrolladores`. Para cambiar el propietario y el grupo de forma simultánea:

    ```bash title="Terminal" linenums="1"
    sudo chown ana:desarrolladores proyecto
    ```

    Por último, para aplicar los cambios de manera recursiva a todos los archivos y
    subdirectorios contenidos en `proyecto`:

    ```bash title="Terminal" linenums="1"
    sudo chown -R ana:desarrolladores proyecto
    ```

!!! warning "Alcance de los cambios recursivos con `sudo`"

    La opción `-R` aplica el cambio a todo el árbol de directorios, y `sudo` elimina
    cualquier restricción que hubiera impedido hacerlo. Un error en la ruta puede dejar
    inservible una parte del sistema, y ejecutar `sudo chown -R` sobre `/` o sobre
    `/usr` obliga en la práctica a reinstalar.

    La precaución básica consiste en usar rutas relativas desde el directorio correcto,
    o rutas absolutas escritas por completo, y nunca una variable sin comprobar que
    tiene valor.

## Procesos y servicios

Un **proceso** es un **programa en ejecución**. Cuando un usuario inicia un programa, el
sistema operativo carga el archivo binario en memoria, asigna los recursos necesarios y
lo transforma en un proceso activo.

Cada proceso es gestionado por el _kernel_ y recibe un identificador único denominado
**PID** (_Process ID_). Todos los procesos forman una jerarquía cuyo origen es el
proceso con PID 1, que en las distribuciones actuales es **`systemd`**. El _kernel_ lo
lanza al arrancar y actúa como ancestro de todos los demás. Cuando un programa lanza
otro, como ocurre cuando la terminal ejecuta `ls`, el primero actúa como proceso padre y
el segundo como proceso hijo.

Además del PID, cada proceso registra el **PPID** (_Parent Process ID_), que identifica
al proceso que lo creó, y el **UID** (_User ID_), que indica el usuario que lo ejecuta y
determina sus permisos sobre los archivos y los recursos del sistema.

A lo largo de su ciclo de vida, un proceso puede encontrarse en distintos estados, que
van desde la ejecución activa hasta la espera o la finalización:

| Estado                  | Código | Descripción                                                                        |
| ----------------------- | ------ | ---------------------------------------------------------------------------------- |
| _Running_               | `R`    | En ejecución o listo para ejecutarse.                                              |
| _Sleeping_              | `S`    | Esperando un evento, como una entrada del usuario o una lectura de disco.          |
| _Uninterruptible sleep_ | `D`    | En espera ininterrumpible, asociada normalmente a operaciones de entrada y salida. |
| _Stopped_               | `T`    | Pausado, por ejemplo mediante `Ctrl + Z`.                                          |
| _Zombie_                | `Z`    | Finalizado, pero sin que su proceso padre haya registrado la finalización.         |

El estado y el consumo de recursos de los procesos pueden supervisarse mediante `ps`,
que ofrece una instantánea, o mediante `top` y `htop`, que muestran su comportamiento en
tiempo real.

### Señales

Las **señales** son mecanismos que permiten comunicar eventos a un proceso en ejecución.
Funcionan como mensajes que pueden solicitar la terminación, la pausa, la reanudación o
la recarga de la configuración de un proceso. Las señales más utilizadas son las
siguientes:

| Señal     | Nombre    | Número | Función                                                                             |
| --------- | --------- | ------ | ----------------------------------------------------------------------------------- |
| `SIGTERM` | Terminate | 15     | Solicita al proceso que cierre de manera ordenada.                                  |
| `SIGKILL` | Kill      | 9      | Fuerza la terminación inmediata del proceso, sin posibilidad de reacción.           |
| `SIGHUP`  | Hangup    | 1      | Avisa del cierre de la sesión y solicita a los _daemons_ recargar su configuración. |
| `SIGSTOP` | Stop      | 19     | Pausa el proceso sin liberarlo de la memoria.                                       |
| `SIGCONT` | Continue  | 18     | Reanuda un proceso previamente detenido.                                            |

El comando `kill` envía estas señales a procesos concretos identificados por su PID.
Cuando el PID no se conoce, `pkill` permite operar directamente sobre el nombre del
proceso. Los usuarios solo pueden enviar señales a sus propios procesos, de modo que
interactuar con procesos de otros usuarios o del sistema requiere privilegios de
superusuario mediante `sudo`.

El teclado también genera señales durante la ejecución de un proceso en primer plano. La
combinación `Ctrl + C` envía `SIGINT` e interrumpe la ejecución del proceso activo,
mientras que `Ctrl + Z` envía `SIGTSTP` y deja el proceso detenido. Desde ese estado
puede reanudarse en primer plano con `fg` o en segundo plano con `bg`.

???+ example "Finalizar procesos por PID y por nombre"

    La forma estándar de `kill` envía la señal `SIGTERM`, que permite al proceso
    finalizar de manera ordenada y liberar sus recursos:

    ```bash title="Terminal" linenums="1"
    kill 1234
    ```

    Si el proceso no responde a `SIGTERM`, es posible forzar su terminación inmediata
    mediante `SIGKILL`:

    ```bash title="Terminal" linenums="1"
    kill -9 1234
    ```

    Cuando un proceso de Python se queda bloqueado o sin responder, como ocurre con
    frecuencia con _notebooks_ de Jupyter o _scripts_ de larga duración, resulta
    práctico utilizar `pkill` para finalizar todos los procesos asociados a un nombre
    determinado sin necesidad de conocer sus PID individuales:

    ```bash title="Terminal" linenums="1"
    pkill python
    ```

!!! danger "`kill -9` y `pkill` actúan sin contemplaciones"

    La señal `SIGKILL`, que `kill -9` envía, no puede ser interceptada por el proceso,
    de modo que este termina sin ejecutar su rutina de cierre. El resultado puede ser
    trabajo sin guardar, archivos a medio escribir o bloqueos que quedan sin liberar.
    Conviene intentar primero `kill -15`, que envía `SIGTERM` y permite al proceso
    terminar de forma ordenada, y reservar `SIGKILL` para cuando no responda.

    `pkill python` es más peligroso de lo que parece, porque termina todos los
    procesos cuyo nombre coincida, incluidos los que no se pretendía tocar. Conviene
    comprobar antes qué se va a eliminar con `pgrep -a python`, y acotar el alcance con
    `pkill -u $USER python` para limitarlo a los procesos del usuario actual.

La señal `SIGHUP` tiene además una consecuencia práctica importante. Cuando una sesión
de terminal se cierra, ya sea de forma voluntaria o por una pérdida de conexión, el
sistema envía `SIGHUP` a todos los procesos asociados a ella y estos terminan. Para
evitarlo en tareas de larga duración, el comando **`nohup`** (_no hang up_) hace que el
proceso ignore esta señal y continúe ejecutándose tras el cierre de la sesión. Cuando la
salida estándar es una terminal, esta y la salida de error se redirigen por defecto al
archivo `nohup.out` del directorio de trabajo.

???+ example "Mantener un proceso activo tras cerrar sesión"

    Para ejecutar un _script_ de Python que debe permanecer activo aunque se cierre la
    terminal o finalice la conexión remota:

    ```bash title="Terminal" linenums="1"
    nohup python script_entrenamiento.py &
    ```

    El símbolo `&` al final envía el proceso al segundo plano y libera la terminal para
    continuar trabajando. La combinación de `nohup` con `&` resulta idónea para tareas
    de larga duración, como entrenamientos de modelos de aprendizaje automático o
    procesamiento masivo de datos.

### _Daemons_

Los **_daemons_** son procesos diseñados para ejecutarse en segundo plano de manera
continua, sin depender de la sesión de un usuario. Proporcionan servicios permanentes
como servidores web, acceso remoto por SSH (_Secure Shell_) o tareas programadas.

A diferencia de los procesos interactivos, los _daemons_ se desvinculan de su terminal
original y son adoptados por `systemd`, lo que garantiza su ejecución continua incluso
cuando el usuario que los inició cierra su sesión.

Por convención, muchos _daemons_ tienen nombres terminados en `d`, como `sshd` para la
gestión de conexiones SSH, `httpd` para el servicio web (`apache2` en Debian), `crond`
(`cron` en Debian) para las tareas programadas y `systemd` para el control de servicios
y procesos del sistema. Por razones de seguridad, los _daemons_ no deben ejecutarse como
`root` salvo que sea estrictamente necesario.

El control de los _daemons_ se realiza mediante `systemctl`, que permite iniciar,
detener, reiniciar y habilitar servicios de manera uniforme:

| Comando                      | Función                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------- |
| `sudo systemctl start sshd`  | Inicia el _daemon_ y crea el proceso correspondiente.                            |
| `sudo systemctl stop sshd`   | Detiene el _daemon_.                                                             |
| `sudo systemctl status sshd` | Muestra el estado, el PID y el consumo de recursos del _daemon_.                 |
| `sudo systemctl enable sshd` | Configura el _daemon_ para que se inicie automáticamente al arrancar el sistema. |

## Acceso remoto con SSH

La mayor parte de los servidores no tienen pantalla ni teclado a su alcance, y buena
parte del trabajo de ingeniería consiste en operar máquinas remotas, como un servidor de
pruebas o un equipo con GPU donde se ejecutan los entrenamientos.

El protocolo **SSH** resuelve esta necesidad al abrir una sesión de terminal en otro
equipo a través de la red, con toda la comunicación cifrada. Su uso no se limita a la
administración, ya que muchos entornos de desarrollo pueden trabajar sobre una conexión
SSH, de modo que el código se edita en el equipo local mientras se ejecuta en el
servidor.

SSH sigue un modelo cliente-servidor. El equipo remoto ejecuta el _daemon_ `sshd`, que
atiende conexiones en el puerto 22 por defecto, y el equipo local utiliza el cliente
`ssh` para conectarse a él. La conexión viaja sobre TCP (_Transmission Control
Protocol_), tal como se describe en
[TCP/IP](../../05_infrastructure/03_networking/section_1_tcpip.md).

<figure markdown="span">
  ![Funcionamiento del protocolo SSH](../../assets/img/docs/linux/linux-ejemplo-protocolo-ssh.png)
  <figcaption>Funcionamiento del protocolo SSH. <a href="https://www.ssh.com/academy/ssh">Referencia</a></figcaption>
</figure>

La conexión básica requiere el nombre de usuario y la dirección del equipo remoto. Si el
servidor escucha en un puerto distinto del 22, se indica con la opción `-p`. La primera
vez que se conecta a un equipo, el cliente muestra la huella de su clave y pide
confirmación. Una vez aceptada, la guarda en `~/.ssh/known_hosts`, de modo que cualquier
cambio posterior en la huella genera un aviso, ya que podría indicar una suplantación
del servidor.

???+ example "Conectarse a un equipo remoto"

    El comando siguiente abre una sesión en el equipo `192.168.1.10` con el usuario
    `usuario`:

    ```bash title="Terminal" linenums="1"
    ssh usuario@192.168.1.10
    ```

    Para un servidor que escucha en el puerto 2222:

    ```bash title="Terminal" linenums="1"
    ssh -p 2222 usuario@192.168.1.10
    ```

### Autenticación con claves

SSH admite la autenticación por contraseña, pero la práctica habitual es emplear un par
de **claves asimétricas**. La **clave privada** permanece en el equipo local y no se
comparte nunca. La **clave pública** se copia al servidor, en el archivo
`~/.ssh/authorized_keys` del usuario remoto. Durante la conexión, el servidor plantea un
desafío que solo puede resolverse con la clave privada, de modo que el cliente demuestra
poseerla sin enviarla por la red. Este mecanismo es más seguro que una contraseña y
evita teclearla en cada conexión.

???+ example "Generar un par de claves y copiar la pública al servidor"

    La generación del par de claves se realiza con `ssh-keygen`, que crea la clave
    privada en `~/.ssh/id_ed25519` y la pública en `~/.ssh/id_ed25519.pub`:

    ```bash title="Terminal" linenums="1"
    ssh-keygen -t ed25519
    ```

    El comando `ssh-copy-id` añade la clave pública a `authorized_keys` en el servidor.
    A partir de entonces, las conexiones ya no solicitan contraseña:

    ```bash title="Terminal" linenums="1"
    ssh-copy-id usuario@192.168.1.10
    ```

    El mismo par de claves sirve para autenticarse en plataformas como GitHub, tal como
    se describe en [Git](../../02_dev_tools/01_git/section_1_fundamentals.md).

!!! warning "Los permisos de la clave privada importan"

    El cliente SSH se niega a usar una clave privada que otros usuarios puedan leer. Por
    ello, el directorio `~/.ssh` debe tener permisos `700` y los archivos de clave
    privada `600`, tal como se explica en la sección de [permisos](#permisos). Compartir
    o subir a un repositorio la clave privada equivale a entregar la identidad completa
    del usuario.

### Configuración, transferencia y túneles

Cuando se trabaja con varios servidores, repetir el usuario, la dirección, el puerto y
la clave en cada orden resulta incómodo. El archivo `~/.ssh/config` permite asignar un
nombre corto a cada equipo y guardar sus parámetros de conexión.

???+ example "Definir un equipo en `~/.ssh/config`"

    La entrada siguiente permite conectarse con `ssh gpu` en lugar de escribir todos los
    parámetros:

    ```plaintext title="~/.ssh/config" linenums="1"
    Host gpu
        HostName 192.168.1.10
        User usuario
        Port 22
        IdentityFile ~/.ssh/id_ed25519
    ```

La conexión SSH también sirve para mover archivos. El comando `scp` copia archivos entre
el equipo local y el remoto con la misma sintaxis que `cp`, anteponiendo `usuario@host:`
a la ruta remota. Para sincronizar directorios grandes de forma incremental, `rsync`
funciona igualmente sobre SSH.

Por último, SSH permite crear **túneles** que redirigen un puerto local hacia un puerto
del servidor a través de la conexión cifrada. Es la forma habitual de acceder desde el
navegador local a servicios que solo escuchan en el propio servidor, como un servidor de
_notebooks_ de Jupyter o una instancia de TensorBoard.

???+ example "Copiar archivos y abrir un túnel"

    El primer comando envía un modelo al servidor y el segundo descarga un directorio de
    resultados:

    ```bash title="Terminal" linenums="1"
    scp modelo.pt gpu:/home/usuario/modelos/
    scp -r gpu:/home/usuario/resultados .
    ```

    El túnel siguiente redirige el puerto 8888 del equipo local al puerto 8888 del
    servidor. Mientras la conexión esté abierta, el servicio queda accesible en
    `http://localhost:8888` desde el navegador local:

    ```bash title="Terminal" linenums="1"
    ssh -L 8888:localhost:8888 gpu
    ```

Si la conexión se interrumpe, los procesos de la sesión reciben `SIGHUP` y terminan, por
lo que las tareas de larga duración deben lanzarse con `nohup` o gestionarse como
servicios, tal como se describe en la sección de [señales](#senales).

## Alias y atajos de comandos

La eficiencia operativa se potencia mediante la **automatización** de tareas repetitivas
o complejas a través de la _shell_. Una herramienta fundamental para este propósito son
los **alias**, que funcionan como atajos para comandos largos o de uso frecuente. Los
alias permiten reducir errores, ahorrar tiempo y estandarizar procedimientos dentro del
entorno de trabajo.

Los alias se configuran generalmente en los archivos de inicialización de la _shell_,
como `~/.bashrc` o `~/.zshrc`, lo que asegura que estén disponibles de manera automática
en cada nueva sesión.

???+ example "Alias para comandos frecuentes"

    La definición `alias ll='ls -alF'` convierte un comando largo y detallado en una
    instrucción breve y fácil de recordar.

La recarga inmediata de estos archivos mediante `source ~/.bashrc` aplica los cambios
sin necesidad de cerrar la sesión.

Más allá de los alias, existen mecanismos de automatización más completos que permiten
encadenar secuencias de comandos y reutilizarlas como tareas con nombre específico.

Con el sistema operativo cubierto, el módulo de herramientas de desarrollo continúa con
[Git](../../02_dev_tools/01_git/section_1_fundamentals.md) para el control de versiones,
y con [Bash](../../02_dev_tools/02_scripting/section_1_bash.md) y
[Make](../../02_dev_tools/02_scripting/section_2_makefile.md) para automatizar las
tareas que aquí se han ejecutado de forma manual.
