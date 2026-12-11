export interface BlueprintFile {
  id: string;
  category: 'Structure' | 'Database' | 'FastAPI' | 'Flutter' | 'Docker & CI/CD' | 'API & QA';
  filename: string;
  language: string;
  summary: string;
  content: string;
}

export interface ErdTable {
  id: string;
  name: string;
  x: number;
  y: number;
  columns: { name: string; type: string; key?: 'PK' | 'FK' }[];
}

export interface ErdRelation {
  from: string;
  to: string;
  label: string;
}

export const erdTables: ErdTable[] = [
  {
    id: 'customers',
    name: 'customers',
    x: 40,
    y: 40,
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'name', type: 'VARCHAR(160)' },
      { name: 'license_limit', type: 'INTEGER' },
      { name: 'encryption_key_id', type: 'VARCHAR(64)' },
    ],
  },
  {
    id: 'sites',
    name: 'sites',
    x: 40,
    y: 230,
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'customer_id', type: 'UUID', key: 'FK' },
      { name: 'name', type: 'VARCHAR(160)' },
      { name: 'cidr_subnet', type: 'CIDR' },
    ],
  },
  {
    id: 'devices',
    name: 'devices',
    x: 320,
    y: 120,
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'site_id', type: 'UUID', key: 'FK' },
      { name: 'parent_device_id', type: 'UUID', key: 'FK' },
      { name: 'device_type', type: 'ENUM' },
      { name: 'vendor', type: 'VARCHAR(64)' },
      { name: 'model', type: 'VARCHAR(128)' },
      { name: 'firmware_version', type: 'VARCHAR(64)' },
      { name: 'ip_address', type: 'INET' },
      { name: 'mac_address', type: 'MACADDR' },
      { name: 'risk_score', type: 'SMALLINT' },
    ],
  },
  {
    id: 'security_audits',
    name: 'security_audits',
    x: 640,
    y: 40,
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'device_id', type: 'UUID', key: 'FK' },
      { name: 'https_enabled', type: 'BOOLEAN' },
      { name: 'tls_version', type: 'VARCHAR(16)' },
      { name: 'rtsp_exposure', type: 'VARCHAR(32)' },
      { name: 'upnp_enabled', type: 'BOOLEAN' },
      { name: 'p2p_enabled', type: 'BOOLEAN' },
      { name: 'audited_at', type: 'TIMESTAMPTZ' },
    ],
  },
  {
    id: 'vulnerabilities',
    name: 'vulnerabilities',
    x: 940,
    y: 230,
    columns: [
      { name: 'cve_id', type: 'VARCHAR(32)', key: 'PK' },
      { name: 'vendor', type: 'VARCHAR(64)' },
      { name: 'cvss_score', type: 'NUMERIC(3,1)' },
      { name: 'severity', type: 'ENUM' },
      { name: 'cisa_kev', type: 'BOOLEAN' },
      { name: 'fixed_version', type: 'VARCHAR(64)' },
    ],
  },
  {
    id: 'device_correlations',
    name: 'device_correlations',
    x: 640,
    y: 260,
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'device_id', type: 'UUID', key: 'FK' },
      { name: 'cve_id', type: 'VARCHAR(32)', key: 'FK' },
      { name: 'match_status', type: 'ENUM' },
      { name: 'confidence', type: 'SMALLINT' },
    ],
  },
  {
    id: 'alerts',
    name: 'alerts',
    x: 320,
    y: 410,
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'device_id', type: 'UUID', key: 'FK' },
      { name: 'alert_type', type: 'ENUM' },
      { name: 'severity', type: 'ENUM' },
      { name: 'status', type: 'ENUM' },
    ],
  },
  {
    id: 'users_rbac',
    name: 'users & audit_logs',
    x: 40,
    y: 410,
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'email', type: 'VARCHAR(255)' },
      { name: 'argon2_hash', type: 'TEXT' },
      { name: 'mfa_secret_enc', type: 'BYTEA' },
      { name: 'role', type: 'ENUM' },
    ],
  },
];

export const erdRelations: ErdRelation[] = [
  { from: 'customers', to: 'sites', label: '1:N' },
  { from: 'sites', to: 'devices', label: '1:N' },
  { from: 'devices', to: 'security_audits', label: '1:N' },
  { from: 'devices', to: 'device_correlations', label: '1:N' },
  { from: 'vulnerabilities', to: 'device_correlations', label: '1:N' },
  { from: 'devices', to: 'alerts', label: '1:N' },
];

