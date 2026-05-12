import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceApiElevage } from '../../../core/services/elevage-api.service';
import { Lot, DonneesOeuf, OeufRecense } from '../../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../../core/utils/http-error.util';
import { AppCardComponent } from '../../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../../shared/components/app-empty-state/app-empty-state.component';
import { DateFrPipe } from '../../../shared/pipes/date-fr.pipe';
import { normaliserDateInput } from '../../../core/utils/date-input.util';

@Component({
    standalone: true,
    selector: 'app-pontes-page',
    imports: [CommonModule, ReactiveFormsModule, AppCardComponent, AppLoaderComponent, AppEmptyStateComponent, DateFrPipe],
    templateUrl: './pontes.page.html',
})
export class PontesPageComponent implements OnInit {
    lots: Lot[] = [];
    lignes: OeufRecense[] = [];
    chargement = true;
    enregistrement = false;
    messageErreur = '';
    messageSucces = '';
    cleEnEdition: { lot_id: string; date_ponte: string } | null = null;

    readonly form;

    constructor(private readonly api: ServiceApiElevage, fb: FormBuilder) {
        // Formulaire reactif pour le recensement des oeufs.
        this.form = fb.nonNullable.group({
            lot_id: ['', [Validators.required]],
            date_ponte: ['', [Validators.required]],
            nombre_oeufs: [0, [Validators.required, Validators.min(0)]],
            remarque: [''],
        });
    }

    ngOnInit(): void { this.reload(); }

    reload(): void {
        this.chargement = true;
        this.messageErreur = '';
        this.api.obtenirLots().subscribe({
            next: lots => {
                this.lots = lots;
                this.api.obtenirOeufs().subscribe({
                    next: lignes => { this.lignes = lignes; this.chargement = false; },
                    error: (error: unknown) => { this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger les pontes.'); this.chargement = false; },
                });
            },
            error: (error: unknown) => { this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger les lots.'); this.chargement = false; },
        });
    }

    submit(): void {
        if (this.form.invalid) return;
        const donnees = this.form.getRawValue() as DonneesOeuf;
        this.startSaving();

        if (this.cleEnEdition) {
            this.api.modifierOeuf(this.cleEnEdition.lot_id, this.cleEnEdition.date_ponte, donnees).subscribe({
                next: () => { this.messageSucces = 'Ponte modifiee.'; this.cancelEdit(); this.stopSavingAndReload(); },
                error: (error: unknown) => { this.messageErreur = extraireMessageErreurHttp(error, 'Modification impossible.'); this.enregistrement = false; },
            });
            return;
        }

        this.api.ajouterOeuf(donnees).subscribe({
            next: () => { this.messageSucces = 'Ponte ajoutee.'; this.cancelEdit(); this.stopSavingAndReload(); },
            error: (error: unknown) => { this.messageErreur = extraireMessageErreurHttp(error, 'Ajout impossible.'); this.enregistrement = false; },
        });
    }

    beginEdit(row: OeufRecense): void {
        this.cleEnEdition = { lot_id: row.lot_id, date_ponte: row.date_ponte };
        this.form.reset({
            lot_id: row.lot_id,
            // Format YYYY-MM-DD pour <input type="date">.
            date_ponte: normaliserDateInput(row.date_ponte),
            nombre_oeufs: row.nombre_oeufs,
            remarque: row.remarque || ''
        });
        // Cle composee (lot_id + date_ponte) = non modifiable en edition.
        this.form.controls.lot_id.disable();
        this.form.controls.date_ponte.disable();
    }

    cancelEdit(): void {
        this.cleEnEdition = null;
        this.form.reset({ lot_id: '', date_ponte: '', nombre_oeufs: 0, remarque: '' });
        this.form.controls.lot_id.enable();
        this.form.controls.date_ponte.enable();
    }

    remove(row: OeufRecense): void {
        this.startSaving();
        this.api.supprimerOeuf(row.lot_id, row.date_ponte).subscribe({
            next: () => { this.messageSucces = 'Ponte supprimee.'; this.stopSavingAndReload(); },
            error: (error: unknown) => { this.messageErreur = extraireMessageErreurHttp(error, 'Suppression impossible.'); this.enregistrement = false; },
        });
    }

    private startSaving(): void { this.enregistrement = true; this.messageErreur = ''; this.messageSucces = ''; }
    private stopSavingAndReload(): void { this.enregistrement = false; this.reload(); }

    get dateMinPonte(): string | null {
        const lotId = this.form.controls.lot_id.value;
        if (!lotId) return null;
        const lot = this.lots.find(item => item.lot_id === lotId);
        return lot ? normaliserDateInput(lot.date_ajout) : null;
    }
}
