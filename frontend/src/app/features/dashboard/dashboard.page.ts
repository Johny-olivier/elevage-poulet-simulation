import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServiceApiElevage } from '../../core/services/elevage-api.service';
import { Incubation, Lot, ParametreEconomique } from '../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../core/utils/http-error.util';
import { AriaryPipe } from '../../shared/pipes/ariary.pipe';
import { DateFrPipe } from '../../shared/pipes/date-fr.pipe';
import { AppPageHeaderComponent } from '../../shared/components/app-page-header/app-page-header.component';
import { AppStatCardComponent } from '../../shared/components/app-stat-card/app-stat-card.component';
import { AppCardComponent } from '../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../shared/components/app-empty-state/app-empty-state.component';
import { forkJoin } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-dashboard-page',
    imports: [
        CommonModule,
        RouterLink,
        AriaryPipe,
        DateFrPipe,
        AppPageHeaderComponent,
        AppStatCardComponent,
        AppCardComponent,
        AppLoaderComponent,
        AppEmptyStateComponent,
    ],
    templateUrl: './dashboard.page.html',
    styleUrl: './dashboard.page.css',
})
export class DashboardPageComponent implements OnInit {
    chargement = true;
    messageErreur = '';
    lots: Lot[] = [];
    pertesLamokanaParLot: Record<string, number> = {};

    constructor(private readonly api: ServiceApiElevage) { }

    ngOnInit(): void {
        // Dashboard: lots + incubations + parametres (pour calculer les pertes lamokana).
        forkJoin({
            lots: this.api.obtenirLots(),
            incubations: this.api.obtenirIncubations(),
            params: this.api.obtenirParametresEconomiques(),
        }).subscribe({
            next: ({ lots, incubations, params }) => {
                this.lots = lots;
                this.pertesLamokanaParLot = this.calculerPertesLamokana(lots, incubations, params);
                this.chargement = false;
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger le tableau de bord.');
                this.chargement = false;
            },
        });
    }

    get totalPouletsInitiaux(): number {
        // Somme des poulets au demarrage de chaque lot.
        return this.lots.reduce((acc, lot) => acc + lot.nombre_initial_poulet, 0);
    }

    get totalInvestissementInitial(): number {
        // Somme des prix d'achat initiaux.
        return this.lots.reduce((acc, lot) => acc + lot.prix_achat, 0);
    }

    get totalPerteLamokana(): number {
        return Object.values(this.pertesLamokanaParLot).reduce(
            (acc, value) => acc + value,
            0,
        );
    }

    perteLamokana(lotId: string): number {
        return this.pertesLamokanaParLot[lotId] ?? 0;
    }

    private calculerPertesLamokana(
        lots: Lot[],
        incubations: Incubation[],
        params: ParametreEconomique[],
    ): Record<string, number> {
        const prixOeufParRace = new Map(params.map(item => [item.race, item.prix_oeuf]));
        const lamokanaParLot = new Map(
            incubations.map(item => [item.lot_enfant_id, item.nb_lamokana]),
        );

        const pertes: Record<string, number> = {};
        for (const lot of lots) {
            if (!lot.lot_parent) continue;
            const lamokana = lamokanaParLot.get(lot.lot_id) ?? 0;
            const prixOeuf = prixOeufParRace.get(lot.race) ?? 0;
            pertes[lot.lot_id] = lamokana * prixOeuf;
        }

        return pertes;
    }
}
