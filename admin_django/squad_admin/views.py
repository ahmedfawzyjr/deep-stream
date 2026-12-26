from django.shortcuts import render
from django.http import JsonResponse
from .models import Team, Player, TacticalRule


def _with_cors(response: JsonResponse) -> JsonResponse:
    response['Access-Control-Allow-Origin'] = '*'
    response['Access-Control-Allow-Methods'] = 'GET, OPTIONS'
    response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    return response


def health_view(request):
    return _with_cors(JsonResponse({
        'status': 'healthy',
        'service': 'admin_django_squad',
        'teams_count': Team.objects.count(),
        'players_count': Player.objects.count(),
    }))


def dashboard_view(request):
    teams = Team.objects.all().prefetch_related('players')
    rules = TacticalRule.objects.filter(active=True)
    context = {
        'teams_count': teams.count(),
        'players_count': Player.objects.count(),
        'rules': rules,
        'teams': teams,
    }
    return render(request, 'squad_admin/dashboard.html', context)


def api_teams_json(request):
    teams = list(Team.objects.values('id', 'name', 'country', 'stadium_name', 'rating'))
    return _with_cors(JsonResponse({'status': 'success', 'teams': teams}))


def api_players_json(request):
    players = list(
        Player.objects.select_related('team').values(
            'id', 'full_name', 'position', 'jersey_number', 'expected_goals', 'team__name'
        )
    )
    return _with_cors(JsonResponse({'status': 'success', 'players': players}))


def api_rules_json(request):
    rules = list(
        TacticalRule.objects.values('id', 'rule_name', 'pressing_intensity', 'possession_bias', 'active')
    )
    return _with_cors(JsonResponse({'status': 'success', 'rules': rules}))
