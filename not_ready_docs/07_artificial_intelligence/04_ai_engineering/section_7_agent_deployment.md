---
authors: Daniel Bazo Correa
description:
    Despliegue de agentes de LangChain y DeepAgents como servicios, con un servidor
    propio en FastAPI, el servidor de LangGraph, los subagentes asíncronos y las
    consideraciones de seguridad para producción.
title: Despliegue de agentes
---

!!! warning "Contenido sin revisar"

    El contenido de esta página no ha sido revisado ni corregido, por lo que puede
    estar incompleto, contener errores o presentar información desactualizada. Además,
    es posible que esté desordenado, carezca de una estructura clara o incluya notas
    copiadas directamente.

Este capítulo describe cómo llevar un agente fuera del _script_ en el que se desarrolla
y convertirlo en un servicio al que se conecta una interfaz de usuario por HTTP. Se
presentan dos vías, un servidor propio con FastAPI y el servidor de LangGraph, se
introducen los subagentes asíncronos, los agentes gestionados y el diseño de agentes
siempre activos, y se recogen las medidas de seguridad que exige una aplicación real.
Presupone los capítulos de [LangChain](section_2_langchain.md), de
[DeepAgents](section_5_deepagents.md) y de [subagentes](section_6_subagents.md). Los
ejemplos de FastAPI se probaron con `fastapi==0.165.0`. El servidor de LangGraph, los
agentes gestionados y los agentes siempre activos se describen a partir de su
documentación y de criterios de diseño, y no se ejecutaron.

## Bibliografía

- LangChain. (s.f.). _LangGraph and LangSmith documentation_.
  <https://docs.langchain.com/>
- Ramírez, S. (s.f.). _FastAPI_. <https://fastapi.tiangolo.com/>

## Del _script_ al servicio

Un agente que se ejecuta en un _script_ vive y muere con el proceso. Para ofrecerlo a
varios usuarios hay que alojarlo detrás de una API, que recibe los mensajes, los pasa al
agente, mantiene cada conversación separada de las demás y devuelve la respuesta, mejor
si es en _streaming_ para reducir la latencia percibida. Dos requisitos condicionan el
diseño. El primero es la persistencia, porque el _checkpointer_ en memoria del que se
habló en capítulos anteriores se pierde al reiniciar el proceso y no se comparte entre
varios procesos. El segundo es la identidad, ya que el `thread_id` de cada conversación
debe pertenecer a un único usuario.

## Servidor propio con FastAPI