export const blueprintFiles: BlueprintFile[] = [
  {
    id: 'folder-structure',
    category: 'Structure',
    filename: 'MONOREPO_STRUCTURE.txt',
    language: 'text',
    summary: 'Complete Clean Architecture enterprise monorepo layout (Flutter + FastAPI + PostgreSQL + Redis + Docker + CI/CD)',
    content: `cctv-guardian-enterprise/
├── .github/
│   └── workflows/
│       └── ci-cd.yml                      # Lint, Pytest, Flutter test, Trivy scan, Docker build & deploy
├── backend/                               # FastAPI Clean Architecture (Python 3.12)
│   ├── Dockerfile
│   ├── pyproject.toml
│   ├── alembic.ini
│   ├── alembic/versions/                  # Partitioned PostgreSQL migrations (10,000+ devices)
│   └── app/
│       ├── main.py                        # FastAPI app factory, CORS, OpenTelemetry, rate limits
│       ├── core/
│       │   ├── config.py                  # Pydantic Settings (AES-256 keys, JWT, Redis, DB)
│       │   ├── security.py                # Argon2id hashing, AES-256-GCM encryption, JWT + TOTP MFA
│       │   └── rbac.py                    # RBAC dependencies (Super Admin -> Viewer)
│       ├── domain/
│       │   ├── entities/                  # Pure Python domain models (Device, Risk, Vulnerability)
│       │   └── interfaces/                # Repository & Scanner abstract base classes (SOLID DIP)
│       ├── application/
│       │   ├── discovery_engine.py        # ICMP, ARP, ONVIF WS-Discovery, SNMPv3, SSDP async probes
│       │   ├── security_audit_engine.py   # TLS/HTTPS/Cert/RTSP/P2P/UPnP/ONVIF posture auditing
│       │   ├── correlation_engine.py      # NVD/MITRE/CISA KEV/Vendor matching
│       │   ├── risk_scoring_engine.py     # 0-100 multi-factor risk model
│       │   └── compliance_engine.py       # ISO 27001, NIST CSF, IEC 62443, CIS Controls
│       ├── infrastructure/
│       │   ├── db/
│       │   │   ├── session.py             # Async SQLAlchemy 2.0 + PgBouncer pooling
│       │   │   └── models.py              # Partitioned ORM tables
│       │   ├── cache/redis_client.py      # Redis cluster cache & Celery broker
│       │   └── feeds/vuln_sync.py         # Automated NVD 2.0 / CISA KEV / Vendor RSS sync
│       ├── api/v1/routers/                # Auth, Devices, Discovery, Vulns, Compliance, Reports, Alerts
│       └── tests/                         # Unit, integration & 10k-device benchmark tests
├── frontend_flutter/                      # Flutter Material 3 Cross-Platform App (Web/Desktop/Mobile)
│   ├── pubspec.yaml
│   └── lib/
│       ├── main.dart
│       ├── core/
│       │   ├── theme/app_theme.dart       # Material 3 Dark & Light ThemeData
│       │   ├── network/dio_client.dart    # JWT Refresh + TLS pinning interceptor
│       │   └── rbac/permission_guard.dart
│       ├── domain/                        # Entities & UseCases
│       ├── data/                          # Repositories & Freezed DTOs
│       └── presentation/
│           ├── providers/                 # Riverpod state notifiers
│           ├── screens/
│           │   ├── dashboard_screen.dart
│           │   ├── assets_screen.dart
│           │   ├── device_details_screen.dart  # 9-tab enterprise inspector
│           │   ├── topology_screen.dart
│           │   ├── vulnerabilities_screen.dart
│           │   ├── compliance_screen.dart
│           │   ├── reports_screen.dart
│           │   ├── alerts_screen.dart
│           │   └── settings_screen.dart
│           └── widgets/
├── infra/
│   ├── docker-compose.yml
│   ├── nginx/nginx.conf                   # TLS 1.3 reverse proxy & security headers
│   └── postgres/schema.sql                # Complete DDL with indexes & table partitioning
└── docs/
    ├── TEST_PLAN.md
    └── DEPLOYMENT_PLAN.md`,
  },
  {
    id: 'postgres-schema',
    category: 'Database',
    filename: 'infra/postgres/schema.sql',
    language: 'sql',
    summary: 'Production PostgreSQL 16 schema with RBAC, AES-256 encrypted secrets, partitioned audit/log tables for 10,000+ devices',
    content: `-- CCTV Guardian Enterprise - PostgreSQL 16 Production Schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE user_role AS ENUM ('Super Admin', 'Administrator', 'Auditor', 'Engineer', 'Viewer');
CREATE TYPE device_type AS ENUM ('Camera', 'DVR', 'NVR', 'VMS', 'Switch', 'Router', 'Firewall');
CREATE TYPE device_status AS ENUM ('Online', 'Offline', 'Degraded');
CREATE TYPE risk_severity AS ENUM ('Critical', 'High', 'Medium', 'Low', 'Informational');
CREATE TYPE match_status AS ENUM ('Confirmed Match', 'Potential Match', 'Patched', 'Unsupported Device');
CREATE TYPE alert_type AS ENUM ('Device Offline', 'New Device', 'Firmware Change', 'Configuration Change', 'New Vulnerability Match');

CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(160) NOT NULL,
    industry VARCHAR(120),
    licensed_devices INTEGER NOT NULL DEFAULT 1000,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    name VARCHAR(160) NOT NULL,
    city VARCHAR(80),
    subnet CIDR NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_sites_customer ON sites(customer_id);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(160) NOT NULL,
    password_hash TEXT NOT NULL,                  -- Argon2id encoded hash
    mfa_secret_encrypted BYTEA,                   -- AES-256-GCM encrypted TOTP seed
    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    role user_role NOT NULL DEFAULT 'Viewer',
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_code VARCHAR(32) UNIQUE NOT NULL,
    site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    parent_device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
    name VARCHAR(160) NOT NULL,
    device_type device_type NOT NULL,
    vendor VARCHAR(64) NOT NULL,
    model VARCHAR(128) NOT NULL,
    firmware_version VARCHAR(64) NOT NULL,
    build_date DATE,
    serial_number VARCHAR(128) NOT NULL,
    ip_address INET NOT NULL,
    mac_address MACADDR NOT NULL,
    vlan INTEGER,
    location VARCHAR(160),
    building VARCHAR(120),
    floor VARCHAR(32),
    status device_status NOT NULL DEFAULT 'Online',
    discovery_method VARCHAR(32) NOT NULL,
    risk_score SMALLINT NOT NULL DEFAULT 0 CHECK (risk_score BETWEEN 0 AND 100),
    risk_severity risk_severity NOT NULL DEFAULT 'Informational',
    unsupported_hardware BOOLEAN NOT NULL DEFAULT FALSE,
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_devices_site_type ON devices(site_id, device_type);
CREATE INDEX idx_devices_vendor_model_fw ON devices(vendor, model, firmware_version);
CREATE INDEX idx_devices_risk ON devices(risk_score DESC);
CREATE INDEX idx_devices_ip ON devices USING GIST (ip_address inet_ops);

CREATE TABLE security_audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    https_enabled BOOLEAN NOT NULL,
    tls_version VARCHAR(16) NOT NULL,
    cert_status VARCHAR(32) NOT NULL,
    cert_fingerprint VARCHAR(128),
    rtsp_exposure VARCHAR(48) NOT NULL,
    p2p_enabled BOOLEAN NOT NULL,
    cloud_services_enabled BOOLEAN NOT NULL,
    upnp_enabled BOOLEAN NOT NULL,
    onvif_auth_mode VARCHAR(48) NOT NULL,
    password_policy_compliant BOOLEAN NOT NULL,
    firmware_age_days INTEGER NOT NULL,
    internet_exposed BOOLEAN NOT NULL DEFAULT FALSE,
    evidence_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    audited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_sec_audits_device_time ON security_audits(device_id, audited_at DESC);

CREATE TABLE vulnerabilities (
    cve_id VARCHAR(32) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    vendor VARCHAR(64) NOT NULL,
    affected_models JSONB NOT NULL,
    affected_firmware_prefixes JSONB NOT NULL,
    fixed_version VARCHAR(128),
    severity risk_severity NOT NULL,
    cvss_score NUMERIC(3,1) NOT NULL,
    published_date DATE NOT NULL,
    sources JSONB NOT NULL,
    cisa_kev BOOLEAN NOT NULL DEFAULT FALSE,
    recommended_mitigation TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE device_correlations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    cve_id VARCHAR(32) NOT NULL REFERENCES vulnerabilities(cve_id) ON DELETE CASCADE,
    status match_status NOT NULL,
    confidence SMALLINT NOT NULL CHECK (confidence BETWEEN 0 AND 100),
    detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(device_id, cve_id)
);

CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    type alert_type NOT NULL,
    severity risk_severity NOT NULL,
    title VARCHAR(200) NOT NULL,
    details TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'Open',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Partitioned Immutable Audit Log for 10,000+ device enterprise scale
CREATE TABLE audit_logs (
    id UUID NOT NULL DEFAULT uuid_generate_v4(),
    actor_user_id UUID REFERENCES users(id),
    actor_role user_role NOT NULL,
    action VARCHAR(96) NOT NULL,
    target VARCHAR(255) NOT NULL,
    source_ip INET NOT NULL,
    outcome VARCHAR(24) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);`,
  },
  {
    id: 'fastapi-main',
    category: 'FastAPI',
    filename: 'backend/app/main.py',
    language: 'python',
    summary: 'FastAPI Clean Architecture entry point with JWT/MFA RBAC, Redis cache, and OpenAPI v1 routers',
    content: `from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from app.core.config import settings
from app.infrastructure.cache.redis_client import redis_pool
from app.api.v1.routers import auth, devices, discovery, vulnerabilities, compliance, reports, alerts

@asynccontextmanager
async def lifespan(app: FastAPI):
    await redis_pool.initialize()
    yield
    await redis_pool.close()

def create_application() -> FastAPI:
    app = FastAPI(
        title="CCTV Guardian Enterprise API",
        version="1.0.0",
        description="Authorized Surveillance Asset Discovery, Security Audit & CVE Correlation Engine",
        lifespan=lifespan,
    )

    app.add_middleware(GZipMiddleware, minimum_size=1024)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

    prefix = "/api/v1"
    app.include_router(auth.router, prefix=f"{prefix}/auth", tags=["Authentication & MFA"])
    app.include_router(devices.router, prefix=f"{prefix}/devices", tags=["Asset Management"])
    app.include_router(discovery.router, prefix=f"{prefix}/discovery", tags=["Discovery Engine"])
    app.include_router(vulnerabilities.router, prefix=f"{prefix}/vulnerabilities", tags=["Vulnerability Intelligence"])
    app.include_router(compliance.router, prefix=f"{prefix}/compliance", tags=["Compliance Center"])
    app.include_router(reports.router, prefix=f"{prefix}/reports", tags=["Reporting"])
    app.include_router(alerts.router, prefix=f"{prefix}/alerts", tags=["Alert Center"])
    return app

app = create_application()`,
  },
  {
    id: 'fastapi-engines',
    category: 'FastAPI',
    filename: 'backend/app/application/risk_and_correlation.py',
    language: 'python',
    summary: 'SOLID Risk Scoring Engine (0-100) + Vulnerability Correlation Engine + Argon2/AES-256 security',
    content: `from dataclasses import dataclass
from enum import Enum
from typing import List
from argon2 import PasswordHasher
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import os

class MatchStatus(str, Enum):
    CONFIRMED = "Confirmed Match"
    POTENTIAL = "Potential Match"
    PATCHED = "Patched"
    UNSUPPORTED = "Unsupported Device"

@dataclass(frozen=True)
class SecurityPosture:
    https_enabled: bool
    tls_version: str
    rtsp_exposure: str
    upnp_enabled: bool
    p2p_enabled: bool
    onvif_auth_mode: str
    password_policy_compliant: bool
    firmware_age_days: int
    internet_exposed: bool
    unsupported_hardware: bool

class RiskScoringEngine:
    """Deterministic 0-100 surveillance risk calculator."""

    @staticmethod
    def compute(posture: SecurityPosture, max_cvss: float, firmware_outdated: bool) -> dict:
        cvss_pts = min(35, round((max_cvss / 10.0) * 35))
        fw_age_pts = min(20, round((min(posture.firmware_age_days, 1800) / 1800.0) * 20))

        cfg_pts = 0
        if not posture.https_enabled:
            cfg_pts += 6
        if posture.tls_version in ("TLS 1.0", "None"):
            cfg_pts += 5
        if posture.rtsp_exposure == "Unauthenticated / Exposed":
            cfg_pts += 6
        if not posture.password_policy_compliant:
            cfg_pts += 4
        if posture.onvif_auth_mode == "Anonymous Allowed":
            cfg_pts += 4
        cfg_pts = min(25, cfg_pts)

        exp_pts = min(
            10,
            (5 if posture.internet_exposed else 0)
            + (3 if posture.upnp_enabled else 0)
            + (2 if posture.p2p_enabled else 0),
        )
        upd_pts = 10 if posture.unsupported_hardware else (8 if firmware_outdated else 0)

        total = min(100, cvss_pts + fw_age_pts + cfg_pts + exp_pts + upd_pts)
        severity = (
            "Critical" if total >= 80 else
            "High" if total >= 60 else
            "Medium" if total >= 35 else
            "Low" if total >= 15 else "Informational"
        )
        return {
            "total_score": total,
            "severity": severity,
            "breakdown": {
                "cvss": cvss_pts,
                "firmware_age": fw_age_pts,
                "security_config": cfg_pts,
                "exposure": exp_pts,
                "missing_updates": upd_pts,
            },
        }

class EnterpriseCryptoService:
    """Argon2id password hashing and AES-256-GCM credential envelope encryption."""
    def __init__(self, master_key_32bytes: bytes):
        self._ph = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=4)
        self._aesgcm = AESGCM(master_key_32bytes)

    def hash_password(self, plain: str) -> str:
        return self._ph.hash(plain)

    def verify_password(self, hashed: str, plain: str) -> bool:
        return self._ph.verify(hashed, plain)

    def encrypt_secret(self, plaintext: bytes) -> bytes:
        nonce = os.urandom(12)
        return nonce + self._aesgcm.encrypt(nonce, plaintext, None)`,
  },
  {
    id: 'flutter-arch',
    category: 'Flutter',
    filename: 'frontend_flutter/lib/presentation/screens/device_details_screen.dart',
    language: 'dart',
    summary: 'Flutter Material 3 Clean Architecture 9-Tab Device Details Screen + Dark/Light Theme configuration',
    content: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class AppTheme {
  static ThemeData lightTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    colorSchemeSeed: const Color(0xFF0284C7),
    scaffoldBackgroundColor: const Color(0xFFF8FAFC),
  );

  static ThemeData darkTheme = ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    colorSchemeSeed: const Color(0xFF0EA5E9),
    scaffoldBackgroundColor: const Color(0xFF020617),
  );
}

