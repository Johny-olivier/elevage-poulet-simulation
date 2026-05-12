export function extraireMessageErreurHttp(error: unknown, fallback: string): string {
    // Utilitaire simple pour transformer une erreur HTTP en message utilisateur.
    if (typeof error === 'object' && error !== null) {
        const donnees = error as {
            status?: number;
            message?: string;
            error?: { error?: string } | string;
        };

        if (donnees.status === 0) {
            return 'Backend inaccessible. Verifiez que le serveur Node est lance sur http://localhost:3000.';
        }

        if (donnees.status === 503) {
            return 'Service temporairement indisponible (connexion base de donnees). Reessayez dans quelques secondes.';
        }

        if (typeof donnees.error === 'string' && donnees.error.trim() !== '') {
            return donnees.error;
        }

        if (
            typeof donnees.error === 'object' &&
            donnees.error !== null &&
            typeof donnees.error.error === 'string' &&
            donnees.error.error.trim() !== ''
        ) {
            return donnees.error.error;
        }

        if (typeof donnees.message === 'string' && donnees.message.trim() !== '') {
            return donnees.message;
        }
    }

    return fallback;
}
