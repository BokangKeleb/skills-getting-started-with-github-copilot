from copy import deepcopy

import pytest
from fastapi.testclient import TestClient
from src.app import app, activities

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_activities():
    original = deepcopy(activities)
    yield
    activities.clear()
    activities.update(original)


def test_get_activities():
    response = client.get("/activities")

    assert response.status_code == 200
    assert len(response.json()) == 9
    assert "Chess Club" in response.json()


def test_signup():
    email = "test@mergington.edu"

    response = client.post(
        "/activities/Chess Club/signup",
        params={"email": email}
    )

    assert response.status_code == 200
    assert email in activities["Chess Club"]["participants"]


def test_duplicate_signup():
    email = "michael@mergington.edu"

    response = client.post(
        "/activities/Chess Club/signup",
        params={"email": email}
    )

    assert response.status_code == 400
    assert activities["Chess Club"]["participants"].count(email) == 1


def test_signup_invalid_activity():
    response = client.post(
        "/activities/Invalid Club/signup",
        params={"email": "test@mergington.edu"}
    )

    assert response.status_code == 404


def test_unregister():
    email = "michael@mergington.edu"

    response = client.delete(
        "/activities/Chess Club/unregister",
        params={"email": email}
    )

    assert response.status_code == 200
    assert email not in activities["Chess Club"]["participants"]


def test_unregister_unknown_participant():
    response = client.delete(
        "/activities/Chess Club/unregister",
        params={"email": "unknown@mergington.edu"}
    )

    assert response.status_code == 400


def test_unregister_invalid_activity():
    response = client.delete(
        "/activities/Invalid Club/unregister",
        params={"email": "test@mergington.edu"}
    )

    assert response.status_code == 404
