import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-empty-state',
    standalone: true,
    templateUrl: './app-empty-state.component.html',
    styleUrl: './app-empty-state.component.css',
})
export class AppEmptyStateComponent {
    @Input() message = 'Aucune donnee.';
    @Input() icon = 'fa-regular fa-folder-open';
}
