---
authors: Daniel Bazo Correa
description:
    Soluciones a situaciones frecuentes en Git, como los commits sin firmar y la
    sincronización con el remoto.
title: Escenarios
---

En el desarrollo con Git es habitual modificar el historial de _commits_ o sincronizar
el repositorio local con el remoto. Este capítulo recoge los casos más frecuentes junto
con sus soluciones. Presupone los comandos de los
[fundamentos de Git](section_1_fundamentals.md).

!!! danger "Operaciones irreversibles"

    Varios de los comandos de este capítulo reescriben el historial o descartan cambios
    de forma permanente, entre ellos `git reset --hard`, `git clean -fd`,
    `git branch -D` y `git push --force-with-lease`. Antes de ejecutarlos conviene
    comprobar que todo el trabajo relevante se encuentra publicado en el repositorio
    remoto, ya que los cambios locales que no lo estén se perderán sin posibilidad de
    recuperación. La opción `--force-with-lease` de `git push` sobrescribe el historial
    del remoto, pero solo si nadie más ha publicado cambios desde la última descarga, lo
    que la hace más segura que `--force`.

## Gestionar _commits_ no firmados

La firma criptográfica de los _commits_ acredita su autoría. Cuando un repositorio exige
firmas y el historial contiene _commits_ sin firmar, el envío al remoto se rechaza.
Existen varias estrategias para resolverlo en función del estado del repositorio.

!!! note "Requisito previo"

    La firma requiere una clave registrada en la plataforma y declarada en la
    configuración local mediante `git config --global user.signingkey id_clave`. La
    opción `git config --global commit.gpgsign true` activa la firma automática de todos
    los _commits_ posteriores.

Si los _commits_ existentes son válidos en cuanto a su contenido, pero carecen de firma,
es posible recrearlos de forma que la incorporen sin alterar los cambios que contienen:

???+ example "Firmar todos los _commits_ del historial"

    ```bash title="Terminal" linenums="1"
    git rebase --root --exec 'git commit --amend --no-edit -S'
    git push --force-with-lease
    ```

Cuando los _commits_ sin firmar no aportan contenido relevante, la alternativa consiste
en descartarlos durante un _rebase_ interactivo sobre una rama nueva:

???+ example "Reescribir el historial eliminando _commits_ no firmados"

    ```bash title="Terminal" linenums="1"
    # Identificar los commits no firmados, marcados con la letra N
    git log --pretty="%h %G?"

    # Crear una rama limpia a partir del estado actual
    git switch -c rama-limpia

    # Marcar con 'drop' los commits no firmados en el editor interactivo
    git rebase -i --root

    # Publicar la rama reescrita
    git push --force-with-lease origin rama-limpia
    ```

Una última alternativa consiste en restablecer la rama a un _commit_ firmado concreto,
con lo que se descartan todos los _commits_ posteriores:

???+ example "Restablecer la rama a un _commit_ firmado"

    ```bash title="Terminal" linenums="1"
    git reset --hard commit_firmado
    git push --force-with-lease
    ```

## Sincronizar el repositorio local con el remoto

Para alinear la rama local exactamente con la remota, descartando cualquier cambio local
y los archivos sin seguimiento, se combinan tres operaciones en una sola instrucción:

???+ example "Sincronizar mediante `reset`"

    ```bash title="Terminal" linenums="1"
    git fetch origin && git reset --hard origin/main && git clean -fd
    ```

    El comando `git fetch` actualiza las referencias remotas, `git reset --hard` sitúa
    la rama local en el mismo _commit_ que la remota y `git clean -fd` elimina los
    archivos y directorios sin seguimiento que hubieran quedado en el directorio de
    trabajo.

Cuando se prefiere partir de una copia completamente limpia procedente del servidor, la
rama local puede eliminarse y volver a crearse a partir de su equivalente remota:

???+ example "Recrear la rama local"

    ```bash title="Terminal" linenums="1"
    git switch main
    git branch -D nombre_rama
    git switch -c nombre_rama origin/nombre_rama
    ```

## Eliminar ramas locales que ya no existen en el remoto

Con el tiempo, el repositorio local tiende a acumular ramas que ya no existen en el
remoto, por ejemplo tras su eliminación en el servidor una vez completada la
integración. Esta acumulación dificulta la gestión del entorno local y puede generar
confusión sobre el estado real del proyecto. Para mantener un espacio de trabajo limpio
es posible eliminar de forma automática todas las ramas locales cuyo remoto de
seguimiento ha dejado de existir:

???+ example "Eliminar ramas locales obsoletas"

    ```bash title="Terminal" linenums="1"
    git fetch --prune && git branch -vv | grep ': gone]' | awk '$1 != "*" {print $1}' | xargs -r git branch -D
    ```

    Donde:

    - **`git fetch --prune`**: Actualiza las referencias remotas y elimina las que ya no
      existen en el servidor.
    - **`git branch -vv`**: Lista las ramas locales con información detallada, incluida
      la rama remota a la que siguen (_tracking_).
    - **`grep ': gone]'`**: Filtra las ramas cuyo remoto de seguimiento ya no existe,
      que aparecen marcadas como `gone`.
    - **`awk '$1 != "*" {print $1}'`**: Extrae únicamente el nombre de la rama local y
      omite la rama activa, marcada con `*`, que Git no permite eliminar.
    - **`xargs -r git branch -D`**: Elimina dichas ramas del repositorio local. La
      opción `-r` evita ejecutar el comando cuando no hay ninguna rama que eliminar.

El encadenamiento de comandos mediante tuberías, como en la última solución, y su
agrupación en _scripts_ se desarrollan en el capítulo de
[Bash](../02_scripting/section_1_bash.md).
