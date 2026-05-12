import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AppPageHeaderComponent } from '../../shared/components/app-page-header/app-page-header.component';

@Component({
    standalone: true,
    selector: 'app-referentiels-layout-page',
    // Ce layout expose un <router-outlet> pour afficher les sous-pages (races, croissance, parametres).
    imports: [RouterOutlet, RouterLink, RouterLinkActive, AppPageHeaderComponent],
    templateUrl: './referentiels-layout.page.html',
    styleUrl: './referentiels-layout.page.css',
})
export class ReferentielsLayoutPageComponent { }