La primera vía es escribir el servicio con **FastAPI**, el _framework_ web de Python
presentado en el capítulo de
[desarrollo web](../../03_programming/04_web/section_1_fundamentals.md). El diseño es el
de un servidor con dos rutas. Una abre una conversación y devuelve su identificador, que
hace de `thread_id`. La otra recibe un mensaje y devuelve la respuesta en _streaming_.
Ambas exigen una clave de API en la cabecera `X-API-Key`. Las rutas y el cliente son
asíncronos, de modo que el servidor atiende a varios usuarios a la vez mientras espera
al modelo, un funcionamiento descrito en la sección de
[concurrencia con `asyncio`](../../03_programming/01_python/section_3_advanced.md#concurrencia-con-asyncio).

```bash title="Terminal" linenums="1"
uv add "fastapi[standard]==0.165.0" httpx
```

El esquema del mensaje se declara con Pydantic, que FastAPI utiliza para validar la
entrada, y el agente se crea una sola vez, al importar el módulo.

```python title="formatos.py" linenums="1"
from pydantic import BaseModel, Field


class Mensaje(BaseModel):
    """Mensaje que el cliente envía a una conversación."""

    conversacion: str = Field(description="Identificador devuelto por /conversaciones")
    texto: str = Field(min_length=1, max_length=4000)
```

```python title="agente.py" linenums="1"
from deepagents import create_deep_agent
from langgraph.checkpoint.memory import InMemorySaver

from modelos import crear_modelo

agente = create_deep_agent(
    model=crear_modelo(),
    system_prompt="Responde de forma clara, corta y concisa.",
    checkpointer=InMemorySaver(),
)
```

Las rutas verifican la clave con `secrets.compare_digest`, que compara en tiempo
constante para no filtrar información por la duración de la comparación. La respuesta se
construye con un generador asíncrono que emite los fragmentos del modelo conforme
llegan, filtrados por nodo para no incluir pasos internos.

```python title="rutas.py" linenums="1"
import os
import secrets
import uuid
from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends, Header, HTTPException
from fastapi.responses import StreamingResponse
from langchain.messages import HumanMessage

from agente import agente
from formatos import Mensaje

router = APIRouter()

# Conversaciones abiertas. En producción viven en una base de datos.
CONVERSACIONES: set[str] = set()


def verificar_clave(x_api_key: str = Header()) -> None:
    """Rechaza las peticiones que no traen la clave de API del servicio.

    Args:
        x_api_key: Valor de la cabecera `X-API-Key`.

    Raises:
        HTTPException: Con código 401 si la clave no coincide.
    """
    esperada = os.environ["CLAVE_API_SERVICIO"]
    if not secrets.compare_digest(x_api_key, esperada):
        raise HTTPException(status_code=401, detail="Clave de API incorrecta")


@router.post("/conversaciones", dependencies=[Depends(verificar_clave)])
async def nueva_conversacion() -> str:
    """Abre una conversación nueva y devuelve su identificador."""
    identificador = str(uuid.uuid4())
    CONVERSACIONES.add(identificador)
    return identificador


async def tokens(mensaje: Mensaje) -> AsyncIterator[str]:
    """Emite los tokens del modelo según los va generando."""
    async for fragmento, metadatos in agente.astream(
        {"messages": [HumanMessage(mensaje.texto)]},
        config={"configurable": {"thread_id": mensaje.conversacion}},
        stream_mode="messages",
    ):
        if fragmento.content and metadatos["langgraph_node"] == "model":
            yield fragmento.content


@router.post("/chat", dependencies=[Depends(verificar_clave)])
async def chat(mensaje: Mensaje) -> StreamingResponse:
    """Envía el mensaje al agente y devuelve la respuesta en streaming."""
    if mensaje.conversacion not in CONVERSACIONES:
        raise HTTPException(status_code=404, detail="Conversación desconocida")

    return StreamingResponse(tokens(mensaje), media_type="text/plain")
```

```python title="servidor.py" linenums="1"
from fastapi import FastAPI

from rutas import router

app = FastAPI(title="Agente con DeepAgents")
app.include_router(router)
```

El servidor se arranca con `uvicorn servidor:app --port 8000`, tras exportar la variable
`CLAVE_API_SERVICIO`. El cliente de consola abre una conversación y la utiliza para
chatear, imprimiendo cada trozo de la respuesta según llega gracias al _streaming_ de
`httpx`.

```python title="cliente.py" linenums="1"
import asyncio
import os

import httpx

URL = "http://localhost:8000"
CABECERAS = {"X-API-Key": os.environ["CLAVE_API_SERVICIO"]}


async def main() -> None:
    """Abre una conversación y mantiene un chat por consola."""
    async with httpx.AsyncClient(base_url=URL, headers=CABECERAS, timeout=120) as http:
        respuesta = await http.post("/conversaciones")
        respuesta.raise_for_status()
        conversacion: str = respuesta.json()

        while True:
            texto = input("[USUARIO] - ")
            print("[MODELO] - ", end="", flush=True)

            async with http.stream(
                "POST", "/chat", json={"conversacion": conversacion, "texto": texto}
            ) as flujo:
                flujo.raise_for_status()
                async for trozo in flujo.aiter_text():
                    print(trozo, end="", flush=True)
            print("\n")


if __name__ == "__main__":
    asyncio.run(main())
```

!!! warning "Advertencia"

    Un servicio que expone un agente sin autenticación permite a cualquiera consumir el
    presupuesto del modelo y ejecutar sus herramientas. La clave compartida del ejemplo
    es el mínimo imprescindible y no sustituye a un sistema de identidad real. Una
    versión de producción necesita HTTPS, usuarios autenticados, una conversación ligada
    a un único usuario, límite de peticiones, por ejemplo con `slowapi`, y un
    _checkpointer_ y un registro de conversaciones respaldados por una base de datos,
    porque con varios procesos la memoria de cada uno es distinta.

## Servidor de LangGraph

La segunda vía es dejar que el servidor de LangGraph aporte la infraestructura. El
comando `langgraph dev` arranca en local un servidor que expone el agente mediante una
API HTTP y ya incluye la persistencia de los _threads_, el almacén de memoria y una cola
de tareas, lo que evita implementar todo eso a mano. Una interfaz gráfica, LangGraph
Studio, permite conversar con el agente y depurar su ejecución.

```mermaid
flowchart LR
    U["Interfaz de usuario<br />Agente o modelo"] <-->|"HTTP"| S
    subgraph S["langgraph dev"]
        D["Agente"]
        D --- A["API HTTP"]
        D --- T["Persistencia de threads"]
        D --- M["Store de memoria"]
        D --- Q["Cola de tareas"]
    end
```

Como el servidor gestiona la persistencia, el grafo se exporta **sin** `checkpointer`.
El archivo `langgraph.json` indica dónde están las dependencias y qué variable contiene
cada grafo.

```python title="grafo.py" linenums="1"
from deepagents import create_deep_agent

from modelos import crear_modelo

agente = create_deep_agent(
    model=crear_modelo(),
    system_prompt="Responde de forma clara, corta y concisa.",
)
```

```json title="langgraph.json" linenums="1"
{
  "dependencies": ["."],
  "graphs": { "agente": "./grafo.py:agente" },
  "env": ".env"
}
```

```bash title="Terminal" linenums="1"
uv add "langgraph-cli[inmem]"
uv run langgraph dev
```

## Subagentes asíncronos

Los subagentes asíncronos del capítulo anterior se ejecutan en un servidor, no dentro
del proceso del agente principal. Se declaran con un diccionario que, en lugar de un
modelo y herramientas, indica el grafo remoto, y utilizan el SDK de LangGraph para
comunicarse con él.

```python title="subagentes_asincronos.py" linenums="1"
from deepagents import create_deep_agent

from modelos import crear_modelo

agente = create_deep_agent(
    model=crear_modelo(),
    subagents=[
        {
            "name": "investigador",
            "description": "Investiga un tema en segundo plano y devuelve un informe.",
            "graph_id": "investigador",
            "url": "http://localhost:2024",
        }
    ],
)
```

El agente principal recibe entonces cinco herramientas de gestión: `start_async_task`
lanza una tarea y devuelve su identificador, `check_async_task` consulta su estado y su
resultado, `update_async_task` le envía instrucciones nuevas, `cancel_async_task` la
cancela y `list_async_tasks` las enumera. Como cada tarea tiene un identificador, el
principal puede revisarla en cualquier momento mientras sigue trabajando y gestionar
varias tareas a la vez. Un `AsyncSubAgent` requiere una infraestructura de despliegue de
LangGraph o LangSmith, ya que el grafo remoto debe estar en un servidor accesible.

## Agentes gestionados

**Managed Deep Agents** es la oferta de LangChain para desplegar agentes en producción
sin operar la infraestructura. Se utiliza mediante el paquete `managed-deepagents`, que
incluye la función `define_deep_agent` para definir el agente en código y la herramienta
de línea de comandos `mda`, que crea la estructura de carpetas donde viven el agente,
sus instrucciones y su configuración, y lo compila y despliega en LangSmith.

!!! warning "Advertencia"

    Managed Deep Agents se encuentra en beta pública, por lo que su API y su entorno de
    ejecución pueden cambiar. Además, el agente se aloja en LangSmith, un servicio
    externo, de modo que no encaja cuando los datos o los modelos deben permanecer
    dentro de la infraestructura propia. En ese caso, las alternativas son el servidor
    propio de FastAPI o el servidor de LangGraph autoalojado.

## Agentes siempre activos

Un agente que atiende a muchos usuarios no debería mantener un proceso en ejecución por
cada uno de ellos. Un diseño más eficiente es el del **agente siempre activo**
(_always-on_), que para el usuario está disponible en todo momento pero, en realidad,
solo consume recursos cuando tiene trabajo. El proceso del agente funciona por turnos:
despierta ante un evento, ejecuta su tarea y vuelve a dormir liberando la memoria y la
capacidad de cómputo que ocupaba.

Este esquema solo es viable si el proceso no guarda ningún estado propio. Todo lo que el
agente necesita para retomar su trabajo vive en el servidor, en una base de datos:

- **Conversación**: El historial de mensajes de cada usuario.
- **Memoria**: Los datos que el agente decide conservar entre conversaciones.
- **Rutinas**: Las tareas programadas que debe ejecutar sin intervención del usuario.
- **_Skills_**: Las capacidades que se le han añadido.

Al despertar, el agente carga su estado desde la base de datos, procesa el evento y lo
guarda de nuevo, de modo que el proceso puede destruirse y recrearse sin pérdida de
información.

Cuando el agente ejecuta código o comandos, conviene aislarlo en un entorno propio por
usuario. Las **microVM** son máquinas virtuales ligeras que arrancan en milisegundos y
ofrecen un aislamiento más fuerte que un contenedor. Firecracker es una implementación
de código abierto de este tipo de máquinas virtuales. Con una microVM por usuario, el
entorno se guarda en disco cuando el agente está inactivo y se restaura cuando llega un
nuevo evento, lo que combina aislamiento con un coste bajo en reposo.

Para que las tareas largas sobrevivan a los fallos, se recurre a un **flujo de trabajo
duradero** (_durable workflow_). Un sistema como Temporal registra el avance de cada
paso y, si el proceso se interrumpe, reanuda la ejecución desde el último paso
completado en lugar de empezar de cero. Por último, un agente siempre activo recibe
eventos de procedencia muy distinta, como un mensaje del usuario, una rutina programada
o una notificación externa. Conviene asignarles **prioridades** para que una petición
interactiva no espere detrás de una tarea de fondo.

El número de herramientas también afecta al coste. Cargar la definición completa de
todas al iniciar cada turno consume contexto y encarece cada llamada. Una alternativa es
incluir en el contexto solo el nombre de cada herramienta y recuperar sus detalles bajo
demanda, cuando el agente decide usarla. Es el mismo principio con el que las _skills_
cargan sus instrucciones, que se describe en el capítulo de
[DeepAgents](section_5_deepagents.md).

## Límites de uso y reintentos

Los servidores de modelos limitan cuántas peticiones aceptan por minuto o por usuario.
Cuando se supera el límite responden con el código HTTP 429, y el cliente de OpenAI que
utiliza LangChain lanza `RateLimitError`. El parámetro `max_retries` del modelo ya
repite la petición algunas veces. Si el límite persiste, la excepción llega a la
aplicación, que debe decidir cómo continuar en lugar de perder el turno.

La política habitual es esperar el tiempo que sugiere el servidor, que suele indicar en
la cabecera `Retry-After`, y reintentar hasta un número máximo de intentos. En un agente
con _checkpointer_ hay un detalle importante. El turno ya ha empezado, y volver a enviar
el mensaje del usuario lo añadiría de nuevo al historial. En su lugar se pasa `None`
como entrada con el mismo `thread_id`, lo que reanuda el turno desde el último
_checkpoint_.

```python title="reintentos_limite_uso.py" linenums="1"
import asyncio
from typing import Final

from langchain.messages import AIMessageChunk, HumanMessage
from openai import RateLimitError

MAX_REINTENTOS: Final[int] = 3
ESPERA_POR_DEFECTO: Final[int] = 10


def segundos_de_espera(error: RateLimitError) -> int:
    """Lee del error el tiempo de espera que sugiere el servidor.

    Args:
        error: Error de límite de uso devuelto por el servidor del modelo.

    Returns:
        Segundos de la cabecera `Retry-After`, o un valor por defecto.
    """
    valor = error.response.headers.get("retry-after", "")

    return int(valor) if valor.isdigit() else ESPERA_POR_DEFECTO


async def responder(agente, config: dict, texto: str) -> None:
    """Muestra la respuesta del agente y reintenta si se limita el uso.

    Args:
        agente: Agente compilado con un _checkpointer_.
        config: Configuración de la invocación, con el `thread_id`.
        texto: Mensaje del usuario.
    """
    entrada: dict | None = {"messages": [HumanMessage(texto)]}

    for intento in range(MAX_REINTENTOS + 1):
        try:
            async for fragmento, _ in agente.astream(
                entrada, config=config, stream_mode="messages"
            ):
                if isinstance(fragmento, AIMessageChunk) and fragmento.content:
                    print(fragmento.content, end="", flush=True)
            return
        except RateLimitError as error:
            if intento == MAX_REINTENTOS:
                raise

            await asyncio.sleep(segundos_de_espera(error))

            # None reanuda el turno desde el último checkpoint sin repetir el mensaje
            entrada = None
```

La función se probó con `langchain==1.4.9` y un modelo de pruebas que rechaza la primera
llamada con un 429. Tras esperar los segundos de la cabecera, la respuesta se emite y el
historial queda con un único mensaje del usuario. Si en cambio se reenvía el mensaje
como un objeto nuevo, el historial lo contiene dos veces.

## Seguridad en producción

Las consideraciones de los capítulos anteriores se resumen aquí como lista de
comprobación para pasar de un prototipo a un servicio.

| Riesgo                          | Medida                                                                    |
| :------------------------------ | :------------------------------------------------------------------------ |
| Acceso no autorizado            | Autenticación de usuarios, HTTPS y límite de peticiones.                  |
| Ejecución de comandos           | _Sandbox_ aislado en lugar de `LocalShellBackend`.                        |
| Fuga de credenciales            | Secretos fuera del código, _proxy_ de autenticación y gestor de secretos. |
| Acciones con efectos externos   | Aprobación humana con `interrupt_on` y permisos de archivos mínimos.      |
| Pérdida de conversaciones       | _Checkpointer_ y almacén respaldados por una base de datos.               |
| Datos sensibles en las trazas   | Seguimiento autoalojado o desactivado, y filtrado de datos personales.    |
| Contenido malicioso en entradas | Tratar las salidas de herramientas y de MCP como datos no confiables.     |
| Consumo descontrolado           | Límites de llamadas al modelo y a herramientas, y estimación de coste.    |

La infraestructura sobre la que se aloja el servicio, ya sean contenedores,
orquestadores o una nube, se aborda en los capítulos de
[contenedores](../../06_operations/section_1_containers.md) y de
[despliegue](../../06_operations/section_5_deployment.md).
