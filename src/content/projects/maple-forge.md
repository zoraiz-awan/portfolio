---
title: Maple Forge
summary: Internal DevSecOps platform on Azure AKS, with Azure OpenAI and AI Search.
stack: Azure AKS · Azure OpenAI · Azure AI Search · RAG
role: Cloud / Software Developer, platform and AI chatbot architecture
users: Internal development teams
order: 1
pinned: true
---

## Overview

Maple Forge is an internal DevSecOps platform at the Department of National Defence, running on Azure Kubernetes Service. Teams needed a shared, secure path to ship software, with AI assistance built into the platform instead of bolted on per project.

My work sits on the platform and its AI layer: a chatbot that answers from internal knowledge, agent skills developers run in their own tools, and a feedback pipeline that turns user survey responses into work the team can act on.

## Architecture

| Part | What it does | Runs on |
| --- | --- | --- |
| Platform | Shared, secure path for teams to ship software | Azure AKS |
| Retrieval | Indexes internal knowledge, returns the passages behind an answer | Azure AI Search |
| Assistant | Answers questions from retrieved passages | Azure OpenAI |
| Agent skills | Reusable instructions developers run in their own tools | Team repositories |

## How a question gets answered

1. **Ask.** A developer asks in plain language.
2. **Retrieve.** Azure AI Search finds the relevant internal passages.
3. **Answer.** Azure OpenAI writes the answer from those passages, a retrieval-augmented generation (RAG) pattern.
4. **Verify.** The source passages stay attached, so the developer can check the claim instead of trusting the model.

## What I did

- Work on the platform and its AI chatbot architecture: retrieval over internal knowledge with Azure AI Search and Azure OpenAI, running on AKS.
- Built AI agent skills now used by 10+ developers on the team.
- Built an AI feedback pipeline for user survey responses: free-text feedback in, insights and sentiment out, suggested fixes and draft Azure DevOps tickets, with a human approval gate before any ticket is created.

## Design choices

- **Retrieval first.** Retrieval quality decides whether an AI feature feels useful or decorative. The model is the easy part; finding the right passage is the product.
- **Human gate on automation.** The feedback pipeline drafts tickets, a person approves them. In a defence environment, automation without a gate does not ship.
- **Skills over prompts.** Agent skills package the team's way of working once, so every developer gets the same behaviour instead of writing their own prompts.

## Lessons learned

- Platform work is mostly removing friction other people feel every day.
- Retrieval quality decides whether an AI feature feels useful or decorative.

Internal platform, so there is no public link.
