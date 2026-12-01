---
authors: Daniel Bazo Correa
description: Automatización de comprobaciones con Git Hooks y el marco pre-commit.
title: Hooks
---

Los _hooks_ de Git automatizan comprobaciones antes de un _commit_ o de un _push_, de
modo que la calidad del código no dependa de recordar ejecutarlas. Se apoyan en los
conceptos de los [fundamentos de Git](section_1_fundamentals.md).

## Bibliografía

- Git Hooks. (s.f.). _Git Hooks_. <https://githooks.com/>
- pre-commit. (s.f.). _A framework for managing and maintaining multi-language
  pre-commit hooks_. <https://pre-commit.com/>

## Introducción

Los **Git Hooks** son una funcionalidad integrada en Git que permite automatizar tareas
y aplicar políticas a lo largo del flujo de trabajo, lo que contribuye a asegurar la
calidad del código y el cumplimiento de las políticas específicas del proyecto.

## Funcionamiento

Los _hooks_ son _scripts_ que se ejecutan automáticamente en respuesta a eventos
concretos dentro de Git, como antes o después de realizar un _commit_, un _push_ o un
_merge_.

Para utilizarlos es necesario crear _scripts_ en el directorio `.git/hooks`, ubicado en
la raíz del repositorio. Al crear un nuevo repositorio, Git proporciona una serie de
_hooks_ de ejemplo, archivos con extensión `.sample` que se activan al quitar dicha
extensión y que pueden modificarse según las necesidades del proyecto.

Estos _scripts_ deben ser ejecutables y llevar el nombre del evento que los activa, como
`pre-commit`, `pre-push` o `post-merge`. Los permisos de ejecución se conceden con el
comando `chmod`.

???+ example "Conceder permisos de ejecución a un _hook_"

    ```bash title="Terminal" linenums="1"
    chmod +x .git/hooks/pre-commit
    ```

Una vez ubicados en el directorio correcto y con los permisos necesarios, Git ejecuta
automáticamente estos _scripts_ cuando se produce el evento correspondiente.

El desarrollo y la administración de _hooks_ se apoyan en dos pautas que aseguran su
eficacia y mantienen un flujo de trabajo ordenado. En primer lugar, los _hooks_ deben
ser **rápidos y fiables**, de manera que su ejecución no interfiera con la productividad
del equipo ni genere demoras en los procesos habituales de desarrollo. En segundo lugar,
conviene **evitar que realicen cambios automáticos en el código** sin la aprobación
explícita del desarrollador, ya que estas modificaciones pueden provocar conflictos,
errores inesperados o dificultades en la integración.

