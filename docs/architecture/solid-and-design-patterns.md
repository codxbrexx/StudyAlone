# SOLID Principles & Design Patterns Architecture Guide

> **StudyAlone Engineering Architecture Standard**  
> *A comprehensive architectural reference for maintainability, modularity, and extensibility across the full-stack StudyAlone codebase.*

---

## 1. Executive Summary

As StudyAlone grows into an international platform supporting tens of thousands of concurrent students, real-time focus rooms, procedural audio synthesis, and generative AI study advising, engineering maintainability is paramount.

This document details how StudyAlone applies:
1. **SOLID Principles**: Object-oriented and functional architecture rules that ensure classes, modules, and hooks have single reasons to change, are open for extension, and depend on stable abstractions.
2. **GoF & Modern Design Patterns**: Proven design structures (Strategy, Observer, Adapter, Factory, Specification, Repository, and Facade) implemented across both the React frontend and Node.js backend.

---

## 2. High-Level Architecture Overview

```mermaid
graph TB
    subgraph "Frontend Layer (React 19 + TypeScript)"
        UI[UI Components & Modals]
        Hooks[Custom Hooks<br/>useLocalStorage, useEntitlement]
        Store[Zustand State Stores<br/>useTimerStore, useRoomStore]
        
        subgraph "Audio Subsystem (Strategy Pattern)"
            AudioEngine[AudioEngine<br/>Master Context & Gain Lifecycle]
            Registry[SoundStrategyRegistry]
            Strategies[Sound Strategies<br/>Rain, White, Pink, Brown, Ocean, Birds, Waves]
            AudioEngine --> Registry
            Registry --> Strategies
        end

        subgraph "Storage Layer (Adapter Pattern)"
            StorageAdapterContract[IStorageAdapter Interface]
            LocalStorageAdapter[LocalStorageAdapter]
            MemoryStorageAdapter[MemoryStorageAdapter]
            StorageAdapterContract --> LocalStorageAdapter
            StorageAdapterContract --> MemoryStorageAdapter
        end

        UI --> Hooks
        UI --> Store
        Hooks --> StorageAdapterContract
        Store --> AudioEngine
    end

    subgraph "Backend API Layer (Node.js + Express)"
        Controllers[Route Controllers<br/>sessionController, aiController, authController]
        
        subgraph "Observer Subsystem (Domain Event Bus)"
            EventBus[DomainEventBus<br/>Pub/Sub Event Dispatcher]
            SessionSubscribers[Session Subscribers<br/>Task Pomodoro Counters<br/>Leaderboard Scoring<br/>Firestore Replication]
            EventBus --> SessionSubscribers
        end

        subgraph "Gamification Subsystem (Specification Pattern)"
            BadgeService[badgeService]
            BadgeRegistry[BadgeRuleRegistry]
            BadgeRules[Badge Specifications<br/>XP, Streak, Time-of-Day, Social]
            BadgeService --> BadgeRegistry
            BadgeRegistry --> BadgeRules
        end

        subgraph "AI Intelligence Subsystem (Provider Strategy & Factory)"
            LLMService[llmService Facade]
            AIFactory[AIProviderFactory]
            GeminiProvider[GeminiProvider]
            MockAIProvider[MockAIProvider]
            LLMService --> AIFactory
            AIFactory --> GeminiProvider
            AIFactory --> MockAIProvider
        end

        Controllers --> EventBus
        Controllers --> BadgeService
        Controllers --> LLMService
    end

    subgraph "Persistence & Cloud"
        MongoDB[(MongoDB Atlas)]
        Redis[(Redis / Memory Cache)]
        Firestore[(Google Cloud Firestore)]
        GeminiAPI[Google Gemini 2.0 Flash]
    end

    Controllers --> MongoDB
    SessionSubscribers --> Redis
    SessionSubscribers --> Firestore
    GeminiProvider --> GeminiAPI
```

---

## 3. SOLID Principles in StudyAlone

### S — Single Responsibility Principle (SRP)
> *"A class or module should have one, and only one, reason to change."*

