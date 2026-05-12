import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-loader',
    standalone: true,
    templateUrl: './app-loader.component.html',
    styleUrl: './app-loader.component.css',
})
export class AppLoaderComponent {
    @Input() message = 'Chargement...';
}
