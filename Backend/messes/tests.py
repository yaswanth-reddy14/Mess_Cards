from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.db import OperationalError
from rest_framework.test import APITestCase


class DeploymentTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        User = get_user_model()
        cls.owner = User.objects.create_user(
            "owner@example.test", "Demo Owner", "OWNER", "test-password-unique"
        )
        cls.student = User.objects.create_user(
            "student@example.test", "Demo Student", "STUDENT", "test-password-unique"
        )

    def test_health_checks_the_application_database(self):
        self.assertEqual(self.client.get("/health/").status_code, 200)
        with patch("config.urls.get_user_model", side_effect=OperationalError("database unavailable")):
            response = self.client.get("/health/")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"api": "ok", "database": "unavailable"})

    def test_jwt_login_refresh_and_current_profile(self):
        login = self.client.post("/api/auth/login/", {
            "email": self.student.email,
            "password": "test-password-unique",
        }, format="json")
        self.assertEqual(login.status_code, 200)
        refresh = self.client.post("/api/auth/refresh/", {"refresh": login.data["refresh"]}, format="json")
        self.assertEqual(refresh.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.data['access']}")
        self.assertEqual(self.client.get("/api/auth/me/").json()["role"], "STUDENT")

    def test_only_owners_can_create_messes(self):
        fields = {
            "name": "Local Demo",
            "address": "Example Street",
            "location": "Example City",
            "food_type": "VEG",
            "monthly_price": 1000,
            "meals_included": "LUNCH",
        }
        self.client.force_authenticate(self.student)
        self.assertEqual(self.client.post("/api/messes/", fields).status_code, 403)
        self.client.force_authenticate(self.owner)
        self.assertEqual(self.client.post("/api/messes/", fields).status_code, 201)
        self.assertEqual(len(self.client.get("/api/messes/").json()), 1)