| Domain | Before (Anti-pattern) | After (StudyAlone Implementation) |
|---|---|---|
| **Audio Synthesizer** | `AudioEngine` managed AudioContext lifecycle, master gain, AND contained 11 hardcoded procedural algorithms in a 200-line `switch(id)` block. | `AudioEngine` only manages context lifecycle and master gain. Individual sound generation formulas are encapsulated into dedicated strategy classes (`RainStrategy`, `WhiteNoiseStrategy`, `OceanStrategy`). |
| **Storage Persistence** | UI hooks (`useLocalStorage`) and API interceptors directly accessed `window.localStorage` with ad-hoc serialization, quota error handling, and hardcoded side effects. | `IStorageAdapter` / `LocalStorageAdapter` encapsulates serialization, quota error handling, and private browsing fallbacks. Hooks and API interceptors only focus on state/request lifecycle. |
| **Session Controller** | `sessionController.js` handled HTTP validation, DB persistence, XP evaluation, Firestore replication, Leaderboard sorted-set scoring, and Task pomodoro counters all in one function. | `sessionController.js` creates the session, awards session XP, and publishes `SESSION_COMPLETED`. Secondary side-effects are handled independently by `SessionSubscribers`. |
| **Gamification Badges** | `badgeService.js` mixed badge catalog metadata with 20+ procedural `if/else` checks for XP, streaks, and timestamps. | `BadgeRule` specifications isolate qualification predicates into declarative rules managed by `BadgeRuleRegistry`. |
| **Request Validation** | Controllers (`roomController`, `timerPresetController`, `tagController`) executed ad-hoc imperative `if (!name)` checks and manual error throwing. | Declarative Zod schemas in `schemas.js` coupled with `validate()` middleware isolate input contract enforcement, boundary validation, and type coercion before request handlers run. |

---


### O — Open/Closed Principle (OCP)
> *"Software entities should be open for extension, but closed for modification."*

#### 1. Procedural Audio Extensibility (Strategy Pattern)
To add a new ambient soundscape (e.g., `BinauralBeatsStrategy` or `CafeNoiseStrategy`), developers implement `SoundSynthesisStrategy` without modifying a single line of `AudioEngine`:

```typescript
// frontend/src/utils/audioStrategies/types.ts
export interface SoundSynthesisStrategy {
  readonly id: string;
  readonly aliases?: string[];
  generate(ctx: AudioContext, output: GainNode): () => void;
}

// Extensibility hook:
audioEngine.registerStrategy(new CustomBinauralStrategy());
```

#### 2. Dynamic Gamification Badges (Specification Pattern)
New user achievements can be added dynamically at runtime or in config files:

```javascript
// backend/src/services/badges/badgeRules.js
badgeRuleRegistry.registerRule("weekend_scholar", (user, ctx) => {
  return ctx.isWeekend && ctx.dailyFocusMinutes >= 180;
});
```
The evaluation engine iterates over all registered rules without needing modifications to `badgeService.js`.

#### 3. Pluggable AI Backends (Factory & Strategy Pattern)
The AI assistant can switch from Google Gemini to Anthropic Claude or a local Ollama model simply by registering a new `BaseAIProvider`:

```javascript
// backend/src/services/ai/providers/aiProviderFactory.js
aiProviderFactory.register("claude", new ClaudeProvider());
aiProviderFactory.setActiveProvider("claude");
```

---

### L — Liskov Substitution Principle (LSP)
> *"Subtypes must be substitutable for their base types without altering correctness."*

- **Storage Adapters**: `LocalStorageAdapter` and `MemoryStorageAdapter` both strictly implement `IStorageAdapter`:
  ```typescript
  export interface IStorageAdapter {
    getItem<T>(key: string, defaultValue?: T): T | null;
    setItem<T>(key: string, value: T): boolean;
    removeItem(key: string): void;
    clear(): void;
    hasItem(key: string): boolean;
  }
  ```
  In unit tests, Node.js SSR, or private browsing modes where `window.localStorage` throws security exceptions, `MemoryStorageAdapter` acts as an identical in-memory drop-in replacement with zero code changes required in calling components.

- **AI Providers**: `MockAIProvider` substitutes `GeminiProvider` during CI runs and local development when `GEMINI_API_KEY` is not present, ensuring test suites and offline local runs never crash with network timeouts.

---

### I — Interface Segregation Principle (ISP)
> *"Clients should not be forced to depend on interfaces they do not use."*

