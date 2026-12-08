---
title: "AI Models"
section: "Admin Controls"
source: https://staging.llumen.io/help/platform-settings/ai-models-and-agents
description: "AI Models is where a system administrator connects Llumen to language models and then chooses which model each AI agent uses. The section has two tabs. AI Models holds the connections you add. AI Agents lists the four built-in agent roles and lets you assign one of your models to each. AI features such as the chat assistant, the AI assistants and the Generate buttons start working once every agent has a model."
---

# AI Models

AI Models is where a system administrator connects Llumen to language models and then chooses which model each AI agent uses. The section has two tabs. **AI Models** holds the connections you add. **AI Agents** lists the four built-in agent roles and lets you assign one of your models to each. AI features such as the chat assistant, the AI assistants and the **Generate** buttons start working once every agent has a model.

You need the `system_admin` role. If AI Models is not part of your license, the section shows a notice instead of the controls.

## Add a model

Start with the provider:

1.  Open **Platform Settings**, then **AI Models**. On the **AI Models** tab, click **Add New Model**, then open the **Provider** selector (shown as **Select Provider**).
2.  Choose a provider. The list shows Anthropic, Azure OpenAI, Custom Base URL, Google AI, OpenAI and Snowflake Cortex. The pictures use **Custom Base URL**, which suits a self-hosted or gateway endpoint.

![The Create New AI Model dialog with the provider list open](/help/img/guide-ps-ai-models-1-add-model.png)

Choosing a provider in the Create New AI Model dialog. The numbers match the steps above.

Then fill in the form (the Custom Base URL form is shown; the other providers are in the table below):

1.  Choose the **API Format**: the API your endpoint speaks. **OpenAI-compatible** is selected for you and suits most gateways and local servers; pick **Anthropic-compatible** for an endpoint that speaks Anthropic's API, or **OpenRouter** for a model from openrouter.ai (its Base URL is filled in for you).
    
2.  Enter the **Model Name**, exactly as the endpoint publishes it.
    
3.  Enter the **Base URL** of the endpoint.
    
