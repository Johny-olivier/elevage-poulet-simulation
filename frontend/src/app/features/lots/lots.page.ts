import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceApiElevage } from '../../core/services/elevage-api.service';
import { Incubation, Lot, Race } from '../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../core/utils/http-error.util';
import { AppPageHeaderComponent } from '../../shared/components/app-page-header/app-page-header.component';
import { AppCardComponent } from '../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../shared/components/app-empty-state/app-empty-state.component';
import { AriaryPipe } from '../../shared/pipes/ariary.pipe';
import { DateFrPipe } from '../../shared/pipes/date-fr.pipe';
import { normaliserDateInput } from '../../core/utils/date-input.util';

@Component({
    standalone: true,
    selector: 'app-lots-page',
    imports: [
        CommonModule,
        ReactiveFormsModule,
        AriaryPipe,
        DateFrPipe,
        AppPageHeaderComponent,
        AppCardComponent,
        AppLoaderComponent,
        AppEmptyStateComponent,
    ],
    templateUrl: './lots.page.html',
    styleUrl: './lots.page.css',
})
export class LotsPageComponent implements OnInit {
    lots: Lot[] = [];
    races: Race[] = [];
    sexesParLot: Record<string, { lahy: number; vavy: number }> = {};
    chargement = true;
    messageErreur = '';
    messageSucces = '';
    enregistrement = false;
    lotIdEnEdition: string | null = null;

    readonly lotForm;

    constructor(private readonly api: ServiceApiElevage, fb: FormBuilder) {
        // Reactive Forms: on declare le schema du formulaire (equivalent "data binding" en Angular).
        this.lotForm = fb.nonNullable.group({
            lot_id: ['', [Validators.required]],
            date_ajout: ['', [Validators.required]],
            nombre_initial_poulet: [0, [Validators.required, Validators.min(0)]],
            race: ['', [Validators.required]],
            age_semaine: [0, [Validators.required, Validators.min(0)]],
            prix_achat: [0, [Validators.required, Validators.min(0)]],
            notes: [''],
        });
    }

    ngOnInit(): void {
        this.refresh();
    }

    refresh(): void {
        this.chargement = true;
        this.messageErreur = '';

        this.api.obtenirRaces().subscribe({
            next: races => {
                this.races = races;
                this.api.obtenirLots().subscribe({
                    next: lots => {
                        this.lots = lots;
                        this.api.obtenirIncubations().subscribe({
                            next: incubations => {
                                this.sexesParLot = this.construireSexesParLot(incubations);
                                this.chargement = false;
                            },
                            error: (error: unknown) => {
                                this.messageErreur = extraireMessageErreurHttp(
                                    error,
                                    'Impossible de charger les incubations.',
                                );
                                this.chargement = false;
                            },
                        });
                    },
                    error: (error: unknown) => {
                        this.messageErreur = extraireMessageErreurHttp(
                            error,
                            'Impossible de charger les lots.',
                        );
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

    submitLot(): void {
        if (this.lotForm.invalid) {
            this.lotForm.markAllAsTouched();
            return;
        }

        const donnees = this.lotForm.getRawValue();
        this.startSaving();

        // Si un lot est en edition -> UPDATE, sinon -> CREATE.
        if (this.lotIdEnEdition) {
            this.api.modifierLot(this.lotIdEnEdition, donnees).subscribe({
                next: () => {
                    this.messageSucces = 'Lot modifie avec succes.';
                    this.cancelEditLot();
                    this.stopSavingAndReload();
                },
                error: (error: unknown) => {
                    this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de modifier le lot.');
                    this.enregistrement = false;
                },
            });
            return;
        }

        this.api.creerLot(donnees).subscribe({
            next: () => {
                this.messageSucces = 'Lot manuel cree avec succes.';
                this.cancelEditLot();
                this.stopSavingAndReload();
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de creer le lot manuel.');
                this.enregistrement = false;
            },
        });
    }

  beginEditLot(lot: Lot): void {
    this.lotIdEnEdition = lot.lot_id;
    this.lotForm.reset({
      lot_id: lot.lot_id,
      // On normalise la date pour remplir un <input type="date"> (format YYYY-MM-DD).
      date_ajout: normaliserDateInput(lot.date_ajout),
      nombre_initial_poulet: lot.nombre_initial_poulet,
      race: lot.race,
      age_semaine: lot.age_semaine,
      prix_achat: lot.prix_achat,
      notes: lot.notes || '',
        });
        // La cle primaire ne doit pas changer pendant une modification.
        this.lotForm.controls.lot_id.disable();
    }

    cancelEditLot(): void {
        this.lotIdEnEdition = null;
        this.lotForm.reset({
            lot_id: '',
            date_ajout: '',
            nombre_initial_poulet: 0,
            race: '',
            age_semaine: 0,
            prix_achat: 0,
            notes: '',
        });
        this.lotForm.controls.lot_id.enable();
    }

    supprimerLot(lotId: string): void {
        this.startSaving();
        this.api.supprimerLot(lotId).subscribe({
            next: () => {
                this.messageSucces = 'Lot supprime avec succes.';
                this.stopSavingAndReload();
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de supprimer ce lot.');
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
        this.refresh();
    }

    private construireSexesParLot(incubations: Incubation[]): Record<string, { lahy: number; vavy: number }> {
        const map: Record<string, { lahy: number; vavy: number }> = {};
        for (const item of incubations) {
            map[item.lot_enfant_id] = {
                lahy: item.nb_lahy ?? 0,
                vavy: item.nb_vavy ?? 0,
            };
        }
        return map;
    }

    getSexesLot(lot: Lot): { lahy: number; vavy: number } {
        if (!lot.lot_parent) {
            return { lahy: 0, vavy: lot.nombre_initial_poulet };
        }
        return this.sexesParLot[lot.lot_id] ?? { lahy: 0, vavy: lot.nombre_initial_poulet };
    }
}
