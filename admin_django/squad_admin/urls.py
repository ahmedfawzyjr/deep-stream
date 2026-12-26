from django.contrib import admin
from django.urls import path
from . import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.dashboard_view, name='dashboard'),
    path('health', views.health_view, name='health'),
    path('api/teams/', views.api_teams_json, name='api_teams'),
    path('api/players/', views.api_players_json, name='api_players'),
    path('api/rules/', views.api_rules_json, name='api_rules'),
]
