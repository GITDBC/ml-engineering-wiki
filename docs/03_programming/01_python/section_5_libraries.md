---
authors: Daniel Bazo Correa
description:
    Bibliotecas del ecosistema de Python para construir utilidades y herramientas de
    línea de comandos, y para mantener la calidad del código.
title: Librerías
---

Este capítulo recopila un conjunto de bibliotecas del ecosistema de Python que resultan
especialmente útiles al construir utilidades, herramientas de línea de comandos
(_Command Line Interface_, CLI) y servicios pequeños, y al mantener la calidad del
código. No pretende ser un catálogo exhaustivo, sino un punto de partida con las
alternativas más habituales para cada necesidad.

## Utilidades y servicios

La siguiente tabla resume el propósito de cada biblioteca. Todas se instalan como
dependencia del proyecto, con la excepción de `argparse`, que forma parte de la
biblioteca estándar y por tanto está disponible sin instalación previa.

| Biblioteca      | Descripción                                                                                                                                                                                         | Etiquetas                                          |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `pypdf`         | Manipula archivos PDF, y permite leer, escribir, combinar documentos y extraer su contenido.                                                                                                        | pdf, documentos, extracción, lectura, escritura    |
| `argparse`      | Construye interfaces de línea de comandos definiendo argumentos y opciones, y genera el mensaje de ayuda de forma automática.                                                                       | cli, argumentos, terminal, comandos                |
| `sqlmodel`      | Modela y consulta bases de datos SQL combinando SQLAlchemy, que aporta el mapeo objeto-relacional, y Pydantic, que aporta la validación de datos.                                                   | sql, base de datos, orm, pydantic, sqlalchemy      |
| `cookiecutter`  | Genera proyectos a partir de plantillas, lo que estandariza la estructura de directorios y archivos al iniciar un desarrollo nuevo.                                                                 | plantillas, scaffolding, estructura, proyecto      |
| `slowapi`       | Limita el número de peticiones que admite una API construida con FastAPI o Starlette, con el fin de proteger el servicio frente a un uso abusivo.                                                   | fastapi, rate-limit, api, peticiones, throttling   |
| `python-dotenv` | Carga variables de entorno desde un archivo `.env` al entorno del proceso, lo que permite mantener la configuración y las credenciales fuera del código y por tanto fuera del control de versiones. | env, variables de entorno, configuración, secretos |

## Calidad del código

Las bibliotecas siguientes no forman parte de la aplicación, sino del flujo de
desarrollo. Automatizan las tareas que mantienen el código uniforme, tipado y probado, y
se declaran en un grupo de dependencias aparte, como el grupo `pipeline` del ejemplo de
[entornos virtuales](section_1_environments.md).

| Biblioteca   | Descripción                                                                                                                                                                                                 | Etiquetas                                     |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `ruff`       | Formateador y analizador estático. Reescribe el código conforme a un estilo uniforme y señala errores e incumplimientos de las convenciones de PEP 8, con lo que sustituye a varias herramientas separadas. | linter, formateador, estilo, pep8             |
| `mypy`       | Comprueba que las anotaciones de tipo sean coherentes sin ejecutar el programa, lo que detecta errores de tipos antes de la ejecución.                                                                      | tipos, anotaciones, análisis estático, typing |
| `pytest`     | Descubre y ejecuta las pruebas del proyecto, con _fixtures_, parametrización y mensajes de fallo detallados. El criterio de nombres se fija en `[tool.pytest.ini_options]`.                                 | pruebas, testing, fixtures, parametrización   |
| `pytest-cov` | Complemento de `pytest` que mide qué porcentaje del código ejecutan las pruebas y genera informes de cobertura.                                                                                             | cobertura, testing, informes, calidad         |
| `pre-commit` | Ejecuta las comprobaciones anteriores de forma automática antes de cada _commit_, a partir de los _hooks_ declarados en el archivo `.pre-commit-config.yaml`.                                               | git, hooks, automatización, calidad           |

Estas herramientas se configuran en las secciones `[tool.ruff]`, `[tool.mypy]` y
`[tool.pytest.ini_options]` del propio `pyproject.toml`, y se invocan a través de
`uv run`, lo que garantiza que se ejecuten dentro del entorno del proyecto y con la
versión fijada en el archivo.

La integración de `pre-commit` con estas herramientas se describe en el capítulo de
[_hooks_ de Git](../../02_dev_tools/01_git/section_2_hooks.md#gestion-con-pre-commit).

!!! note "Nota"

    Conviene consultar la documentación oficial de cada biblioteca y su página en
    [PyPI](https://pypi.org/) (_Python Package Index_) para obtener información
    detallada sobre la instalación, el uso y la compatibilidad de versiones. Con el
    tiempo algunas de estas bibliotecas pueden quedar obsoletas o ser reemplazadas por
    alternativas mejores, de modo que revisar el estado del proyecto antes de adoptarlo
    es una precaución razonable.