class DeviceDetailsScreen extends ConsumerStatefulWidget {
  final String deviceId;
  const DeviceDetailsScreen({super.key, required this.deviceId});

  @override
  ConsumerState<DeviceDetailsScreen> createState() => _DeviceDetailsScreenState();
}

class _DeviceDetailsScreenState extends ConsumerState<DeviceDetailsScreen>
    with SingleTickerProviderStateMixin {
  late final TabController _tabController;

  static const _tabs = [
    'Overview', 'Security', 'Vulnerabilities', 'Network',
    'Services', 'Performance', 'Compliance', 'Logs', 'Evidence',
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: _tabs.length, vsync: this);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Device Inspector · \${widget.deviceId}'),
        bottom: TabBar(
          controller: _tabController,
          isScrollable: true,
          tabs: _tabs.map((t) => Tab(text: t)).toList(),
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _OverviewTab(deviceId: widget.deviceId),
          _SecurityAuditTab(deviceId: widget.deviceId),
          _VulnerabilitiesTab(deviceId: widget.deviceId),
          const Center(child: Text('Network Interfaces & VLANs')),
          const Center(child: Text('Exposed Ports & Services')),
          const Center(child: Text('CPU / Memory / Bitrate Telemetry')),
          const Center(child: Text('ISO 27001 / NIST / IEC 62443 Mapping')),
          const Center(child: Text('Device Audit & Event Logs')),
          const Center(child: Text('ONVIF & TLS Evidence Snapshots')),
        ],
      ),
    );
  }
}`,
  },
  {
    id: 'docker-cicd',
    category: 'Docker & CI/CD',
    filename: 'infra/docker-compose.yml',
    language: 'yaml',
    summary: 'Multi-container Docker Compose stack (FastAPI + Celery Workers + PostgreSQL 16 + Redis 7 + Nginx TLS 1.3) + GitHub Actions CI/CD',
    content: `version: "3.9"

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: cctv_guardian
      POSTGRES_USER: guardian_app
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes:
      - pg_data:/var/lib/postgresql/data
      - ./postgres/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U guardian_app -d cctv_guardian"]
      interval: 10s
      retries: 5

  redis:
    image: redis:7-alpine
    command: ["redis-server", "--requirepass", "\${REDIS_PASSWORD}", "--appendonly", "yes"]
    volumes:
      - redis_data:/data

  api:
    build:
      context: ../backend
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgresql+asyncpg://guardian_app:\${DB_PASSWORD}@postgres:5432/cctv_guardian
      REDIS_URL: redis://:\${REDIS_PASSWORD}@redis:6379/0
      AES256_MASTER_KEY: \${AES256_MASTER_KEY}
      JWT_PRIVATE_KEY_PATH: /run/secrets/jwt_private.pem
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    deploy:
      replicas: 3

  discovery_worker:
    build:
      context: ../backend
      dockerfile: Dockerfile
    command: celery -A app.worker.celery_app worker --loglevel=INFO --concurrency=16
    network_mode: host   # Required for authorized Layer-2 ARP / ONVIF multicast discovery
    depends_on:
      - redis
      - postgres

  nginx:
    image: nginx:1.27-alpine
    ports:
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./certs:/etc/nginx/certs:ro
    depends_on:
      - api

