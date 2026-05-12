import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceApiElevage } from '../../../core/services/elevage-api.service';
import { Race, SuiviCroissance } from '../../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../../core/utils/http-error.util';
import { AppCardComponent } from '../../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../../shared/components/app-empty-state/app-empty-state.component';
import { PoidsPipe } from '../../../shared/pipes/poids.pipe';

@Component({
    standalone: true,
    selector: 'app-croissance-page',
    imports: [CommonModule, ReactiveFormsModule, AppCardComponent, AppLoaderComponent, AppEmptyStateComponent, PoidsPipe],
    templateUrl: './croissance.page.html',
})
export class CroissancePageComponent implements OnInit {
    races: Race[] = [];
    suivis: SuiviCroissance[] = [];
    chargement = true;
    enregistrement = false;
    messageErreur = '';
    messageSucces = '';
    edition: { race: string; semaine: number } | null = null;

    readonly form;

    constructor(private readonly api: ServiceApiElevage, fb: FormBuilder) {
        // Formulaire reactif pour le suivi de croissance par race/semaine.
        this.form = fb.nonNullable.group({
            race: ['', [Validators.required]],
            semaine: [0, [Validators.required, Validators.min(0)]],
            variation_poids: [0, [Validators.required, Validators.min(0)]],
            nourriture_semaine: [''],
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
                this.api.obtenirSuiviCroissance().subscribe({
                    next: suivis => {
                        this.suivis = suivis;
                        this.chargement = false;
                    },
                    error: (error: unknown) => {
                        this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger le suivi de croissance.');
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

        const valeursBrutes = this.form.getRawValue();
        const semaine = Number(valeursBrutes.semaine);
        const nourritureRaw = String(valeursBrutes.nourriture_semaine ?? '').trim();
        const nourriture = nourritureRaw === '' ? null : Number(nourritureRaw);

        const donnees = {
            race: valeursBrutes.race,
            semaine,
            variation_poids: Number(valeursBrutes.variation_poids),
            // Regle metier: S0 = poids initial, donc pas de nourriture.
            nourriture_semaine: semaine === 0 ? null : nourriture,
        };

        this.startSaving();

        if (this.edition) {
            this.api.modifierSuiviCroissance(this.edition.race, this.edition.semaine, donnees).subscribe({
                next: () => {
                    this.messageSucces = 'Ligne de suivi modifiee.';
                    this.cancelEdit();
                    this.stopSavingAndReload();
                },
                error: (error: unknown) => {
                    this.messageErreur = extraireMessageErreurHttp(error, 'Modification suivi impossible.');
                    this.enregistrement = false;
                },
            });
            return;
        }

        this.api.creerSuiviCroissance(donnees).subscribe({
            next: () => {
                this.messageSucces = 'Ligne de suivi ajoutee.';
                this.cancelEdit();
                this.stopSavingAndReload();
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Ajout suivi impossible.');
                this.enregistrement = false;
            },
        });
    }

    beginEdit(row: SuiviCroissance): void {
        this.edition = { race: row.race, semaine: row.semaine };
        this.form.reset({
            race: row.race,
            semaine: row.semaine,
            variation_poids: row.variation_poids,
            nourriture_semaine: row.nourriture_semaine == null ? '' : String(row.nourriture_semaine),
        });
        // Cle composee (race + semaine) : on la bloque pendant l'edition.
        this.form.controls.race.disable();
        this.form.controls.semaine.disable();
    }

    cancelEdit(): void {
        this.edition = null;
        this.form.reset({ race: '', semaine: 0, variation_poids: 0, nourriture_semaine: '' });
        this.form.controls.race.enable();
        this.form.controls.semaine.enable();
    }

    remove(row: SuiviCroissance): void {
        this.startSaving();
        this.api.supprimerSuiviCroissance(row.race, row.semaine).subscribe({
            next: () => {
                this.messageSucces = 'Ligne de suivi supprimee.';
                this.stopSavingAndReload();
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Suppression suivi impossible.');
                this.enregistrement = false;
            },
        });
    }

    formatGain(grammes: number): string {
        return `+${grammes} g`;
    }

    formatNourriture(grammes: number | null): string {
        return grammes == null ? '-' : `${grammes} g/semaine`;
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
