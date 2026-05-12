import 'zone.js';
import 'zone.js/plugins/zone-patch-fetch';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Point d'entree Angular (equivalent index.php qui "demarre" l'app web).
bootstrapApplication(App, appConfig)
    .catch((err) => console.error(err));