volumes:
  pg_data:
  redis_data:`,
  },
  {
    id: 'api-qa-deploy',
    category: 'API & QA',
    filename: 'docs/API_QA_DEPLOYMENT.md',
    language: 'markdown',
    summary: 'OpenAPI v1 Endpoints, Enterprise QA Test Plan (10,000+ Devices), and Zero-Downtime Deployment Plan',
    content: `# CCTV Guardian Enterprise — API, QA & Deployment Specification

## 1. REST API Design (FastAPI v1)
- POST   /api/v1/auth/login                  -> Argon2id + JWT Access/Refresh + MFA Challenge
- POST   /api/v1/auth/mfa/verify             -> TOTP Verification (RFC 6238)
- POST   /api/v1/discovery/scans             -> Trigger authorized ICMP/ARP/ONVIF/SNMP/SSDP scan
- GET    /api/v1/devices                     -> Paginated 10k+ devices (cursor pagination, site/vendor/risk filters)
- GET    /api/v1/devices/{id}                -> Full 9-tab Device Details payload
- POST   /api/v1/devices/{id}/audit          -> Run Security Audit Engine (TLS, RTSP, P2P, UPnP, ONVIF)
- POST   /api/v1/vulnerabilities/correlate   -> Execute Correlation & Risk Scoring Engine
- GET    /api/v1/compliance/score            -> ISO 27001, NIST CSF, IEC 62443, CIS Controls score
- POST   /api/v1/reports/export              -> Generate PDF, XLSX, CSV reports asynchronously