!!! note "Compartir _hooks_ entre el equipo"

    El directorio `.git/hooks` no se versiona, por lo que los _hooks_ definidos de forma
    manual no se propagan al clonar el repositorio. La sección
    [Gestión con pre-commit](#gestion-con-pre-commit) describe cómo compartirlos.

## Tipos de Git Hooks

A continuación se presentan dos de los _hooks_ de desarrollo más comunes. Si bien
existen _hooks_ para acciones posteriores al envío de código, como notificaciones o
despliegues a producción, se recomienda gestionar dichas tareas a través de herramientas
de CI/CD como GitHub Actions o GitLab CI/CD. De este modo, los _hooks_ se reservan para
validaciones locales, lo que reduce la carga de los servidores de integración continua.

!!! note "Herramientas que invocan los ejemplos"

    Los _hooks_ que siguen llaman a uv, el gestor de entornos de Python, y a través de
    él a Ruff y Pytest. El capítulo de [entornos
    virtuales](../../03_programming/01_python/section_1_environments.md) describe su
    instalación y su configuración.

### `pre-commit`

Se ejecuta antes de registrar un _commit_. Resulta útil para verificar el formato del
código, ejecutar pruebas unitarias rápidas o evitar errores ortográficos. La validación
de los mensajes de _commit_ corresponde, en cambio, al _hook_ `commit-msg`.

???+ example "Verificar el estilo del código con Ruff"

    El siguiente _hook_ comprueba el formato del código con Ruff únicamente cuando la
    rama activa es `main`, y bloquea el _commit_ si detecta desviaciones de estilo:

    ```bash title="pre-commit" linenums="1"
    #!/bin/bash

    # Obtener la rama actual
    branch_name=$(git rev-parse --abbrev-ref HEAD)

    # Omitir la comprobación fuera de la rama main
    if [ "$branch_name" != "main" ]; then
        echo "Skipping Ruff: current branch is not 'main'."
        exit 0
    fi

    # Comprobar el formato sin modificar los archivos
    uv run ruff format --check .

    # Bloquear el commit si la comprobación ha fallado
    if [ $? -ne 0 ]; then
        echo "Style errors detected. Commit blocked."
        exit 1
    fi

    echo "Style check passed."
    ```

    En un repositorio con la rama `main` y un primer _commit_ previo, un archivo mal
    formateado bloquea el _commit_. Tras formatearlo con `ruff format` y volver a
    prepararlo, el _commit_ se completa.

    ```plaintext title="Salida esperada" linenums="1"
    $ git commit -m "Añadir suma"
    unformatted: File would be reformatted
     --> app.py:1:12
      |
      - def suma(a,b):
      -   return a+b
    1 + def suma(a, b):
    2 +     return a + b
      |

    1 file would be reformatted
    Style errors detected. Commit blocked.
    $ git commit -m "Añadir suma"
    1 file already formatted
    Style check passed.
    [main 582882d] Añadir suma
     1 file changed, 2 insertions(+)
     create mode 100644 app.py
    ```

### `pre-push`

Se ejecuta antes de enviar cambios a un repositorio remoto. Se emplea para evitar
_pushes_ en ramas protegidas o para ejecutar la batería de pruebas antes de publicar los
cambios.

???+ example "Ejecutar las pruebas antes de un push"

    El siguiente _hook_ sincroniza las dependencias del entorno con uv y ejecuta las
    pruebas con Pytest, de modo que el _push_ solo se completa si todas ellas se
    superan:

    ```bash title="pre-push" linenums="1"
    #!/bin/bash

    # Comprobar que uv está disponible en el sistema
    if ! command -v uv &> /dev/null; then
        echo "Error: uv is not installed. See https://docs.astral.sh/uv/."
        exit 1
    fi

    # Sincronizar el entorno con las dependencias declaradas
    echo "Syncing dependencies with uv..."
    uv sync

    # Ejecutar la batería de pruebas
    echo "Running tests with Pytest..."
    uv run pytest -v ./tests

    # Bloquear el push si las pruebas han fallado
    if [ $? -ne 0 ]; then
        echo "Error: tests failed. Push blocked."
        exit 1
    fi

    echo "Test suite passed."
    ```

    En un proyecto con una única prueba que se supera, el _push_ se completa. Los
    tiempos y las versiones varían en cada equipo.

    ```plaintext title="Salida esperada" linenums="1"
    $ git push origin main
    Syncing dependencies with uv...
    Resolved 24 packages in 1ms
    Checked 22 packages in 0.26ms
    Running tests with Pytest...
    ============================= test session starts ==============================
    platform linux -- Python 3.13.14, pytest-9.2.0, pluggy-1.7.0 -- .venv/bin/python
    collecting ... collected 1 item

    tests/test_app.py::test_suma PASSED                                      [100%]

    ============================== 1 passed in 0.02s ===============================
    Test suite passed.
    To ../remote.git
     * [new branch]      main -> main
    ```

## Gestión con pre-commit

**pre-commit** es un _framework_ que gestiona los _hooks_ a partir de un archivo
versionado, `.pre-commit-config.yaml`, situado en la raíz del repositorio. Un único
comando, `pre-commit install`, instala en `.git/hooks` los _hooks_ declarados en él, y
desde ese momento se ejecutan en cada _commit_ sin necesidad de escribir ni mantener
_scripts_ de Bash.

El archivo `.pre-commit-config.yaml` sigue una estructura jerárquica. La clave `repos`
agrupa una lista de orígenes de _hooks_, cada origen declara qué _hooks_ se toman de él,
y cada _hook_ se describe con sus propios campos.

!!! note "Sintaxis"

    ```yaml title=".pre-commit-config.yaml" linenums="1"
    repos:
      - repo: origen_de_los_hooks
        rev: version_del_origen
        hooks:
          - id: identificador_del_hook
            name: nombre_del_hook
            entry: comando_a_ejecutar
            language: unsupported
    ```

En el primer nivel, cada elemento de `repos` se define con los campos siguientes:

| Campo   | Función                                                                                                                                        |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `repo`  | Origen de los _hooks_. Es la URL de un repositorio que los publica ya hechos o el valor `local`, para _hooks_ definidos en el propio proyecto. |
| `rev`   | Versión del repositorio externo que se utiliza, ya sea una etiqueta o un _commit_. No se indica cuando el origen es `local`.                   |
| `hooks` | Lista de _hooks_ que se toman de ese origen.                                                                                                   |

Cada _hook_ de la lista admite, a su vez, los campos siguientes:

| Campo            | Función                                                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | Identificador único del _hook_. En un repositorio externo selecciona uno de los que este publica.                                              |
| `name`           | Texto que se muestra al ejecutarlo.                                                                                                            |
| `entry`          | Comando que se ejecuta.                                                                                                                        |
| `language`       | Entorno con el que se ejecuta el comando. Con `unsupported` se usan las herramientas ya instaladas en el equipo, sin crear un entorno aislado. |
| `pass_filenames` | Por defecto, los archivos modificados se añaden al comando como argumentos. Con `false` se omiten.                                             |
| `always_run`     | Por defecto, el _hook_ solo se ejecuta si hay archivos modificados que le correspondan. Con `true` se ejecuta siempre.                         |
| `verbose`        | Por defecto, la salida del comando solo se muestra si falla. Con `true` se muestra siempre.                                                    |

Los _hooks_ de un repositorio externo solo necesitan el `id`, porque el resto de campos
ya viene definido por quien los publica. Los _hooks_ locales (`repo: local`) requieren
en cambio `id`, `name`, `entry` y `language`, y resultan los más flexibles cuando el
proyecto ya dispone de sus propias herramientas de calidad, ya que basta con indicar el
comando que las invoca.

Una forma práctica de organizarlo consiste en que el _hook_ no contenga las órdenes,
sino que invoque un _target_ de un [_Makefile_](../02_scripting/section_2_makefile.md).
Así, las mismas comprobaciones se lanzan a mano con `make`, desde el _hook_ y desde la
integración continua, y se mantienen en un único lugar. El _Makefile_ siguiente reúne
las comprobaciones de estilo y de tipos del proyecto.

???+ example "_Makefile_ con las comprobaciones del proyecto"

    ```makefile title="Makefile" linenums="1"
    .PHONY: setup lint code_check check

    .DEFAULT_GOAL := check

    PATH_SRC ?= src

    setup:
    	@uv sync
    	@uv run pre-commit install

    lint:
    	@uv run ruff format --check .
    	@uv run ruff check .

    code_check:
    	@uv run mypy $(PATH_SRC)

    check: lint code_check
    	@echo "Checks passed."
    ```

    El _target_ `setup` sincroniza las dependencias e instala los _hooks_ de pre-commit.
    El _target_ `check` compone `lint` y `code_check` y solo comprueba, sin modificar
    archivos, en línea con la pauta de no alterar el código de forma automática. Las
    pruebas se dejan fuera porque son más lentas y encajan mejor en un _hook_
    `pre-push`.

El archivo `.pre-commit-config.yaml` se limita entonces a declarar un único _hook_ local
que ejecuta `make check`.

???+ example "Archivo `.pre-commit-config.yaml`"

    ```yaml title=".pre-commit-config.yaml" linenums="1"
    repos:
      - repo: local
        hooks:
          - id: project-checks
            name: Project checks
            entry: make check
            language: unsupported
            pass_filenames: false
            always_run: true
            verbose: true
    ```

    Como el _target_ revisa todo el proyecto y no un conjunto de archivos concreto, se
    desactiva el paso de nombres de archivo con `pass_filenames: false` y se fuerza la
    ejecución con `always_run: true`.

Tras ejecutar `make setup`, el _hook_ queda instalado y se lanza en cada `git commit`.
Si alguna comprobación falla, el _commit_ se bloquea y se muestra la salida del error.
Las mismas comprobaciones pueden lanzarse sin hacer un _commit_ con
`uv run pre-commit run --all-files`.

???+ example "Resultado de una ejecución correcta"

    ```plaintext title="Salida esperada" linenums="1"
    Project checks...........................................................Passed
    - hook id: project-checks
    - duration: 0.21s

    1 file already formatted
    All checks passed!
    Success: no issues found in 1 source file
    Checks passed.
    ```

!!! warning "Los _hooks_ locales se pueden omitir"

    La opción `git commit --no-verify` salta los _hooks_, de modo que no constituyen una
    garantía. Las mismas comprobaciones deben repetirse en la integración continua, que
    es la que bloquea realmente la entrada de código defectuoso en la rama principal.

Los _hooks_ descritos invocan herramientas del ecosistema de Python. Su instalación y su
configuración en el archivo `pyproject.toml` se desarrollan en el capítulo de
[entornos virtuales](../../03_programming/01_python/section_1_environments.md).

Las situaciones que obligan a reescribir el historial o a sincronizar el repositorio con
el remoto se tratan en el capítulo de [escenarios](section_3_scenarios.md).
