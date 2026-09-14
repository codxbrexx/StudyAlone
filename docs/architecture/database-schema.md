# Database Schema

StudyAlone uses MongoDB with Mongoose ODM for persistence. Below is the complete collection schema documentation.

## Collections Overview

```mermaid
erDiagram
    User ||--o{ Session : creates
    User ||--o{ Task : owns
    User ||--o{ WorkLog : records
    User ||--o{ Note : writes
    User ||--o{ Document : uploads
    User ||--o{ FocusRoom : joins
    User ||--o{ StudyPlan : generates
    
    User {
        ObjectId _id
        String name
        String email
        String picture
        String bio
        String country
        Object settings
        Number points
        Array badges
        String role
        String status
        Date createdAt
    }
    
    FocusRoom {
        ObjectId _id
        String name
        String code
        ObjectId host
        Array participants
        Boolean isPrivate
        Number maxParticipants
    }
    
    Note {
        ObjectId _id
        ObjectId user
        String title
        String content
        Array tags
        String folder
    }

    Document {
        ObjectId _id
        ObjectId user
        String filename
        String fileUrl
        Number chunkCount
    }
```

---

## Collections Reference

### 1. User Schema (`users`)
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | - | Unique identifier |
| `name` | String | Yes | - | Full user name |
| `email` | String | Yes | - | Unique email address |
| `picture` | String | No | Avatar URL | Profile image |
| `bio` | String | No | "" | User bio (max 160 chars) |
| `country` | String | No | "" | User country |
| `password` | String | Yes | - | Hashed password |
| `role` | String | Yes | "user" | Role (`user`, `admin`) |
| `points` | Number | No | 0 | Gamification experience points |

### 2. FocusRoom Schema (`focusrooms`)
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | - | Unique room ID |
| `name` | String | Yes | - | Display name of the room |
| `code` | String | Yes | Auto | Unique join code (`study-nest-*`) |
| `host` | ObjectId | Yes | - | Room creator ID |
| `participants` | Array | No | `[]` | List of active participant user IDs |
| `isPrivate` | Boolean | No | `false` | Privacy flag |
| `maxParticipants` | Number | No | `10` | Maximum room capacity |

### 3. Note Schema (`notes`)
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | - | Unique note ID |
| `user` | ObjectId | Yes | - | Author user ID |
| `title` | String | Yes | - | Note title |
| `content` | String | Yes | - | Note body content |
| `tags` | Array | No | `[]` | Note categories |
| `folder` | String | No | "General" | Workspace folder name |

### 4. Document & DocumentChunk Schemas (`documents`, `documentchunks`)
Used for RAG note search and retrieval:
- `Document`: Stores original uploaded study PDF metadata (`filename`, `fileUrl`, `user`).
- `DocumentChunk`: Stores chunked text embeddings and vector content for AI context matching.

### 5. Task Schema (`tasks`)
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | - | Unique task ID |
| `user` | ObjectId | Yes | - | Owner user ID |
| `title` | String | Yes | - | Task title |
| `description` | String | No | "" | Task description |
| `status` | String | No | "todo" | Status (`todo`, `in-progress`, `done`) |
| `priority` | String | No | "medium" | Priority level (`low`, `medium`, `high`) |
| `tags` | Array | No | `[]` | Category tags |

### 6. Session Schema (`sessions`)
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | - | Unique session ID |
| `user` | ObjectId | Yes | - | User ID |
| `type` | String | Yes | - | Session type (`focus`, `short-break`, `long-break`, `stopwatch`) |
| `duration` | Number | Yes | - | Session duration in seconds |
| `startTime` | Date | Yes | - | Start timestamp |
| `endTime` | Date | No | - | End timestamp |

### 7. WorkLog Schema (`worklogs`)
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | - | Unique log ID |
| `user` | ObjectId | Yes | - | User ID |
| `startTime` | Date | Yes | - | Clock in timestamp |
| `endTime` | Date | No | - | Clock out timestamp |
| `breakTime` | Number | No | `0` | Recorded break time in seconds |

### 8. StudyPlan Schema (`studyplans`)
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `_id` | ObjectId | Auto | - | Unique plan ID |
| `user` | ObjectId | Yes | - | User ID |
| `targetExam` | String | Yes | - | Name of upcoming exam |
| `examDate` | Date | Yes | - | Scheduled exam date |
| `weeklySchedule` | Array | Yes | - | AI-generated daily study schedule |

---

**Last Updated:** August 2026
