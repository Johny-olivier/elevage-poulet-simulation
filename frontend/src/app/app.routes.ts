import { Routes } from '@angular/router';
import { DashboardPageComponent } from './features/dashboard/dashboard.page';
import { ReferentielsLayoutPageComponent } from './features/referentiels/referentiels-layout.page';
import { RacesPageComponent } from './features/referentiels/pages/races.page';
import { CroissancePageComponent } from './features/referentiels/pages/croissance.page';
import { ParametresPageComponent } from './features/referentiels/pages/parametres.page';
import { LotsPageComponent } from './features/lots/lots.page';
import { OperationsLayoutPageComponent } from './features/operations/operations-layout.page';
import { MortalitesPageComponent } from './features/operations/pages/mortalites.page';
import { PontesPageComponent } from './features/operations/pages/pontes.page';
import { IncubationsPageComponent } from './features/operations/pages/incubations.page';
import { SituationPageComponent } from './features/situation/situation.page';

export const routes: Routes = [
    // Les routes Angular declarent quel composant afficher dans <router-outlet />.
    { path: '', component: DashboardPageComponent, title: 'Elevage - Dashboard' },
    {
        path: 'referentiels',
        component: ReferentielsLayoutPageComponent,
        title: 'Elevage - Referentiels',
        children: [
            // Les routes "children" sont affichees dans le <router-outlet> du layout referentiels.
            { path: '', pathMatch: 'full', redirectTo: 'races' },
            { path: 'races', component: RacesPageComponent, title: 'Elevage - Races' },
            { path: 'croissance', component: CroissancePageComponent, title: 'Elevage - Suivi croissance' },
            { path: 'parametres', component: ParametresPageComponent, title: 'Elevage - Parametres economiques' },
        ],
    },
    { path: 'lots', component: LotsPageComponent, title: 'Elevage - Lots' },
    {
        path: 'operations',
        component: OperationsLayoutPageComponent,
        title: 'Elevage - Operations',
        children: [
            { path: '', pathMatch: 'full', redirectTo: 'mortalites' },
            { path: 'mortalites', component: MortalitesPageComponent, title: 'Elevage - Mortalites' },
            { path: 'pontes', component: PontesPageComponent, title: 'Elevage - Pontes' },
            { path: 'incubations', component: IncubationsPageComponent, title: 'Elevage - Incubations' },
        ],
    },
    { path: 'situation', component: SituationPageComponent, title: 'Elevage - Situation' },
    { path: '**', redirectTo: '' },
];
