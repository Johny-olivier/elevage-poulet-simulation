import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-page-header',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './app-page-header.component.html',
    styleUrl: './app-page-header.component.css',
})
export class AppPageHeaderComponent {
    @Input({ required: true }) title = '';
    @Input() subtitle = '';
    @Input() icon = '';
}
