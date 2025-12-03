# BOOKSTORE DEVSECOPS PIPELINE

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-25-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![GitLab](https://img.shields.io/badge/GitLab-CI%2FCD-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white)
![SonarQube](https://img.shields.io/badge/SonarQube-SAST-4E9BCD?style=for-the-badge&logo=sonarqube&logoColor=white)
![Trivy](https://img.shields.io/badge/Trivy-Security-1904DA?style=for-the-badge&logo=aqua&logoColor=white)

**Production-grade DevSecOps Pipeline** with automated testing, security scanning, and continuous deployment

</div>

---

## PROJECT OBJECTIVES

Building a complete DevSecOps pipeline for Node.js Bookstore API, including:

- Automated CI/CD workflow from commit to production
- Integrated security with SAST and Container Security Scanning
- Code quality checks and test coverage
- Automated deployment to server via SSH
- Docker image management on Docker Hub

---

## SYSTEM ARCHITECTURE

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────┐     ┌─────────────────┐
│              │     │                  │     │              │     │                 │
│  Developer   │────▶│  GitLab CI/CD    │────▶│  Docker Hub  │────▶│   Ubuntu VM     │
│   (Local)    │push │  (WSL Runner)    │push │  (Registry)  │pull │   (VMware)      │
│              │     │                  │     │              │     │                 │
└──────────────┘     └────────┬─────────┘     └──────────────┘     └─────────────────┘
                              │
                              │ Security Scan
                              ▼
                       ┌─────────────┐
                       │  Security   │
                       │             │
                       │ SonarQube   │ <-- Static Application Security Testing
                       │ Trivy       │ <-- Container Vulnerability Scanning
                       │             │
                       └──────┬──────┘
                              │
                              ▼
                       [Stop Pipeline if
                        HIGH/CRITICAL found]
```

### System Components

| Component          | Description                             | Technology             |
| ------------------ | --------------------------------------- | ---------------------- |
| Application        | Backend REST API for book management    | Node.js 20, Express.js |
| CI/CD Platform     | Manages and runs pipeline automation    | GitLab CI/CD           |
| Runner Environment | Environment for executing pipeline jobs | WSL2 Ubuntu + Docker   |
| Code Quality       | Static code analysis (SAST)             | SonarQube Cloud        |
| Security Scanner   | Scans vulnerabilities in Docker images  | Trivy                  |
| Image Registry     | Stores Docker images                    | Docker Hub             |
| Deployment Target  | Production server                       | Ubuntu 22.04 on VMware |
| Authentication     | Automated connection WSL -> VM          | SSH Key (Ed25519)      |

---

## DEVSECOPS SECURITY MODEL

Pipeline designed with 3-layer security model:

```
┌─────────────────────────────────────────────────────────────┐
│                    DEVSECOPS PIPELINE                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐      ┌─────────────┐      ┌─────────────┐│
│  │             │      │             │      │             ││
│  │  CI STAGE   │      │  SECURITY   │      │  CD STAGE   ││
│  │             │      │             │      │             ││
│  │ - Install   │      │ - SonarQube │      │ - Build     ││
│  │ - Lint      │─────▶│   (SAST)    │─────▶│ - Trivy     ││
│  │ - Test      │      │             │      │ - Push      ││
│  │ - Coverage  │      │ - Quality   │      │ - Deploy    ││
│  │             │      │   Gate      │      │             ││
│  └─────────────┘      └──────┬──────┘      └─────────────┘│
│                              │                             │
│                              │                             │
│                       ┌──────▼──────┐                      │
│                       │             │                      │
│                       │ GATE KEEPER │                      │
│                       │             │                      │
│                       │ Stop if:    │                      │
│                       │ - Quality   │                      │
│                       │   < Gate    │                      │
│                       │ - HIGH/CRIT │                      │
│                       │   CVEs      │                      │
│                       │             │                      │
│                       └─────────────┘                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Layer 1: Continuous Integration (CI)

**Purpose**: Ensure code quality and functional correctness

- **Install Dependencies**: Install node_modules with npm ci (clean install)
- **Lint**: ESLint checks code conventions and best practices
- **Test**: Jest runs unit tests and integration tests
- **Coverage**: Calculate test coverage, minimum 80% required

### Layer 2: Security Scanning

**Purpose**: Detect security vulnerabilities as early as possible

**SonarQube (SAST - Static Application Security Testing)**

- Static code analysis to find potential bugs
- Detect security hotspots
- Evaluate code smells and technical debt
- Check test coverage
- Quality Gate: Pipeline fails if threshold not met

**Trivy (Container Security)**

- Scan vulnerabilities in Docker images
- Check CVE database for OS packages
- Scan dependency vulnerabilities
- Policy: Exit code 1 if HIGH or CRITICAL found
- Block deployment if critical vulnerabilities detected

### Layer 3: Continuous Deployment (CD)

**Purpose**: Safe deployment with rollback capability

- **Build**: Create Docker image with multi-stage build
- **Push**: Upload image to Docker Hub with SHA tag
- **Deploy**: SSH into Ubuntu VM, replace old container

---

## GITLAB CI/CD PIPELINE - 8 STAGES

```
                            [PIPELINE START]
                                   │
                                   ▼
        ┌──────────────────────────────────────────────┐
        │  STAGE 1: INSTALL DEPENDENCIES               │
        │  -------------------------------------------- │
        │  Command: npm ci                             │
        │  Purpose: Install dependencies               │
        │  Output: node_modules/ (cached)              │
        │  Runtime: Node.js 20 Docker image            │
        └────────────────────┬─────────────────────────┘
                             │
                             ▼
        ┌──────────────────────────────────────────────┐
        │  STAGE 2: LINT                               │
        │  -------------------------------------------- │
        │  Command: npx eslint .                       │
        │  Purpose: Check code style and conventions   │
        │  Rules: Airbnb style guide                   │
        │  Fail if: Syntax errors, bad practices       │
        └────────────────────┬─────────────────────────┘
                             │
                             ▼
        ┌──────────────────────────────────────────────┐
        │  STAGE 3: TEST                               │
        │  -------------------------------------------- │
        │  Command: npm test                           │
        │  Purpose: Run automated tests                │
        │  Framework: Jest                             │
        │  Output: coverage/ folder                    │
        │  Types: Unit tests + Integration tests       │
        └────────────────────┬─────────────────────────┘
                             │
                             ▼
        ┌──────────────────────────────────────────────┐
        │  STAGE 4: CODE SCAN (SonarQube)              │
        │  -------------------------------------------- │
        │  Tool: SonarQube Cloud                       │
        │  Analysis:                                   │
        │    - Code smells (maintainability)           │
        │    - Bugs (potential errors)                 │
        │    - Security vulnerabilities                │
        │    - Test coverage percentage                │
        │    - Duplicated code blocks                  │
        │  Output: Quality Gate PASS/FAIL              │
        └────────────────────┬─────────────────────────┘
                             │
                             ▼
        ┌──────────────────────────────────────────────┐
        │  STAGE 5: BUILD DOCKER IMAGE                 │
        │  -------------------------------------------- │
        │  Command: docker build                       │
        │  Dockerfile: Multi-stage build               │
        │    Stage 1: Build dependencies               │
        │    Stage 2: Production runtime               │
        │  Tag: bookstore-api:latest                   │
        │  Optimization: Remove dev deps, min layers   │
        └────────────────────┬─────────────────────────┘
                             │
                             ▼
        ┌──────────────────────────────────────────────┐
        │  STAGE 6: TRIVY SECURITY SCAN                │
        │  -------------------------------------------- │
        │  Tool: Aqua Trivy                            │
        │  Target: Docker image from stage 5           │
        │  Database: CVE vulnerability database        │
        │  Severity: LOW, MEDIUM, HIGH, CRITICAL       │
        │  Policy: Fail on HIGH/CRITICAL               │
        │  Exit: code 1 if vulnerabilities found       │
        └────────────────────┬─────────────────────────┘
                             │
                             ▼
        ┌──────────────────────────────────────────────┐
        │  STAGE 7: PUSH IMAGE TO DOCKER HUB           │
        │  -------------------------------------------- │
        │  Auth: DOCKER_USERNAME + DOCKER_PASSWORD     │
        │  Tags:                                       │
        │    - latest (always newest version)          │
        │    - ${CI_COMMIT_SHORT_SHA} (specific)       │
        │  Purpose: Version control, rollback ability  │
        │  Registry: Docker Hub public/private repo    │
        └────────────────────┬─────────────────────────┘
                             │
                             ▼
        ┌──────────────────────────────────────────────┐
        │  STAGE 8: DEPLOY VIA SSH                     │
        │  -------------------------------------------- │
        │  Connection: WSL -> Ubuntu VM via SSH        │
        │  Auth: SSH private key (Ed25519)             │
        │  Script: deploy.sh on target server          │
        │  Process:                                    │
        │    1. Pull new image from Docker Hub         │
        │    2. Stop old container                     │
        │    3. Remove old container                   │
        │    4. Run new container (port 3000)          │
        │    5. Verify health check                    │
        └────────────────────┬─────────────────────────┘
                             │
                             ▼
                      [PIPELINE END]
```

---

## DEPLOYMENT FLOW DETAILS

```
GitLab Runner (WSL2)                      Ubuntu VM (VMware)
      │                                          │
      │                                          │
      │  1. Prepare SSH Connection              │
      │  --------------------------------        │
      │  - Load SSH_PRIVATE_KEY                 │
      │  - Save to ~/.ssh/id_ed25519            │
      │  - Set permissions 600                  │
      │  - Add host to known_hosts              │
      │                                          │
      │  2. Execute Remote Command              │
      │  --------------------------------        │
      │  ssh user@vm-ip "deploy.sh IMAGE"       │
      ├─────────────────────────────────────────▶│
      │                                          │
      │                                          │  3. Pull New Image
      │                                          │  ----------------
      │                                          │  docker pull
      │                                          │  username/bookstore:SHA
      │                                          │
      │                                          │  4. Stop Old Container
      │                                          │  --------------------
      │                                          │  docker stop bookstore
      │                                          │  (graceful shutdown)
      │                                          │
      │                                          │  5. Remove Old Container
      │                                          │  ----------------------
      │                                          │  docker rm bookstore
      │                                          │  (cleanup old)
      │                                          │
      │                                          │  6. Start New Container
      │                                          │  ---------------------
      │                                          │  docker run -d
      │                                          │    --name bookstore
      │                                          │    -p 3000:3000
      │                                          │    --restart unless-stopped
      │                                          │    username/bookstore:SHA
      │                                          │
      │  7. Deployment Success                   │
      │  ────────────────────────────────────────│
      │◀─────────────────────────────────────────┤
      │  Return code 0                           │
      │                                          │
      ▼                                          ▼
   [DONE]                               [APP RUNNING on :3000]
```

---

## OPERATING ENVIRONMENT

### GitLab Runner (WSL2 on Windows)

**Location**: Windows Subsystem for Linux 2
**Distro**: Ubuntu
**Docker**: Docker Engine 25.x
**Role**: Executor for all pipeline jobs
**Config**: Docker socket mode (access to /var/run/docker.sock)

**Why WSL2**:

- Native Linux environment on Windows
- Better Docker performance than Docker Desktop
- Direct access to Docker daemon
- Easy SSH to Ubuntu VM in same network

### Target Server (Ubuntu VM on VMware)

**Platform**: VMware Workstation/Player
**OS**: Ubuntu 22.04 LTS
**Docker**: Docker Engine
**Network**: Bridge mode (IP in LAN)
**Role**: Production deployment target

**Deployment Path**: `/home/username/app`
**Deploy Script**: `deploy.sh` - automated script to pull and restart container

### Network Flow

```
Windows Host
    │
    ├─── WSL2 (Ubuntu)
    │      │
    │      └─── GitLab Runner
    │           └─── Docker Engine
    │                └─── Pipeline Jobs
    │
    └─── VMware
         └─── Ubuntu VM
              └─── Docker Engine
                   └─── Bookstore Container (port 3000)

Connection: WSL2 ──SSH──▶ Ubuntu VM
Network: Same LAN (192.168.x.x)
```

---

## ENVIRONMENT VARIABLES (GitLab CI/CD Variables)

Pipeline uses the following environment variables (configured in GitLab):

**Docker Hub Credentials**

- `DOCKER_USERNAME`: Docker Hub username
- `DOCKER_PASSWORD`: Access token or password

**SonarQube Configuration**

- `SONAR_HOST_URL`: SonarQube server URL
- `SONAR_TOKEN`: Authentication token for SonarQube

**Deployment Configuration**

- `DEPLOY_HOST`: Ubuntu VM IP address
- `DEPLOY_USER`: SSH username on VM
- `DEPLOY_PATH`: Path to folder containing deploy script
- `SSH_PRIVATE_KEY`: Private key for SSH (Ed25519)

---

## MONITORING AND HEALTH CHECK

### Application Health

```bash
# Endpoint
GET http://vm-ip:3000/health

# Response
{
  "status": "ok",
  "timestamp": "2025-12-03T10:30:00Z"
}
```

### Docker Container Status

```bash
# View running containers
docker ps | grep bookstore

# Application logs
docker logs -f bookstore

# Resource usage
docker stats bookstore
```

---

## TECHNOLOGY STACK SUMMARY

**Backend**: Node.js 20, Express.js
**CI/CD**: GitLab CI/CD, GitLab Runner
**Containerization**: Docker, Docker Hub
**Security**: SonarQube (SAST), Trivy (Container scan)
**Deployment**: SSH, Shell script
**Infrastructure**: WSL2 (Windows), VMware (Ubuntu VM)

---

## LICENSE

MIT License
