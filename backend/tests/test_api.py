"""
MemoryOS API Integration Tests
Tests: auth flow, CRUD (projects, memories, API keys), validation, auth guards.
Requires: running backend on localhost:4000 with a clean-ish database.
"""

import uuid
import httpx
import pytest

BASE = "http://localhost:4000/api"


# ── Helpers ──────────────────────────────────────────────────

def unique_email():
    return f"test_{uuid.uuid4().hex[:8]}@memoryos.test"


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


# ── Fixtures ─────────────────────────────────────────────────

@pytest.fixture(scope="module")
def client():
    with httpx.Client(base_url=BASE, timeout=10) as c:
        yield c


@pytest.fixture(scope="module")
def user_a(client: httpx.Client):
    """Register a fresh user and return {email, password, token, refreshToken, userId}."""
    email = unique_email()
    password = "Str0ngP@ss1"
    r = client.post("/auth/register", json={"email": email, "password": password, "name": "User A"})
    assert r.status_code == 201, r.text
    body = r.json()
    return {
        "email": email,
        "password": password,
        "token": body["accessToken"],
        "refreshToken": body["refreshToken"],
        "userId": body["user"]["id"],
    }


@pytest.fixture(scope="module")
def user_b(client: httpx.Client):
    """Second user for cross-user isolation tests."""
    email = unique_email()
    password = "An0therP@ss!"
    r = client.post("/auth/register", json={"email": email, "password": password, "name": "User B"})
    assert r.status_code == 201, r.text
    body = r.json()
    return {
        "email": email,
        "password": password,
        "token": body["accessToken"],
        "refreshToken": body["refreshToken"],
        "userId": body["user"]["id"],
    }


# ═══════════════════════════════════════════════════════════════
#  1. HEALTH CHECK
# ═══════════════════════════════════════════════════════════════

class TestHealth:
    def test_health_ok(self, client):
        r = client.get("/health")
        assert r.status_code == 200
        assert r.json()["status"] == "ok"


# ═══════════════════════════════════════════════════════════════
#  2. AUTH FLOW
# ═══════════════════════════════════════════════════════════════

