import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ServiceApiElevage } from '../../../core/services/elevage-api.service';
import { Incubation } from '../../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../../core/utils/http-error.util';
import { AppCardComponent } from '../../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../../shared/components/app-empty-state/app-empty-state.component';
import { DateFrPipe } from '../../../shared/pipes/date-fr.pipe';

@Component({
    standalone: true,
    selector: 'app-incubations-page',
    imports: [CommonModule, AppCardComponent, AppLoaderComponent, AppEmptyStateComponent, DateFrPipe],
    templateUrl: './incubations.page.html',
})
export class IncubationsPageComponent implements OnInit {
    lignes: Incubation[] = [];
    chargement = true;
    messageErreur = '';

    constructor(private readonly api: ServiceApiElevage) { }

    ngOnInit(): void { this.reload(); }

    reload(): void {
        this.chargement = true;
        this.messageErreur = '';
        this.api.obtenirIncubations().subscribe({
            next: lignes => { this.lignes = lignes; this.chargement = false; },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger les incubations.');
                this.chargement = false;
            },
        });
    }
}