In StudyAlone, instead of monolithic "God API" objects:
- Services are split into fine-grained, domain-specific modules:
  - `authService.ts`: login, register, profile
  - `tagService.ts`: custom study tags
  - `timerPresetService.ts`: pomodoro configurations
  - `storageAdapter.ts`: persistence contract
  - `seoAnalytics.ts`: organic telemetry
- Consumers only import the specific interface and methods they require, minimizing bundle footprint and preventing accidental coupling.

---

### D — Dependency Inversion Principle (DIP)
> *"High-level modules should not depend on low-level modules; both should depend on abstractions."*

- **Hooks Depend on Storage Abstraction**: `useLocalStorage` depends on `IStorageAdapter`, not the concrete global `window.localStorage`. The active adapter can be swapped at runtime or injected via parameters:
  ```typescript
  export function useLocalStorage<T>(
    key: string,
    initialValue: T,
    adapter: IStorageAdapter = getStorageAdapter()
  ) { ... }
  ```
- **Controllers Depend on Event Bus**: `sessionController` does not depend on `Task` or `leaderboardCacheService` directly for side-effects; it publishes an abstract domain event `DomainEventBus.Events.SESSION_COMPLETED`.
- **AI Services Depend on Provider Contracts**: `chatAssistant.js`, `studyPlanner.js`, and `ragAssistant.js` call `generate()`, `generateJSON()`, and `generateEmbedding()` via the abstract provider interface, shielded from changes in external vendor SDKs.

---

## 4. Design Patterns Catalog in StudyAlone

| Pattern | Category | Primary Location | Architectural Intent |
|---|---|---|---|
| **Strategy Pattern** | Behavioral | `frontend/src/utils/audioStrategies/` | Encapsulates distinct procedural sound synthesis algorithms into swappable strategies. |
| **Strategy Pattern** | Behavioral | `backend/src/services/ai/providers/` | Decouples AI generation algorithms (Gemini, Claude, Mock) behind `BaseAIProvider`. |
| **Observer Pattern** | Behavioral | `backend/src/events/domainEventBus.js` | Dispatches domain events (`session.completed`, `xp.awarded`) to decoupled domain subscribers. |
| **Adapter Pattern** | Structural | `frontend/src/services/storage/` | Bridges browser `localStorage`, `sessionStorage`, and memory fallback into a uniform `IStorageAdapter`. |
| **Specification Pattern** | Behavioral | `backend/src/services/badges/` | Evaluates composite qualification criteria for gamification badges as declarative predicates. |
| **Factory / Service Locator** | Creational | `backend/src/services/ai/providers/aiProviderFactory.js` | Manages runtime instantiation and selection of AI provider strategies. |
| **Facade Pattern** | Structural | `backend/src/services/llmService.js` | Presents a unified, ergonomic API (`generate`, `generateJSON`, `embed`) shielding clients from provider complexity. |
| **Circuit Breaker Pattern** | Resilience | `backend/src/infrastructure/resilience/` | Prevents cascading failure during upstream provider outages (e.g. Gemini 503s). |

---

## 5. Developer Guide: Adding New Features with SOLID

When contributing new capabilities to StudyAlone, follow this architectural checklist:

### When adding a new Ambient Sound:
1. Create a strategy class in `frontend/src/utils/audioStrategies/soundStrategies.ts` implementing `SoundSynthesisStrategy`.
2. Register the strategy in `frontend/src/utils/audioStrategies/soundRegistry.ts`.
3. Add tests in `frontend/src/tests/utils/audioStrategies.test.ts`.

### When adding a new Gamification Badge:
1. Add the badge metadata object to `ALL_BADGES` in `backend/src/services/badgeService.js`.
2. Register its qualification rule in `backend/src/services/badges/badgeRules.js` using `this.registerRule(id, predicate)`.
3. Add a test case in `backend/tests/badgeRules.test.js`.

### When adding a new Post-Session Action (e.g. Push Notification, Retrospective):
1. Do **NOT** add procedural code to `sessionController.js`.
2. Add a new event listener in `backend/src/events/subscribers/` subscribing to `DomainEventBus.Events.SESSION_COMPLETED`.
3. Verify test isolation in `backend/tests/domainEventBus.test.js`.

---

**Document Version:** 1.0.0  
**Maintained By:** StudyAlone Core Architecture Team  
**Last Updated:** October 2026
