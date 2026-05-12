import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-stat-card',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './app-stat-card.component.html',
    styleUrl: './app-stat-card.component.css',
})
export class AppStatCardComponent {
    @Input({ required: true }) label = '';
    @Input({ required: true }) value = '';
    @Input() icon = 'fa-solid fa-chart-column';
}
