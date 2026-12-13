from django.conf import settings
from django.test import Client, TestCase, override_settings
from django.urls import reverse

from config.settings import merge_origins


class HealthCheckTests(TestCase):
    def test_health_check_is_public_and_reports_ok(self):
        response = self.client.get(reverse("health-check"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})


class TrustedOriginTests(TestCase):
    def test_merge_origins_strips_slashes_blanks_and_duplicates(self):
        self.assertEqual(
            merge_origins("https://app.example.com/", " https://app.example.com", "", "http://localhost:8080"),
            ["https://app.example.com", "http://localhost:8080"],
        )

    def test_frontend_url_is_always_trusted(self):
        self.assertIn(settings.FRONTEND_URL, settings.CSRF_TRUSTED_ORIGINS)
        self.assertIn(settings.FRONTEND_URL, settings.CORS_ALLOWED_ORIGINS)

    @override_settings(
        ALLOWED_HOSTS=["api.example.com"],
        CSRF_TRUSTED_ORIGINS=merge_origins("https://app.example.com/"),
    )
    def test_proxied_post_from_frontend_origin_passes_csrf(self):
        client = Client(enforce_csrf_checks=True, HTTP_HOST="api.example.com")
        client.get(reverse("auth-csrf"), secure=True)
        token = client.cookies["csrftoken"].value
        response = client.post(
            reverse("auth-login"),
            {"identifier": "nobody", "password": "wrong-password"},
            content_type="application/json",
            secure=True,
            HTTP_ORIGIN="https://app.example.com",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(response.status_code, 400)

    @override_settings(ALLOWED_HOSTS=["api.example.com"], CSRF_TRUSTED_ORIGINS=["https://app.example.com"])
    def test_post_from_unknown_origin_is_rejected(self):
        client = Client(enforce_csrf_checks=True, HTTP_HOST="api.example.com")
        client.get(reverse("auth-csrf"), secure=True)
        token = client.cookies["csrftoken"].value
        response = client.post(
            reverse("auth-login"),
            {"identifier": "nobody", "password": "wrong-password"},
            content_type="application/json",
            secure=True,
            HTTP_ORIGIN="https://evil.example.com",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(response.status_code, 403)



class ApiDocsTests(TestCase):
    def test_swagger_ui_is_served(self):
        response = self.client.get(reverse("api-docs"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "swagger-ui")

    def test_schema_lists_the_api_endpoints(self):
        response = self.client.get(reverse("api-docs"), {"format": "openapi"})
        self.assertEqual(response.status_code, 200)
        paths = response.json()["paths"]
        for path in ["/auth/login/", "/auth/profile/", "/lists/", "/lists/{list_id}/items/", "/items/{id}/"]:
            self.assertIn(path, paths)
