from django.test import TestCase, Client
from django.urls import reverse
from .models import Team, Player, TacticalRule


class SquadAdminTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.team = Team.objects.create(
            name='Argentina',
            country='Argentina',
            stadium_name='Lusail Stadium',
            rating=91.5,
        )
        self.player = Player.objects.create(
            team=self.team,
            full_name='Lionel Messi',
            position='FWD',
            jersey_number=10,
            expected_goals=0.85,
        )
        self.rule = TacticalRule.objects.create(
            rule_name='High Press',
            pressing_intensity=0.85,
            possession_bias=0.70,
            active=True,
        )

    def test_model_string_representations(self):
        self.assertIn('Argentina', str(self.team))
        self.assertIn('#10 Lionel Messi', str(self.player))
        self.assertIn('High Press', str(self.rule))

    def test_health_endpoint(self):
        res = self.client.get(reverse('health'))
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res['Access-Control-Allow-Origin'], '*')
        data = res.json()
        self.assertEqual(data['status'], 'healthy')
        self.assertEqual(data['teams_count'], 1)
        self.assertEqual(data['players_count'], 1)

    def test_dashboard_view(self):
        res = self.client.get(reverse('dashboard'))
        self.assertEqual(res.status_code, 200)
        self.assertContains(res, 'Argentina')

    def test_json_apis(self):
        teams_res = self.client.get(reverse('api_teams'))
        self.assertEqual(teams_res.status_code, 200)
        self.assertEqual(len(teams_res.json()['teams']), 1)

        players_res = self.client.get(reverse('api_players'))
        self.assertEqual(players_res.status_code, 200)
        self.assertEqual(players_res.json()['players'][0]['full_name'], 'Lionel Messi')

        rules_res = self.client.get(reverse('api_rules'))
        self.assertEqual(rules_res.status_code, 200)
        self.assertEqual(len(rules_res.json()['rules']), 1)
