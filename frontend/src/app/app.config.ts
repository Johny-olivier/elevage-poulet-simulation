import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
    providers: [
        // Active la detection de changement basee sur Zone:
        // quand un appel async (HTTP, click, timer) finit, Angular rafraichit la vue.
        provideZoneChangeDetection(),
        provideRouter(routes),
        provideHttpClient()
    ]
};
