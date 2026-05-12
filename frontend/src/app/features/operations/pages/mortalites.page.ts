import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceApiElevage } from '../../../core/services/elevage-api.service';
import { Lot, Mortalite, DonneesMortalite, ConflitMortalite } from '../../../core/models/elevage.models';
import { extraireMessageErreurHttp } from '../../../core/utils/http-error.util';
import { AppCardComponent } from '../../../shared/components/app-card/app-card.component';
import { AppLoaderComponent } from '../../../shared/components/app-loader/app-loader.component';
import { AppEmptyStateComponent } from '../../../shared/components/app-empty-state/app-empty-state.component';
import { DateFrPipe } from '../../../shared/pipes/date-fr.pipe';
import { normaliserDateInput } from '../../../core/utils/date-input.util';

@Component({
    standalone: true,
    selector: 'app-mortalites-page',
    imports: [CommonModule, ReactiveFormsModule, AppCardComponent, AppLoaderComponent, AppEmptyStateComponent, DateFrPipe],
    templateUrl: './mortalites.page.html',
    styleUrl: './mortalites.page.css',
})
export class MortalitesPageComponent implements OnInit {
    @ViewChild('dialogConflit') dialogConflit?: ElementRef<HTMLDialogElement>;

    lots: Lot[] = [];
    lignes: Mortalite[] = [];
    chargement = true;
    enregistrement = false;
    messageErreur = '';
    messageSucces = '';
    idEnEdition: number | null = null;
    conflitMortalite: ConflitMortalite | null = null;
    derniereSoumission: DonneesMortalite | null = null;

    readonly form;

    constructor(private readonly api: ServiceApiElevage, fb: FormBuilder) {
        // Formulaire reactif: saisie des mortalites par lot.
        this.form = fb.nonNullable.group({
            lot_id: ['', [Validators.required]],
            date_mortalite: ['', [Validators.required]],
            nombre_morts: [1, [Validators.required, Validators.min(1)]],
            commentaire: [''],
        });
    }

    ngOnInit(): void {
        this.reload();
    }

    reload(): void {
        this.chargement = true;
        this.messageErreur = '';
        this.api.obtenirLots().subscribe({
            next: lots => {
                this.lots = lots;
                this.api.obtenirMortalites().subscribe({
                    next: lignes => {
                        this.lignes = lignes;
                        this.chargement = false;
                    },
                    error: (error: unknown) => {
                        this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger les mortalites.');
                        this.chargement = false;
                    },
                });
            },
            error: (error: unknown) => {
                this.messageErreur = extraireMessageErreurHttp(error, 'Impossible de charger les lots.');
                this.chargement = false;
            },
        });
    }

    submit(): void {
        if (this.form.invalid) return;
        const donnees = {
            ...(this.form.getRawValue() as DonneesMortalite),
            strategie_depassement_sexe: null,
        };
        this.derniereSoumission = donnees;
        this.envoyerMortalite(donnees);
    }

    beginEdit(row: Mortalite): void {
        this.idEnEdition = row.mortalite_id;
        this.form.reset({
            lot_id: row.lot_id,
            // Format YYYY-MM-DD pour <input type="date">.
            date_mortalite: normaliserDateInput(row.date_mortalite),
            nombre_morts: row.nombre_morts,
            commentaire: row.commentaire || '',
        });
    }

    cancelEdit(): void {
        this.idEnEdition = null;
        this.fermerModalConflit();
        this.form.reset({
            lot_id: '',
            date_mortalite: '',
            nombre_morts: 1,
            commentaire: '',
        });
    }

