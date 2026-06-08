# 📈 Scalability & Architecture Note

## Current Architecture

This project is designed as a **monolith-first** system with clear separation of concerns, making it straightforward to evolve into microservices when scale demands it.

---

## 1. API Versioning

All routes are prefixed with `/api/v1/`. When breaking changes are needed:

```
/api/v1/tasks  ← existing clients
/api/v2/tasks  ← new behavior, deployed alongside v1
```

Both versions run simultaneously — zero downtime migrations, no forced client upgrades.

---

## 2. Horizontal Scaling (Stateless Auth)

JWTs are **stateless** — the server doesn't store session data. Any server instance can verify a token using the shared `JWT_SECRET`. This means:

- Deploy behind a **Load Balancer** (NGINX, AWS ALB)
- Spin up N identical server instances
- No sticky sessions needed

```
                    ┌──────────────┐
Client ──── LB ─── │  Server #1   │ ──┐
                   │  Server #2   │   ├── MongoDB (shared)
                   │  Server #3   │ ──┘
                    └──────────────┘
```

---

## 3. Database Optimization

**Indexes defined in schema:**

```js
// Task model — fast lookups by user + sorted by date
taskSchema.index({ user: 1, createdAt: -1 });

// User model — unique index on email (auto from `unique: true`)
```

**Future scaling options:**
- **MongoDB Atlas** — managed sharding and replica sets
- **Read replicas** — offload read-heavy queries
- **Connection pooling** — Mongoose handles this by default

---

## 4. Caching (Optional — Redis)

For high-traffic endpoints like admin stats or task listings:

```js
// Pseudocode — add Redis layer before DB call
const cached = await redis.get(`tasks:${userId}`);
if (cached) return JSON.parse(cached);

const tasks = await Task.find({ user: userId });
await redis.setEx(`tasks:${userId}`, 300, JSON.stringify(tasks)); // 5 min TTL
return tasks;
```

Invalidate cache on create/update/delete.

---

## 5. Microservices Migration Path

Current monolith modules map cleanly to services:

| Current Module | Future Microservice | Communication |
|----------------|---------------------|---------------|
| `auth` routes/controller | Auth Service | REST / gRPC |
| `tasks` routes/controller | Task Service | REST / gRPC |
| `admin` routes/controller | Admin Service | REST |
| `models/User.js` | Auth Service DB | MongoDB (separate) |
| `models/Task.js` | Task Service DB | MongoDB (separate) |

Use an **API Gateway** (Kong, AWS API Gateway) to route requests to the correct service.

---

## 6. Message Queue (Event-Driven)

For operations that don't need to be synchronous (e.g., sending email on registration):

```
Register API ──→ Publish event to Queue (RabbitMQ / SQS)
                        ↓
               Email Service consumes event
               and sends welcome email
```

Decouples services — if email service is down, the registration still succeeds.

---

## 7. Logging & Observability

Winston logger is already integrated. In production:

- Stream logs to **AWS CloudWatch**, **Datadog**, or **ELK Stack**
- Add **request ID middleware** to trace requests across services
- Use **Prometheus + Grafana** for metrics (request rate, latency, error rate)

---

## 8. Docker & Deployment

```yaml
# docker-compose.yml (basic)
services:
  api:
    build: ./backend
    ports: ["5000:5000"]
    environment:
      - MONGO_URI=mongodb://mongo:27017/taskmanager
      - JWT_SECRET=your_secret
    depends_on: [mongo]

  mongo:
    image: mongo:7
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

**CI/CD Pipeline:**
```
GitHub Push → GitHub Actions → Run tests → Build Docker image → Push to ECR → Deploy to ECS/EKS
```

---

## Summary

| Concern | Solution |
|---------|----------|
| Horizontal scaling | Stateless JWT + Load Balancer |
| DB performance | Mongoose indexes + Atlas sharding |
| Caching | Redis (pluggable layer) |
| Observability | Winston + cloud log aggregation |
| Future microservices | Module boundaries already defined |
| Zero-downtime deploys | API versioning + Docker |
| Async operations | Message queues (RabbitMQ / SQS) |
