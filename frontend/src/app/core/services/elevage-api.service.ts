import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
    DonneesParametresEconomiques,
    Incubation,
    Lot,
    Mortalite,
    DonneesRace,
    DonneesLot,
    DonneesMortalite,
    DonneesOeuf,
    DonneesSuiviCroissance,
    OeufRecense,
    ParametreEconomique,
    Race,
    SuiviCroissance,
    ReponseSituation,
} from '../models/elevage.models';

@Injectable({ providedIn: 'root' })
export class ServiceApiElevage {
    // URL de base de l'API Node/Express.
    private readonly apiUrl = 'http://localhost:3000/api';

    // HttpClient renvoie des Observable: chaque page fait un .subscribe() pour recuperer les donnees.
    constructor(private readonly http: HttpClient) { }

    // ----- Races -----
    obtenirRaces(): Observable<Race[]> {
        return this.http.get<Race[]>(`${this.apiUrl}/races`);
    }

    creerRace(donnees: DonneesRace): Observable<{ message: string; race: string }> {
        return this.http.post<{ message: string; race: string }>(`${this.apiUrl}/races`, donnees);
    }

    modifierRace(race: string, donnees: DonneesRace): Observable<{ message: string; nbModifies: number }> {
        return this.http.put<{ message: string; nbModifies: number }>(`${this.apiUrl}/races/${encodeURIComponent(race)}`, donnees);
    }

    supprimerRace(race: string): Observable<{ message: string; nbSupprimes: number }> {
        return this.http.delete<{ message: string; nbSupprimes: number }>(`${this.apiUrl}/races/${encodeURIComponent(race)}`);
    }

    // ----- Suivi de croissance -----
    obtenirSuiviCroissance(): Observable<SuiviCroissance[]> {
        return this.http.get<SuiviCroissance[]>(`${this.apiUrl}/suivi-croissance`);
    }

    creerSuiviCroissance(donnees: DonneesSuiviCroissance): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.apiUrl}/suivi-croissance`, donnees);
    }

    modifierSuiviCroissance(
        race: string,
        semaine: number,
        donnees: DonneesSuiviCroissance,
    ): Observable<{ message: string; nbModifies: number }> {
        return this.http.put<{ message: string; nbModifies: number }>(
            `${this.apiUrl}/suivi-croissance/${encodeURIComponent(race)}/${semaine}`,
            donnees,
        );
    }

    supprimerSuiviCroissance(race: string, semaine: number): Observable<{ message: string; nbSupprimes: number }> {
        return this.http.delete<{ message: string; nbSupprimes: number }>(
            `${this.apiUrl}/suivi-croissance/${encodeURIComponent(race)}/${semaine}`,
        );
    }

    // ----- Parametres economiques -----
    obtenirParametresEconomiques(): Observable<ParametreEconomique[]> {
        return this.http.get<ParametreEconomique[]>(`${this.apiUrl}/parametres-economiques`);
    }

    definirParametresEconomiques(
        donnees: DonneesParametresEconomiques,
    ): Observable<{ message: string; race: string }> {
        return this.http.post<{ message: string; race: string }>(`${this.apiUrl}/parametres-economiques`, donnees);
    }

    supprimerParametresEconomiques(race: string): Observable<{ message: string; nbSupprimes: number }> {
        return this.http.delete<{ message: string; nbSupprimes: number }>(`${this.apiUrl}/parametres-economiques/${encodeURIComponent(race)}`);
    }

    // ----- Lots -----
    obtenirLots(date?: string): Observable<Lot[]> {
        // Si "date" est fourni, l'API ne renvoie que les lots dont la date_ajout <= date.
        const params = date ? new HttpParams().set('date', date) : undefined;
        return this.http.get<Lot[]>(`${this.apiUrl}/lots`, { params });
    }

    creerLot(donnees: DonneesLot): Observable<{ message: string; lot_id: string }> {
        return this.http.post<{ message: string; lot_id: string }>(`${this.apiUrl}/lots`, donnees);
    }

    modifierLot(lotId: string, donnees: DonneesLot): Observable<{ message: string; nbModifies: number }> {
        return this.http.put<{ message: string; nbModifies: number }>(`${this.apiUrl}/lots/${encodeURIComponent(lotId)}`, donnees);
    }

    supprimerLot(lotId: string): Observable<{ message: string; nbSupprimes: number }> {
        return this.http.delete<{ message: string; nbSupprimes: number }>(`${this.apiUrl}/lots/${encodeURIComponent(lotId)}`);
    }

    // ----- Mortalites -----
    obtenirMortalites(): Observable<Mortalite[]> {
        return this.http.get<Mortalite[]>(`${this.apiUrl}/mortalites`);
    }

    ajouterMortalite(donnees: DonneesMortalite): Observable<{ message: string; mortalite_id: number }> {
        return this.http.post<{ message: string; mortalite_id: number }>(`${this.apiUrl}/mortalites`, donnees);
    }

    modifierMortalite(
        mortaliteId: number,
        donnees: DonneesMortalite,
    ): Observable<{ message: string; nbModifies: number }> {
        return this.http.put<{ message: string; nbModifies: number }>(`${this.apiUrl}/mortalites/${mortaliteId}`, donnees);
    }

    supprimerMortalite(mortaliteId: number): Observable<{ message: string; nbSupprimes: number }> {
        return this.http.delete<{ message: string; nbSupprimes: number }>(`${this.apiUrl}/mortalites/${mortaliteId}`);
    }

    // ----- Oeufs recenses -----
    obtenirOeufs(): Observable<OeufRecense[]> {
        return this.http.get<OeufRecense[]>(`${this.apiUrl}/oeufs`);
    }

    ajouterOeuf(donnees: DonneesOeuf): Observable<{ message: string; lot_id: string; date_ponte: string }> {
        return this.http.post<{ message: string; lot_id: string; date_ponte: string }>(`${this.apiUrl}/oeufs`, donnees);
    }

    modifierOeuf(
        lotId: string,
        datePonte: string,
        donnees: DonneesOeuf,
    ): Observable<{ message: string; nbModifies: number }> {
        return this.http.put<{ message: string; nbModifies: number }>(
            `${this.apiUrl}/oeufs/${encodeURIComponent(lotId)}/${datePonte}`,
            donnees,
        );
    }

    supprimerOeuf(lotId: string, datePonte: string): Observable<{ message: string; nbSupprimes: number }> {
        return this.http.delete<{ message: string; nbSupprimes: number }>(
            `${this.apiUrl}/oeufs/${encodeURIComponent(lotId)}/${datePonte}`,
        );
    }

    // ----- Incubations (lecture seule) -----
    obtenirIncubations(): Observable<Incubation[]> {
        return this.http.get<Incubation[]>(`${this.apiUrl}/incubations`);
    }

    // ----- Situation -----
    obtenirSituation(date: string): Observable<ReponseSituation> {
        const params = new HttpParams().set('date', date);
        return this.http.get<ReponseSituation>(`${this.apiUrl}/situation`, { params });
    }
}