class TestAuth:
    def test_register_success(self, client):
        r = client.post("/auth/register", json={
            "email": unique_email(), "password": "ValidP@ss1", "name": "Tester"
        })
        assert r.status_code == 201
        body = r.json()
        assert "accessToken" in body
        assert "refreshToken" in body
        assert body["user"]["email"]
        assert "password" not in body["user"]

    def test_register_duplicate_email(self, client, user_a):
        r = client.post("/auth/register", json={
            "email": user_a["email"], "password": "Dup1icate!", "name": "Dup"
        })
        assert r.status_code == 409

    def test_register_invalid_email(self, client):
        r = client.post("/auth/register", json={
            "email": "not-an-email", "password": "ValidP@ss1", "name": "Bad"
        })
        assert r.status_code == 400

    def test_register_short_password(self, client):
        r = client.post("/auth/register", json={
            "email": unique_email(), "password": "short", "name": "Short"
        })
        assert r.status_code == 400

    def test_register_missing_name(self, client):
        r = client.post("/auth/register", json={
            "email": unique_email(), "password": "ValidP@ss1"
        })
        assert r.status_code == 400

    def test_login_success(self, client, user_a):
        r = client.post("/auth/login", json={
            "email": user_a["email"], "password": user_a["password"]
        })
        assert r.status_code == 200
        body = r.json()
        assert "accessToken" in body
        assert "refreshToken" in body

    def test_login_wrong_password(self, client, user_a):
        r = client.post("/auth/login", json={
            "email": user_a["email"], "password": "WrongP@ss1"
        })
        assert r.status_code == 401

    def test_login_nonexistent_email(self, client):
        r = client.post("/auth/login", json={
            "email": "ghost@memoryos.test", "password": "Anything1!"
        })
        assert r.status_code == 401

    def test_me_authenticated(self, client, user_a):
        r = client.get("/auth/me", headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["id"] == user_a["userId"]
        assert "password" not in r.json()

    def test_me_no_token(self, client):
        r = client.get("/auth/me")
        assert r.status_code == 401

    def test_me_bad_token(self, client):
        r = client.get("/auth/me", headers=auth_headers("invalid.token.here"))
        assert r.status_code == 401

    def test_refresh_token(self, client, user_a):
        r = client.post("/auth/refresh", json={"refreshToken": user_a["refreshToken"]})
        assert r.status_code == 200
        body = r.json()
        assert "accessToken" in body
        assert "refreshToken" in body
        # Update user_a fixture token for subsequent tests
        user_a["token"] = body["accessToken"]
        user_a["refreshToken"] = body["refreshToken"]

    def test_refresh_token_rotation(self, client, user_a):
        """After refresh, old refresh token should be invalidated."""
        # Get a fresh refresh token first
        r = client.post("/auth/login", json={
            "email": user_a["email"], "password": user_a["password"]
        })
        old_refresh = r.json()["refreshToken"]

        # Use it once
        r2 = client.post("/auth/refresh", json={"refreshToken": old_refresh})
        assert r2.status_code == 200

        # Using the old one again should fail
        r3 = client.post("/auth/refresh", json={"refreshToken": old_refresh})
        assert r3.status_code == 401

    def test_refresh_token_invalid(self, client):
        r = client.post("/auth/refresh", json={"refreshToken": "bogus"})
        assert r.status_code == 401

    def test_refresh_token_missing(self, client):
        r = client.post("/auth/refresh", json={})
        assert r.status_code == 400


# ═══════════════════════════════════════════════════════════════
#  3. PROJECTS CRUD
# ═══════════════════════════════════════════════════════════════

class TestProjects:
    """Tests scoped to user_a's projects."""

    def test_create_project(self, client, user_a):
        r = client.post("/projects", json={"name": "Test Project", "description": "Desc"},
                        headers=auth_headers(user_a["token"]))
        assert r.status_code == 201
        body = r.json()
        assert body["name"] == "Test Project"
        assert body["userId"] == user_a["userId"]
        user_a["projectId"] = body["id"]  # save for later tests

    def test_create_project_missing_name(self, client, user_a):
        r = client.post("/projects", json={"description": "No name"},
                        headers=auth_headers(user_a["token"]))
        assert r.status_code == 400

    def test_create_project_no_auth(self, client):
        r = client.post("/projects", json={"name": "Nope"})
        assert r.status_code == 401

    def test_list_projects(self, client, user_a):
        r = client.get("/projects", headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        body = r.json()
        assert "data" in body
        assert "total" in body
        assert any(p["id"] == user_a["projectId"] for p in body["data"])

    def test_list_projects_pagination(self, client, user_a):
        r = client.get("/projects", params={"page": 1, "limit": 1},
                        headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["limit"] == 1

    def test_get_project_by_id(self, client, user_a):
        r = client.get(f"/projects/{user_a['projectId']}",
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["id"] == user_a["projectId"]

    def test_get_project_not_found(self, client, user_a):
        fake_id = str(uuid.uuid4())
        r = client.get(f"/projects/{fake_id}",
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 404

    def test_get_project_invalid_uuid(self, client, user_a):
        r = client.get("/projects/not-a-uuid",
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 400

    def test_update_project(self, client, user_a):
        r = client.put(f"/projects/{user_a['projectId']}",
                       json={"name": "Updated Project", "status": "PAUSED"},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["name"] == "Updated Project"
        assert r.json()["status"] == "PAUSED"

    def test_update_project_invalid_status(self, client, user_a):
        r = client.put(f"/projects/{user_a['projectId']}",
                       json={"status": "INVALID"},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 400

    def test_cross_user_project_isolation(self, client, user_a, user_b):
        """User B cannot access user A's project."""
        r = client.get(f"/projects/{user_a['projectId']}",
                       headers=auth_headers(user_b["token"]))
        assert r.status_code == 404

    def test_cross_user_project_update(self, client, user_a, user_b):
        """User B cannot update user A's project."""
        r = client.put(f"/projects/{user_a['projectId']}",
                       json={"name": "Hacked"},
                       headers=auth_headers(user_b["token"]))
        assert r.status_code == 404

    def test_cross_user_project_delete(self, client, user_a, user_b):
        """User B cannot delete user A's project."""
        r = client.delete(f"/projects/{user_a['projectId']}",
                          headers=auth_headers(user_b["token"]))
        assert r.status_code == 404

    def test_search_projects(self, client, user_a):
        r = client.get("/projects", params={"search": "Updated"},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["total"] >= 1

    def test_filter_projects_by_status(self, client, user_a):
        r = client.get("/projects", params={"status": "PAUSED"},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        for p in r.json()["data"]:
            assert p["status"] == "PAUSED"


# ═══════════════════════════════════════════════════════════════
#  4. MEMORIES CRUD
# ═══════════════════════════════════════════════════════════════

class TestMemories:

    @pytest.fixture(autouse=True)
    def _ensure_project(self, client, user_a):
        """Ensure user_a has a projectId for memory tests."""
        if "projectId" not in user_a:
            r = client.post("/projects", json={"name": "Memory Project"},
                            headers=auth_headers(user_a["token"]))
            user_a["projectId"] = r.json()["id"]

    def test_create_memory(self, client, user_a):
        r = client.post("/memories", json={
            "projectId": user_a["projectId"],
            "content": "Remember this fact",
            "type": "TEXT",
            "tags": ["test", "fact"],
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 201
        body = r.json()
        assert body["content"] == "Remember this fact"
        assert body["type"] == "TEXT"
        assert "test" in body["tags"]
        user_a["memoryId"] = body["id"]

    def test_create_memory_defaults_to_text(self, client, user_a):
        r = client.post("/memories", json={
            "projectId": user_a["projectId"],
            "content": "No explicit type",
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 201
        assert r.json()["type"] == "TEXT"

    def test_create_memory_all_types(self, client, user_a):
        for mem_type in ["CONVERSATION", "DOCUMENT", "CODE", "IMAGE", "EMBEDDING"]:
            r = client.post("/memories", json={
                "projectId": user_a["projectId"],
                "content": f"Content for {mem_type}",
                "type": mem_type,
            }, headers=auth_headers(user_a["token"]))
            assert r.status_code == 201, f"Failed to create {mem_type}: {r.text}"
            assert r.json()["type"] == mem_type

    def test_create_memory_missing_content(self, client, user_a):
        r = client.post("/memories", json={
            "projectId": user_a["projectId"],
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 400

    def test_create_memory_missing_project_id(self, client, user_a):
        r = client.post("/memories", json={
            "content": "Orphan",
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 400

    def test_create_memory_invalid_type(self, client, user_a):
        r = client.post("/memories", json={
            "projectId": user_a["projectId"],
            "content": "Bad type",
            "type": "INVALID_TYPE",
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 400

    def test_create_memory_no_auth(self, client, user_a):
        r = client.post("/memories", json={
            "projectId": user_a["projectId"],
            "content": "No auth",
        })
        assert r.status_code == 401

    def test_list_memories(self, client, user_a):
        r = client.get("/memories", params={"projectId": user_a["projectId"]},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        body = r.json()
        assert "data" in body
        assert "total" in body
        assert body["total"] >= 1

    def test_list_memories_missing_project_id(self, client, user_a):
        r = client.get("/memories", headers=auth_headers(user_a["token"]))
        assert r.status_code == 400

    def test_list_memories_filter_by_type(self, client, user_a):
        r = client.get("/memories",
                       params={"projectId": user_a["projectId"], "type": "TEXT"},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        for m in r.json()["data"]:
            assert m["type"] == "TEXT"

    def test_list_memories_search(self, client, user_a):
        r = client.get("/memories",
                       params={"projectId": user_a["projectId"], "search": "Remember"},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["total"] >= 1

    def test_list_memories_filter_by_tags(self, client, user_a):
        r = client.get("/memories",
                       params={"projectId": user_a["projectId"], "tags": "test"},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["total"] >= 1

    def test_get_memory_by_id(self, client, user_a):
        r = client.get(f"/memories/{user_a['memoryId']}",
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["id"] == user_a["memoryId"]

    def test_get_memory_not_found(self, client, user_a):
        fake = str(uuid.uuid4())
        r = client.get(f"/memories/{fake}",
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 404

    def test_update_memory(self, client, user_a):
        r = client.put(f"/memories/{user_a['memoryId']}",
                       json={"content": "Updated fact", "tags": ["updated"]},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["content"] == "Updated fact"
        assert "updated" in r.json()["tags"]

    def test_update_memory_compressed(self, client, user_a):
        r = client.put(f"/memories/{user_a['memoryId']}",
                       json={"compressed": True, "compressedContent": "compressed..."},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["compressed"] is True

    def test_cross_user_memory_get(self, client, user_a, user_b):
        """User B cannot read user A's memory."""
        r = client.get(f"/memories/{user_a['memoryId']}",
                       headers=auth_headers(user_b["token"]))
        assert r.status_code == 404

    def test_cross_user_memory_update(self, client, user_a, user_b):
        """User B cannot update user A's memory."""
        r = client.put(f"/memories/{user_a['memoryId']}",
                       json={"content": "Hacked memory"},
                       headers=auth_headers(user_b["token"]))
        assert r.status_code == 404

    def test_cross_user_memory_delete(self, client, user_a, user_b):
        """User B cannot delete user A's memory."""
        r = client.delete(f"/memories/{user_a['memoryId']}",
                          headers=auth_headers(user_b["token"]))
        assert r.status_code == 404

    def test_cross_user_memory_list(self, client, user_a, user_b):
        """User B cannot list memories from user A's project."""
        r = client.get("/memories", params={"projectId": user_a["projectId"]},
                       headers=auth_headers(user_b["token"]))
        assert r.status_code == 404


# ═══════════════════════════════════════════════════════════════
#  5. API KEYS CRUD
# ═══════════════════════════════════════════════════════════════

class TestApiKeys:

    def test_create_api_key(self, client, user_a):
        r = client.post("/api-keys", json={"name": "Test Key"},
                        headers=auth_headers(user_a["token"]))
        assert r.status_code == 201
        body = r.json()
        assert body["name"] == "Test Key"
        assert body["key"].startswith("mos_")
        assert body["prefix"] == body["key"][:12]
        user_a["apiKeyId"] = body["id"]

    def test_create_api_key_missing_name(self, client, user_a):
        r = client.post("/api-keys", json={},
                        headers=auth_headers(user_a["token"]))
        assert r.status_code == 400

    def test_create_api_key_no_auth(self, client):
        r = client.post("/api-keys", json={"name": "No auth"})
        assert r.status_code == 401

    def test_list_api_keys(self, client, user_a):
        r = client.get("/api-keys", headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        body = r.json()
        assert isinstance(body, list)
        assert len(body) >= 1
        # Full key should NOT be returned in listing
        for k in body:
            assert "key" not in k

    def test_update_api_key(self, client, user_a):
        r = client.put(f"/api-keys/{user_a['apiKeyId']}",
                       json={"name": "Renamed Key", "active": False},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 200
        assert r.json()["name"] == "Renamed Key"
        assert r.json()["active"] is False

    def test_update_api_key_not_found(self, client, user_a):
        fake = str(uuid.uuid4())
        r = client.put(f"/api-keys/{fake}",
                       json={"name": "Ghost"},
                       headers=auth_headers(user_a["token"]))
        assert r.status_code == 404

    def test_cross_user_api_key_update(self, client, user_a, user_b):
        """User B cannot update user A's API key."""
        r = client.put(f"/api-keys/{user_a['apiKeyId']}",
                       json={"name": "Hacked"},
                       headers=auth_headers(user_b["token"]))
        assert r.status_code == 404

    def test_cross_user_api_key_delete(self, client, user_a, user_b):
        """User B cannot delete user A's API key."""
        r = client.delete(f"/api-keys/{user_a['apiKeyId']}",
                          headers=auth_headers(user_b["token"]))
        assert r.status_code == 404

    def test_delete_api_key(self, client, user_a):
        # Create a throw-away key to delete
        r = client.post("/api-keys", json={"name": "To Delete"},
                        headers=auth_headers(user_a["token"]))
        key_id = r.json()["id"]

        r2 = client.delete(f"/api-keys/{key_id}",
                           headers=auth_headers(user_a["token"]))
        assert r2.status_code == 204


# ═══════════════════════════════════════════════════════════════
#  6. AUTH GUARDS (protected endpoints without token)
# ═══════════════════════════════════════════════════════════════

class TestAuthGuards:
    """Every protected endpoint must return 401 without a token."""

    @pytest.mark.parametrize("method,path", [
        ("GET", "/projects"),
        ("POST", "/projects"),
        ("GET", "/memories?projectId=00000000-0000-0000-0000-000000000000"),
        ("POST", "/memories"),
        ("GET", "/api-keys"),
        ("POST", "/api-keys"),
        ("GET", "/analytics/overview"),
        ("GET", "/settings"),
        ("PUT", "/settings"),
        ("GET", "/onboarding"),
    ])
    def test_protected_endpoint_requires_auth(self, client, method, path):
        r = client.request(method, path)
        assert r.status_code == 401, f"{method} {path} returned {r.status_code}"


# ═══════════════════════════════════════════════════════════════
#  7. DELETION (run last — cleans up)
# ═══════════════════════════════════════════════════════════════

class TestDeletion:

    def test_delete_memory(self, client, user_a):
        # Create a memory to delete
        r = client.post("/memories", json={
            "projectId": user_a["projectId"],
            "content": "Delete me",
        }, headers=auth_headers(user_a["token"]))
        mid = r.json()["id"]

        r2 = client.delete(f"/memories/{mid}",
                           headers=auth_headers(user_a["token"]))
        assert r2.status_code == 204

        # Confirm gone
        r3 = client.get(f"/memories/{mid}",
                        headers=auth_headers(user_a["token"]))
        assert r3.status_code == 404

    def test_delete_project(self, client, user_a):
        # Create a project to delete
        r = client.post("/projects", json={"name": "Ephemeral"},
                        headers=auth_headers(user_a["token"]))
        pid = r.json()["id"]

        r2 = client.delete(f"/projects/{pid}",
                           headers=auth_headers(user_a["token"]))
        assert r2.status_code == 204

        r3 = client.get(f"/projects/{pid}",
                        headers=auth_headers(user_a["token"]))
        assert r3.status_code == 404

    def test_delete_project_not_found(self, client, user_a):
        fake = str(uuid.uuid4())
        r = client.delete(f"/projects/{fake}",
                          headers=auth_headers(user_a["token"]))
        assert r.status_code == 404


# ═══════════════════════════════════════════════════════════════
#  8. EDGE CASES & 404
# ═══════════════════════════════════════════════════════════════

class TestEdgeCases:

    def test_404_unknown_endpoint(self, client):
        r = client.get("/nonexistent")
        assert r.status_code == 404

    def test_create_memory_for_nonexistent_project(self, client, user_a):
        fake = str(uuid.uuid4())
        r = client.post("/memories", json={
            "projectId": fake, "content": "Orphan",
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 404

    def test_large_content_memory(self, client, user_a):
        big = "x" * 50_000
        r = client.post("/memories", json={
            "projectId": user_a["projectId"],
            "content": big,
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 201
        assert len(r.json()["content"]) == 50_000

    def test_memory_with_metadata(self, client, user_a):
        r = client.post("/memories", json={
            "projectId": user_a["projectId"],
            "content": "With meta",
            "metadata": {"source": "test", "score": 0.95},
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 201
        assert r.json()["metadata"]["source"] == "test"

    def test_create_api_key_with_expiry(self, client, user_a):
        r = client.post("/api-keys", json={
            "name": "Expiring Key",
            "expiresAt": "2099-12-31T23:59:59Z",
        }, headers=auth_headers(user_a["token"]))
        assert r.status_code == 201
        assert r.json()["expiresAt"] is not None
