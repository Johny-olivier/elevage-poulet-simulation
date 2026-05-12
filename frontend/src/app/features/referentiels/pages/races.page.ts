import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceApiElevage } from '../../../core/services/elevage-api.service';
import { Race } from '../../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../../core/utils/http-error.util';
import { AppCardComponent } from '../../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../../shared/components/app-empty-state/app-empty-state.component';

@Component({
    standalone: true,
    selector: 'app-races-page',
    imports: [CommonModule, ReactiveFormsModule, AppCardComponent, AppLoaderComponent, AppEmptyStateComponent],
    templateUrl: './races.page.html',
})
export class RacesPageComponent implements OnInit {
    races: Race[] = [];
    chargement = true;
    enregistrement = false;
    messageErreur = '';
    messageSucces = '';
    raceEnEdition: string | null = null;

    readonly raceForm;

    constructor(private readonly api: ServiceApiElevage, fb: FormBuilder) {
        // Formulaire reactif: Angular gere les valeurs et la validation.
        this.raceForm = fb.nonNullable.group({
            race: ['', [Validators.required]],
            libelle: [''],
            description: [''],
            duree_incubation_jours: [21, [Validators.required, Validators.min(0)]],
            capacite_pondaison: [0, [Validators.required, Validators.min(0)]],
            pourcentage_lamokana: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
            pourcentage_incubation: [45, [Validators.required, Validators.min(0), Validators.max(100)]],
            sexe_mortalite: ['L', [Validators.required]],
            pourcentage_mortalite: [50, [Validators.required, Validators.min(0), Validators.max(100)]],
            sexe_incubation: ['L', [Validators.required]],
        });
    }

    ngOnInit(): void {
        this.reload();
    }

    reload(): void {
        this.chargement = true;
        this.api.obtenirRaces().subscribe({
            next: donnees => {
                this.races = donnees;
                this.chargement = false;
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger les races.');
                this.chargement = false;
            },
        });
    }

    submitRace(): void {
        if (this.raceForm.invalid) return;
        this.startSaving();
        const donnees = this.raceForm.getRawValue();

        // Si on edite -> UPDATE, sinon -> INSERT.
        if (this.raceEnEdition) {
            this.api.modifierRace(this.raceEnEdition, donnees).subscribe({
                next: () => {
                    this.messageSucces = 'Race modifiee.';
                    this.cancelEdit();
                    this.stopSavingAndReload();
                },
                error: (error: unknown) => {
                    this.messageErreur = extraireMessageErreurHttp(error, 'Modification race impossible.');
                    this.enregistrement = false;
                },
            });
            return;
        }

        this.api.creerRace(donnees).subscribe({
            next: () => {
                this.messageSucces = 'Race ajoutee.';
                this.cancelEdit();
                this.stopSavingAndReload();
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Ajout race impossible.');
                this.enregistrement = false;
            },
        });
    }

    beginEdit(row: Race): void {
        this.raceEnEdition = row.race;
        this.raceForm.reset({
            race: row.race,
            libelle: row.libelle || '',
            description: row.description || '',
            duree_incubation_jours: row.duree_incubation_jours,
            capacite_pondaison: row.capacite_pondaison,
            pourcentage_lamokana: row.pourcentage_lamokana,
            pourcentage_incubation: row.pourcentage_incubation,
            sexe_mortalite: row.sexe_mortalite,
            pourcentage_mortalite: row.pourcentage_mortalite,
            sexe_incubation: row.sexe_incubation,
        });
        // La cle "race" ne doit pas changer en edition.
        this.raceForm.controls.race.disable();
    }

    cancelEdit(): void {
        this.raceEnEdition = null;
        this.raceForm.reset({
            race: '',
            libelle: '',
            description: '',
            duree_incubation_jours: 21,
            capacite_pondaison: 0,
            pourcentage_lamokana: 0,
            pourcentage_incubation: 45,
            sexe_mortalite: 'L',
            pourcentage_mortalite: 50,
            sexe_incubation: 'L',
        });
        this.raceForm.controls.race.enable();
    }

    removeRace(race: string): void {
        this.startSaving();
        this.api.supprimerRace(race).subscribe({
            next: () => {
                this.messageSucces = 'Race supprimee.';
                this.stopSavingAndReload();
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Suppression race impossible.');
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