4.  Choose how Llumen signs in under **Authentication** (see [Connect through a gateway](#connect-through-a-gateway)), and enter the **API Key** if the choice asks for one.
    
5.  Choose the **Model Type**: **Text Generation** for models that write answers, **Embedding** for models that turn text into vectors, or **Rerank** for a model that scores how well each search result fits a question. A Rerank model uses the **Rerank API** format (Cohere, Jina, Voyage, vLLM, OpenRouter), **Hugging Face TEI** or **NVIDIA NIM**, and may take three optional settings:
    
    -   **Minimum relevance score**: when the best result scores below it, the AI is told nothing fits. Leave it empty to always keep the best results. Use your model's own scale: most rerankers score from 0 to 1, but some (llama.cpp, NVIDIA NIM) give scores that can be negative, such as -1.
    -   **Batch size**: the most search results one request carries. Leave it empty for the default (32 for Hugging Face TEI, 512 for NVIDIA NIM; everything at once for the Rerank API). Set it to your server's limit if it is lower.
    -   **Endpoint path**: where requests go after the Base URL. Leave it empty for the format's own path (`/v1/ranking` for NVIDIA NIM, `/rerank` for the others). If your Base URL is already the whole address of the model (as NVIDIA's hosted models give you), tick **The base URL is the full endpoint**.
    
    For an NVIDIA hosted model, the Base URL is the model's own address, such as `https://ai.api.nvidia.com/v1/retrieval/nvidia/llama-3_2-nv-rerankqa-1b-v2/reranking`, and the **Model Name** is its id with dots, such as `nvidia/llama-3.2-nv-rerankqa-1b-v2`. The two are spelled differently (`3_2` in the address, `3.2` in the name).
    
6.  For a Text Generation model, enter the **Context Window** in tokens. It is required.
    
7.  Optionally add a **Display Name**, a **Description** and the **Pricing** fields, then click **Create**.
    

Before saving, Llumen sends the model one short request to check that it answers; the button reads **Testing...** meanwhile. If the model does not answer, nothing is saved and the dialog shows why (for example the provider's "Incorrect API key"), so you can correct the fields and try again. The same check runs when you change a model's API format, Base URL, key, authentication, or a Rerank model's batch size or endpoint path, but not when you only rename it. Each check is one small, billed request to your provider.

![The Custom Base URL form with model name, base URL, model type and context window marked](/help/img/guide-ps-ai-models-2-custom-form.png)

The Custom Base URL form. The picture shows an earlier version, with a typed Provider Name where the API Format list now is.

The form changes with the provider you pick:

| Provider | What the form asks for |
| --- | --- |
| OpenAI, Anthropic, Google AI | An **API Key**. Once a key is entered, Llumen loads the provider's model list into a **Model** selector. |
| Azure OpenAI | An **API Key** and a **Base URL** (your Azure endpoint), then the **Model**. |
| Snowflake Cortex | A **Snowflake Connection**: pick a Snowflake database source that already uses key-pair authentication (created under **Sources**). No API key is entered; Cortex models sign in through that connection. |
| Custom Base URL | **API Format**, **Model Name**, **Base URL**, **Authentication** and the **Model Type**. Put the model id exactly as the endpoint publishes it, slashes included. The API format can be changed later, under **Update**. An Embedding model must use **OpenAI-compatible** or **OpenRouter**. |

Other fields:

| Field | Notes |
| --- | --- |
| **Display Name** | Optional. Left blank, a Custom Base URL model is named after its model name, and any other model after its provider and id. |
| **Description** | Optional. |
| **Context Window** | Tokens the model can hold at once. Required for Text Generation models and hidden for Embedding models. Google AI fills it in for you. |
| **Minimum match score** | Embedding models only, and optional. How close a match must be to count when the agent searches your sources, from 0.10 to 0.90. Leave it empty for 0.40. Raise it if irrelevant results appear; lower it if relevant ones are missed. Clear it on update to go back to 0.40. |
| **Pricing** | Optional. **Input**, **Output** and **Cached input** prices per million tokens, in US dollars, used to work out the cost of each call. An Embedding model takes the input price only. A Rerank model takes an input price, a **Searches** price per 1,000 searches, or both: fill in whichever your provider bills by (Cohere charges per search; Jina and Voyage per token). Leave all of them blank for an unpriced model; Monitoring then shows its tokens without a cost. Fill in both input and output or neither, because a half-filled price records no cost. |

Llumen encrypts the API key before it stores it and never shows it again. When you update a model, the **API Key** field opens empty with a note that a key is stored; leave it empty to keep the stored key or type a new one to replace it.

The setup wizard's AI Models step offers the same Custom Base URL form, so a gateway model can be added while setting Llumen up.

## Connect through a gateway

Many sites reach their models through a gateway, such as Azure API Management, Kong, LiteLLM or nginx, that expects its own header instead of the provider's usual one. The **Authentication** setting on a model says what Llumen sends. It is offered for OpenAI, Anthropic, Azure OpenAI and Custom Base URL models; Google AI and Snowflake Cortex models always use the provider default.

| Authentication | What Llumen sends |
| --- | --- |
| **Provider default** | The **API Key**, in the header the provider expects. This is how every model worked before the setting existed, and what it still does unless you change it. |
| **Bearer Token** | `Authorization: Bearer` followed by the **API Key**. |
| **Basic Auth** | `Authorization: Basic`, from a **Username** and **Password**. |
| **API Key** | One to ten headers you name, each with its value, for example `Ocp-Apim-Subscription-Key`. |
| **No Auth** | No credential at all. |

With anything other than the provider default, Llumen removes the provider's own credential header unless you named it yourself, so a gateway that refuses unexpected headers accepts the call. **No Auth** and **API Key** need a **Base URL**, because they are meant for a gateway.

Header values are encrypted like the API key and never shown again. When you update a model, its header names are listed with empty values; leave a value empty to keep it, or type a new one to replace it. Switching a model to **Basic Auth** needs the username and password typed again.

> [!NOTE]
> The provider list comes from the AI service. If that service is not reachable, the form says the provider list could not be loaded and a new model cannot be added. Existing models and agent assignments keep working. Close and reopen the form to try again.

## Assign a model to each agent

Each row is one agent role, with its **Display Name**, **Description**, **AI Model**, **Status** and **Last Updated**. In the **AI Model** column you choose the model for that agent. Only models of the right type are offered: **Embedder** needs an Embedding model, the other three agents (**Agent Fast**, **Agent High**, **Agent Medium**) need Text Generation models, and the optional **Reranker** needs a Rerank model. A row reads **No compatible models** until you add one; the Reranker instead stays empty until you pick a model, and **None** empties it again.

1.  Open the **AI Agents** tab.
2.  To give the same model to several agents, tick the checkbox on each of their rows.
3.  Open the **Select Model (N selected)** menu above the table, choose a model, then click **Apply to N Agent(s)**.
4.  Check the **Status** column. **Active** means the agent has a model with credentials. **Inactive** means it has none.
5.  To change a single agent instead, click **Details**, pick the model under **AI Model** and click **Save Changes**.

![The AI Agents tab with two agents ticked and the bulk model menu open above the table](/help/img/guide-ps-ai-models-3-agents-tab.png)

The AI Agents tab. 1 is the tab, 2 a row checkbox, 3 the bulk model menu, 4 a Status badge and 5 the Details button. The numbers match the steps above.

## What each agent is for

| Agent | Model type | Used for |
| --- | --- | --- |
| Agent High | Text Generation | Complex planning and schema reasoning. |
| Agent Medium | Text Generation | Chat, orchestration, asset matching, query generation and execution, app building, and balanced structured outputs. |
| Agent Fast | Text Generation | Lightweight, latency-sensitive tasks that need quick responses, such as writing a one-line description for a table or column that has none when a source is analyzed. |
| Embedder | Embedding | Creating the embeddings that let the AI find the sources, assets and slides that fit a question. |
| Reranker (optional) | Rerank | Putting what the AI's search found in order of fit. Leave it empty (**None**) and Agent Fast does it. A rerank model is quicker (in our tests about 0.7–0.9 seconds against 1.1) but found the right results less often, so set one only when speed matters more. |

## Key Behaviors

-   When an agent has exactly one compatible model, Llumen assigns it automatically, and the row shows that model without a menu. When there are several, you choose from a menu.
-   The first time a compatible model exists for an agent that has none, Llumen assigns it for you. A success message such as "Sample Chat Model assigned to 5 agents" appears.
-   Click an agent's **Display Name** to change the name shown in this table. The built-in role behind it stays the same.
-   On the **AI Models** tab each model is a card showing its display name, `provider • model id`, an **Available** or **Unavailable** badge, and **Update** and **Delete** buttons. The badge reflects whether credentials are stored; it does not test the provider.
-   A model Llumen cannot use as saved also shows **Unsupported provider**, and every request to it fails. Either its provider name is not one Llumen knows, or it is an Embedding model on Anthropic, which cannot create embeddings. Open **Update**, pick its **API Format** (**OpenAI-compatible** or **OpenRouter** for an Embedding model) and save to repair it.
-   **Delete** asks for confirmation. Agents that used the model must be given another one.
-   Every change applies immediately for everyone in the organization.

## Notes / Limitations

-   Only system administrators can add, change or delete models and assignments.
-   If an agent is **Inactive**, the features that depend on it stop working until you assign a model.
