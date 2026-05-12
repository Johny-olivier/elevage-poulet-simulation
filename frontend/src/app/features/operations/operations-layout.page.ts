import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AppPageHeaderComponent } from '../../shared/components/app-page-header/app-page-header.component';

@Component({
    standalone: true,
    selector: 'app-operations-layout-page',
    // Layout "operations" qui affiche les sous-pages via <router-outlet>.
    imports: [RouterOutlet, RouterLink, RouterLinkActive, AppPageHeaderComponent],
    templateUrl: './operations-layout.page.html',
    styleUrl: './operations-layout.page.css',
})
export class OperationsLayoutPageComponent { }