    remove(id: number): void {
        this.startSaving();
        this.api.supprimerMortalite(id).subscribe({
            next: () => {
                this.messageSucces = 'Mortalite supprimee.';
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
        this.conflitMortalite = null;
        this.fermerDialogNatif();
    }

    private stopSavingAndReload(): void {
        this.enregistrement = false;
        this.reload();
    }

    fermerModalConflit(): void {
        this.conflitMortalite = null;
        this.fermerDialogNatif();
    }

    annulerDialog(event: Event): void {
        event.preventDefault();
        this.fermerModalConflit();
    }

    fermerModalParBackdrop(event: MouseEvent): void {
        const dialog = this.dialogConflit?.nativeElement;
        if (!dialog) return;

        if (event.target === dialog) {
            this.fermerModalConflit();
        }
    }

    confirmerStrategie(
        strategie: 'REPARTIR_AUTRE_SEXE' | 'SEULEMENT_POSSIBLE',
    ): void {
        if (!this.derniereSoumission) return;

        this.envoyerMortalite({
            ...this.derniereSoumission,
            strategie_depassement_sexe: strategie,
        });
    }

    private envoyerMortalite(donnees: DonneesMortalite): void {
        this.startSaving();

        const handleSuccess = () => {
            if (donnees.strategie_depassement_sexe === 'REPARTIR_AUTRE_SEXE') {
                this.messageSucces = 'Mortalite enregistree avec repartition sur l\'autre sexe.';
            } else if (donnees.strategie_depassement_sexe === 'SEULEMENT_POSSIBLE') {
                this.messageSucces = 'Mortalite partielle enregistree avec les effectifs possibles.';
            } else {
                this.messageSucces = this.idEnEdition ? 'Mortalite modifiee.' : 'Mortalite ajoutee.';
            }
            this.cancelEdit();
            this.stopSavingAndReload();
        };

        const handleError = (error: unknown) => {
            const conflit = this.extraireConflitMortalite(error);
            if (conflit) {
                this.conflitMortalite = conflit;
                this.enregistrement = false;
                setTimeout(() => this.ouvrirDialogNatif());
                return;
            }

            this.messageErreur = extraireMessageErreurHttp(
                error,
                this.idEnEdition ? 'Modification impossible.' : 'Ajout impossible.',
            );
            this.enregistrement = false;
        };

        if (this.idEnEdition) {
            this.api.modifierMortalite(this.idEnEdition, donnees).subscribe({
                next: handleSuccess,
                error: handleError,
            });
            return;
        }

        this.api.ajouterMortalite(donnees).subscribe({
            next: () => {
                handleSuccess();
            },
            error: handleError,
        });
    }

    private extraireConflitMortalite(error: unknown): ConflitMortalite | null {
        if (typeof error !== 'object' || error === null) return null;

        const donnees = error as {
            status?: number;
            error?: {
                code?: string;
                details?: ConflitMortalite;
            };
        };

        if (
            donnees.status === 409 &&
            donnees.error?.code === 'MORTALITE_ARBITRAGE_REQUIS' &&
            donnees.error.details
        ) {
            return donnees.error.details;
        }

        return null;
    }

    private ouvrirDialogNatif(): void {
        const dialog = this.dialogConflit?.nativeElement;
        if (!dialog || dialog.open) return;
        dialog.showModal();
    }

    private fermerDialogNatif(): void {
        const dialog = this.dialogConflit?.nativeElement;
        if (!dialog || !dialog.open) return;
        dialog.close();
    }

    get texteOptionAvecAutreSexe(): string {
        if (!this.conflitMortalite) return '';
        const option = this.conflitMortalite.option_avec_autre_sexe;
        const base = this.conflitMortalite.option_partielle;
        const ajoutLahy = option.nbMortsLahy - base.nbMortsLahy;
        const ajoutVavy = option.nbMortsVavy - base.nbMortsVavy;

        if (ajoutLahy > 0) {
            return `Completer en retirant ${ajoutLahy} Lahy supplementaires. Total final: ${option.total} (${option.nbMortsLahy} Lahy / ${option.nbMortsVavy} Vavy).`;
        }

        if (ajoutVavy > 0) {
            return `Completer en retirant ${ajoutVavy} Vavy supplementaires. Total final: ${option.total} (${option.nbMortsLahy} Lahy / ${option.nbMortsVavy} Vavy).`;
        }

        return `Retirer ${option.total} au total (${option.nbMortsLahy} Lahy / ${option.nbMortsVavy} Vavy).`;
    }

    get texteOptionPartielle(): string {
        if (!this.conflitMortalite) return '';
        const option = this.conflitMortalite.option_partielle;
        return `Ne pas basculer sur l autre sexe. Retirer seulement ${option.total} (${option.nbMortsLahy} Lahy / ${option.nbMortsVavy} Vavy).`;
    }

    get texteConflitMortalite(): string {
        if (!this.conflitMortalite) return '';
        const conflit = this.conflitMortalite;
        if (!conflit.sexe_manquant_libelle || !conflit.sexe_complementaire_libelle) {
            return 'La repartition voulue depasse les effectifs restants du lot.';
        }

        const manque =
            conflit.sexe_manquant === 'L'
                ? conflit.manque.nb_lahy
                : conflit.manque.nb_vavy;

        return `Le nombre de ${conflit.sexe_manquant_libelle} n est pas suffisant. Il manque ${manque}. Voulez-vous reporter ce manque sur ${conflit.sexe_complementaire_libelle}, garder seulement ce qui est possible, ou annuler l action ?`;
    }

    get dateMinMortalite(): string | null {
        const lotId = this.form.controls.lot_id.value;
        if (!lotId) return null;
        const lot = this.lots.find(item => item.lot_id === lotId);
        return lot ? normaliserDateInput(lot.date_ajout) : null;
    }
}
