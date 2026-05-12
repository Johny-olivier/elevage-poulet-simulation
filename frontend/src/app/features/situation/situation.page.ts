import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceApiElevage } from '../../core/services/elevage-api.service';
import { ReponseSituation } from '../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../core/utils/http-error.util';
import { AriaryPipe } from '../../shared/pipes/ariary.pipe';
import { PoidsPipe } from '../../shared/pipes/poids.pipe';
import { DateFrPipe } from "../../shared/pipes/date-fr.pipe";
import { AppPageHeaderComponent } from '../../shared/components/app-page-header/app-page-header.component';
import { AppCardComponent } from '../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../shared/components/app-empty-state/app-empty-state.component';

@Component({
    standalone: true,
    selector: 'app-situation-page',
    imports: [
    CommonModule,
    ReactiveFormsModule,
    AriaryPipe,
    PoidsPipe,
    DateFrPipe,
    AppPageHeaderComponent,
    AppCardComponent,
    AppLoaderComponent,
    AppEmptyStateComponent,
],
    templateUrl: './situation.page.html',
    styleUrl: './situation.page.css',
})
export class SituationPageComponent {
    chargement = false;
    messageErreur = '';
    resultatSituation: ReponseSituation | null = null;

    readonly filterForm;

    constructor(private readonly api: ServiceApiElevage, fb: FormBuilder) {
        const today = new Date().toISOString().slice(0, 10);
        // Formulaire du filtre (date de calcul).
        this.filterForm = fb.nonNullable.group({
            date: [today, [Validators.required]],
        });
    }

    loadSituation(): void {
        if (this.filterForm.invalid) return;

        this.chargement = true;
        this.messageErreur = '';
        this.resultatSituation = null;

        const dateSelectionnee = this.filterForm.getRawValue().date;
        // L'API calcule toute la situation a partir de la date selectionnee.
        this.api.obtenirSituation(dateSelectionnee).subscribe({
            next: reponse => {
                this.resultatSituation = reponse;
                this.chargement = false;
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger la situation.');
                this.chargement = false;
            },
        });
    }
}
