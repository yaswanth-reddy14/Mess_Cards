from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.auth import get_user_model

from django.http import JsonResponse
from django.db import Error, connection

def service_home(request):
    return JsonResponse({
        "service": "Mess Cards API",
        "status": "running",
        "mode": "temporary_sqlite_demo" if settings.SQLITE_DEMO_MODE else connection.vendor,
        "health": "/health/",
        "messes": "/api/messes/",
        "frontend": "https://mess-cards-xyrg.vercel.app",
    })

def service_health(request):
    try:
        get_user_model().objects.exists()
        return JsonResponse({"api": "ok", "database": "ok"})
    except Error:
        return JsonResponse({"api": "ok", "database": "unavailable"}, status=503)

urlpatterns = [
    path("", service_home, name="home"),
    path("health/", service_health, name="health"),
    path("admin/", admin.site.urls),

    # JWT auth (EMAIL BASED LOGIN)
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # User registration
    path("api/auth/", include("users.urls")),

    # Messes
    path("api/messes/", include("messes.urls")),

    # Reviews & favorites
    path("api/", include("reviews.urls")),

    # Recommendations
    path("api/recommendations/", include("recommendations.urls")),

]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