## 2. QA Test Plan
1. Unit Tests (Pytest / Flutter Test):
   - RiskScoringEngine boundary tests (0, 15, 35, 60, 80, 100)
   - CorrelationEngine exact & prefix matching for Hikvision V5.x & Dahua V2.x/V4.x
   - RBAC matrix tests verifying Viewer cannot trigger scans or modify policies
2. Integration Tests:
   - Mock ONVIF WS-Discovery responder & RTSP header probe inside isolated Docker network
   - PostgreSQL partitioned audit_logs query latency < 50ms
3. Scale & Load Testing (Locust / k6):
   - Seed 12,000 simulated cameras/NVRs across 8 sites
   - Verify Dashboard KPI aggregation < 250ms via Redis cache & materialized views

## 3. Production Deployment Plan
- Phase 1: Provision Kubernetes / Docker Swarm cluster with PostgreSQL HA primary/replica & Redis Sentinel
- Phase 2: Deploy isolated Collector Agents per site VLAN for local ARP/ONVIF multicast discovery (outbound TLS 1.3 mTLS to Central Core)
- Phase 3: Enable automated daily NVD 2.0, MITRE, CISA KEV, and Vendor Advisory feed sync
- Phase 4: Enforce MFA for all Super Admin, Administrator, Auditor, and Engineer accounts`,
  },
];
