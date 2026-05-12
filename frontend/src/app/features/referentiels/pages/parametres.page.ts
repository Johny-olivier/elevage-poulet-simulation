import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceApiElevage } from '../../../core/services/elevage-api.service';
import { ParametreEconomique, Race } from '../../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../../core/utils/http-error.util';
import { AriaryPipe } from '../../../shared/pipes/ariary.pipe';
import { AppCardComponent } from '../../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../../shared/components/app-empty-state/app-empty-state.component';

@Component({
    standalone: true,
    selector: 'app-parametres-page',
    imports: [CommonModule, ReactiveFormsModule, AriaryPipe, AppCardComponent, AppLoaderComponent, AppEmptyStateComponent],
    templateUrl: './parametres.page.html',
})
export class ParametresPageComponent implements OnInit {
    races: Race[] = [];
    lignes: ParametreEconomique[] = [];
    chargement = true;
    enregistrement = false;
    messageErreur = '';
    messageSucces = '';
    raceEnEdition: string | null = null;

    readonly form;

    constructor(private readonly api: ServiceApiElevage, fb: FormBuilder) {
        // Formulaire reactif des parametres economiques (prix par race).
        this.form = fb.nonNullable.group({
            race: ['', [Validators.required]],
            prix_nourriture_par_gramme: [0, [Validators.required, Validators.min(0)]],
            prix_vente_femelle_par_gramme: [0, [Validators.required, Validators.min(0)]],
            prix_vente_male_par_gramme: [0, [Validators.required, Validators.min(0)]],
            prix_oeuf: [0, [Validators.required, Validators.min(0)]],
        });
    }

    ngOnInit(): void {
        this.reload();
    }

    reload(): void {
        this.chargement = true;
        this.messageErreur = '';

        this.api.obtenirRaces().subscribe({
            next: races => {
                this.races = races;
                this.api.obtenirParametresEconomiques().subscribe({
                    next: lignes => {
                        this.lignes = lignes;
                        this.chargement = false;
                    },
                    error: (error: unknown) => {
                        this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger les parametres economiques.');
                        this.chargement = false;
                    },
                });
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger les races.');
                this.chargement = false;
            },
        });
    }

    submit(): void {
        if (this.form.invalid) return;

        this.startSaving();
        // L'API fait un "upsert": si la race existe, elle est mise a jour.
        this.api.definirParametresEconomiques(this.form.getRawValue()).subscribe({
            next: () => {
                this.messageSucces = this.raceEnEdition ? 'Parametres modifies.' : 'Parametres enregistres.';
                this.cancelEdit();
                this.stopSavingAndReload();
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Enregistrement impossible.');
                this.enregistrement = false;
            },
        });
    }

    beginEdit(row: ParametreEconomique): void {
        this.raceEnEdition = row.race;
        this.form.reset({
            race: row.race,
            prix_nourriture_par_gramme: row.prix_nourriture_par_gramme,
            prix_vente_femelle_par_gramme: row.prix_vente_femelle_par_gramme,
            prix_vente_male_par_gramme: row.prix_vente_male_par_gramme,
            prix_oeuf: row.prix_oeuf,
        });
        // La race (cle) ne change pas pendant l'edition.
        this.form.controls.race.disable();
    }

    cancelEdit(): void {
        this.raceEnEdition = null;
        this.form.reset({
            race: '',
            prix_nourriture_par_gramme: 0,
            prix_vente_femelle_par_gramme: 0,
            prix_vente_male_par_gramme: 0,
            prix_oeuf: 0,
        });
        this.form.controls.race.enable();
    }

    remove(race: string): void {
        this.startSaving();
        this.api.supprimerParametresEconomiques(race).subscribe({
            next: () => {
                this.messageSucces = 'Parametres supprimes.';
                this.stopSavingAndReload();
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Suppression impossible.');
                this.enregistrement = false;
            },
        });
    }

    private startSaving(): void {
        this.enregistrement = true;
        this.messageErreur = '';
        this.messageSucces = '';
    }

    private stopSavingAndReload(): void {
        this.enregistrement = false;
        this.reload();
    }
}
